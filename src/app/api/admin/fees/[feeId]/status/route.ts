import { NextRequest, NextResponse } from 'next/server';
import { adminAuth, adminDb } from '@/lib/firebase/admin';
import { z } from 'zod';

const updateStatusSchema = z.object({
  status: z.enum(['pending', 'paid', 'overdue', 'waived']),
  notes: z.string().optional()
});

async function verifyAdminAuth(request: NextRequest): Promise<string | null> {
  try {
    const authHeader = request.headers.get('authorization');
    const sessionCookie = request.cookies.get('session')?.value;

    let idToken: string | undefined;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      idToken = authHeader.split('Bearer ')[1];
    } else if (sessionCookie) {
      idToken = sessionCookie;
    }

    if (!idToken) {
      return null;
    }

    const decodedToken = await adminAuth().verifySessionCookie(idToken, true);
    
    if (decodedToken.role !== 'admin') {
      return null;
    }

    return decodedToken.uid;
  } catch (error) {
    console.error('Admin auth verification failed:', error);
    return null;
  }
}

/**
 * PATCH /api/admin/fees/[feeId]/status - Update fee status
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: { feeId: string } }
) {
  try {
    // Verify admin authentication
    const adminUid = await verifyAdminAuth(request);
    if (!adminUid) {
      return NextResponse.json(
        { success: false, error: 'UNAUTHORIZED', message: 'Admin access required' },
        { status: 401 }
      );
    }

    // Validate request body
    const body = await request.json();
    const validationResult = updateStatusSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'VALIDATION_ERROR', 
          message: 'Invalid request data',
          details: validationResult.error.errors
        },
        { status: 400 }
      );
    }

    const { status, notes } = validationResult.data;
    const { feeId } = params;

    // Get fee document reference
    const feeRef = adminDb().collection('fees').doc(feeId);
    const feeDoc = await feeRef.get();

    if (!feeDoc.exists) {
      return NextResponse.json(
        { success: false, error: 'NOT_FOUND', message: 'Fee not found' },
        { status: 404 }
      );
    }

    const currentFee = feeDoc.data();

    // Update fee status with audit trail
    const updateData = {
      status,
      updatedAt: new Date(),
      updatedBy: adminUid,
      ...(notes && { adminNotes: notes })
    };

    // If marking as paid, set paidDate
    if (status === 'paid' && currentFee?.status !== 'paid') {
      updateData.paidDate = new Date();
    }

    await feeRef.update(updateData);

    // Create audit log entry
    await adminDb().collection('audit_logs').add({
      type: 'fee_status_update',
      feeId,
      ownerId: currentFee?.ownerId,
      adminUid,
      previousStatus: currentFee?.status,
      newStatus: status,
      notes,
      timestamp: new Date()
    });

    return NextResponse.json({
      success: true,
      data: {
        feeId,
        previousStatus: currentFee?.status,
        newStatus: status,
        updatedAt: updateData.updatedAt,
        updatedBy: adminUid
      }
    });

  } catch (error) {
    console.error('Update fee status error:', error);
    return NextResponse.json(
      { success: false, error: 'INTERNAL_ERROR', message: 'Failed to update fee status' },
      { status: 500 }
    );
  }
}

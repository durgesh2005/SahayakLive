import { NextRequest, NextResponse } from 'next/server';
import { adminAuth, adminDb } from '@/lib/firebase/admin';
import { z } from 'zod';

const waiveFeeSchema = z.object({
  reason: z.string().min(10, 'Reason must be at least 10 characters'),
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
 * POST /api/admin/fees/[feeId]/waive - Waive a fee
 */
export async function POST(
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
    const validationResult = waiveFeeSchema.safeParse(body);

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

    const { reason, notes } = validationResult.data;
    const { feeId } = params;

    // Get fee document
    const feeRef = adminDb().collection('fees').doc(feeId);
    const feeDoc = await feeRef.get();

    if (!feeDoc.exists) {
      return NextResponse.json(
        { success: false, error: 'NOT_FOUND', message: 'Fee not found' },
        { status: 404 }
      );
    }

    const currentFee = feeDoc.data();

    // Check if fee is already waived or paid
    if (currentFee?.status === 'waived') {
      return NextResponse.json(
        { success: false, error: 'ALREADY_WAIVED', message: 'Fee is already waived' },
        { status: 400 }
      );
    }

    if (currentFee?.status === 'paid') {
      return NextResponse.json(
        { success: false, error: 'ALREADY_PAID', message: 'Cannot waive a paid fee' },
        { status: 400 }
      );
    }

    // Update fee to waived status
    const updateData = {
      status: 'waived',
      waivedAt: new Date(),
      waivedBy: adminUid,
      waiveReason: reason,
      waiveNotes: notes,
      updatedAt: new Date(),
      updatedBy: adminUid
    };

    await feeRef.update(updateData);

    // Create waiver record for audit trail
    await adminDb().collection('fee_waivers').add({
      feeId,
      ownerId: currentFee?.ownerId,
      originalAmount: currentFee?.amount,
      currency: currentFee?.currency,
      reason,
      notes,
      waivedBy: adminUid,
      waivedAt: new Date(),
      previousStatus: currentFee?.status
    });

    // Create audit log entry
    await adminDb().collection('audit_logs').add({
      type: 'fee_waived',
      feeId,
      ownerId: currentFee?.ownerId,
      adminUid,
      amount: currentFee?.amount,
      reason,
      previousStatus: currentFee?.status,
      timestamp: new Date()
    });

    return NextResponse.json({
      success: true,
      data: {
        feeId,
        previousStatus: currentFee?.status,
        newStatus: 'waived',
        amount: currentFee?.amount,
        reason,
        waivedAt: updateData.waivedAt,
        waivedBy: adminUid
      }
    });

  } catch (error) {
    console.error('Waive fee error:', error);
    return NextResponse.json(
      { success: false, error: 'INTERNAL_ERROR', message: 'Failed to waive fee' },
      { status: 500 }
    );
  }
}

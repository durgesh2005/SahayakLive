import { NextRequest, NextResponse } from 'next/server';
import { adminAuth, adminDb } from '@/lib/firebase/admin';
import { z } from 'zod';

const createPaymentSchema = z.object({
  amount: z.number().positive(),
  method: z.enum(['credit_card', 'bank_transfer', 'cash', 'check', 'financial_aid']),
  txnId: z.string().optional(),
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
 * POST /api/admin/fees/[feeId]/payments - Create a payment for a fee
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
    const validationResult = createPaymentSchema.safeParse(body);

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

    const { amount, method, txnId, notes } = validationResult.data;
    const { feeId } = params;

    // Get fee document to verify it exists and get owner info
    const feeRef = adminDb().collection('fees').doc(feeId);
    const feeDoc = await feeRef.get();

    if (!feeDoc.exists) {
      return NextResponse.json(
        { success: false, error: 'NOT_FOUND', message: 'Fee not found' },
        { status: 404 }
      );
    }

    const feeData = feeDoc.data();
    const ownerId = feeData?.ownerId;

    if (!ownerId) {
      return NextResponse.json(
        { success: false, error: 'INVALID_DATA', message: 'Fee missing owner information' },
        { status: 400 }
      );
    }

    // Create payment document
    const paymentData = {
      feeId,
      ownerId,
      amount,
      currency: feeData?.currency || 'USD',
      method,
      txnId,
      status: 'settled', // Admin-created payments are considered settled
      notes,
      createdAt: new Date(),
      settledAt: new Date(),
      createdBy: adminUid
    };

    const paymentRef = await adminDb().collection('payments').add(paymentData);

    // Calculate remaining amount and update fee status if fully paid
    const currentFeeAmount = feeData?.amount || 0;
    const remainingAmount = currentFeeAmount - amount;

    const feeUpdateData: any = {
      updatedAt: new Date(),
      updatedBy: adminUid
    };

    // If fully paid, update fee status
    if (remainingAmount <= 0) {
      feeUpdateData.status = 'paid';
      feeUpdateData.paidDate = new Date();
    }

    await feeRef.update(feeUpdateData);

    // Create audit log entry
    await adminDb().collection('audit_logs').add({
      type: 'payment_created',
      feeId,
      paymentId: paymentRef.id,
      ownerId,
      adminUid,
      amount,
      method,
      remainingAmount,
      timestamp: new Date()
    });

    return NextResponse.json({
      success: true,
      data: {
        paymentId: paymentRef.id,
        feeId,
        amount,
        method,
        status: 'settled',
        remainingAmount,
        feeStatusUpdated: remainingAmount <= 0
      }
    });

  } catch (error) {
    console.error('Create payment error:', error);
    return NextResponse.json(
      { success: false, error: 'INTERNAL_ERROR', message: 'Failed to create payment' },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { adminAuth, adminDb } from '@/lib/firebase/admin';
import { getFeesPage } from '@/lib/fees/queries';
import { z } from 'zod';

// Query schema validation
const feesQuerySchema = z.object({
  ownerId: z.string().optional(),
  status: z.enum(['pending', 'paid', 'overdue', 'waived']).optional(),
  category: z.enum(['tuition', 'fees', 'housing', 'meal', 'other']).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  limit: z.coerce.number().min(1).max(100).default(50),
  page: z.coerce.number().min(1).default(1)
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

    // Verify token
    const decodedToken = await adminAuth().verifySessionCookie(idToken, true);
    
    // Check admin role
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
 * GET /api/admin/fees - Get paginated fees with filters
 */
export async function GET(request: NextRequest) {
  try {
    // Verify admin authentication
    const adminUid = await verifyAdminAuth(request);
    if (!adminUid) {
      return NextResponse.json(
        { success: false, error: 'UNAUTHORIZED', message: 'Admin access required' },
        { status: 401 }
      );
    }

    // Parse and validate query parameters
    const { searchParams } = new URL(request.url);
    const queryResult = feesQuerySchema.safeParse({
      ownerId: searchParams.get('ownerId'),
      status: searchParams.get('status'),
      category: searchParams.get('category'),
      startDate: searchParams.get('startDate'),
      endDate: searchParams.get('endDate'),
      limit: searchParams.get('limit'),
      page: searchParams.get('page')
    });

    if (!queryResult.success) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'VALIDATION_ERROR', 
          message: 'Invalid query parameters',
          details: queryResult.error.errors
        },
        { status: 400 }
      );
    }

    const params = queryResult.data;

    // Convert date strings to Date objects
    const queryParams: any = {
      ...params,
      startDate: params.startDate ? new Date(params.startDate) : undefined,
      endDate: params.endDate ? new Date(params.endDate) : undefined
    };

    // Get fees from Firestore
    const result = await getFeesPage(queryParams);

    return NextResponse.json({
      success: true,
      data: {
        fees: result.fees,
        pagination: {
          hasMore: result.hasMore,
          currentPage: params.page,
          limit: params.limit
        }
      }
    });

  } catch (error) {
    console.error('Admin fees fetch error:', error);
    
    // Handle Firestore index errors
    if (error instanceof Error && error.message.includes('index')) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'INDEX_REQUIRED', 
          message: 'Database index required for this query',
          details: 'Please create the following index: fees (status asc, dueDate desc, createdAt desc)'
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { success: false, error: 'INTERNAL_ERROR', message: 'Failed to fetch fees' },
      { status: 500 }
    );
  }
}

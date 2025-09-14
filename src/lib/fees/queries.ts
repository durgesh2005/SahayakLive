import { 
  collection, 
  query, 
  where, 
  orderBy, 
  limit as firestoreLimit,
  startAfter,
  getDocs,
  QuerySnapshot,
  DocumentSnapshot,
  Timestamp
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { 
  Fee, 
  Payment, 
  FeesQueryParams, 
  PaymentsQueryParams, 
  PaginatedFeesResponse, 
  PaginatedPaymentsResponse,
  FeeFirestoreData,
  PaymentFirestoreData
} from './types';
import { feeConverter, paymentConverter } from './converters';

/**
 * Query fees with filters and pagination
 */
export async function getFeesPage(params: FeesQueryParams): Promise<PaginatedFeesResponse> {
  try {
    let feesQuery = collection(db, 'fees').withConverter(feeConverter);
    
    // Build query constraints
    const constraints: any[] = [];
    
    if (params.ownerId) {
      constraints.push(where('ownerId', '==', params.ownerId));
    }
    
    if (params.status) {
      if (Array.isArray(params.status)) {
        constraints.push(where('status', 'in', params.status));
      } else {
        constraints.push(where('status', '==', params.status));
      }
    }
    
    if (params.category) {
      constraints.push(where('category', '==', params.category));
    }
    
    if (params.startDate) {
      constraints.push(where('dueDate', '>=', Timestamp.fromDate(params.startDate)));
    }
    
    if (params.endDate) {
      constraints.push(where('dueDate', '<=', Timestamp.fromDate(params.endDate)));
    }
    
    // Add ordering
    constraints.push(orderBy('dueDate', 'desc'));
    constraints.push(orderBy('createdAt', 'desc'));
    
    // Add pagination
    if (params.startAfter) {
      constraints.push(startAfter(params.startAfter));
    }
    
    if (params.limit) {
      constraints.push(firestoreLimit(params.limit));
    }
    
    // Execute query
    const queryRef = query(feesQuery, ...constraints);
    const snapshot = await getDocs(queryRef);
    
    const fees = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    
    const hasMore = snapshot.docs.length === (params.limit || 50);
    const lastDoc = snapshot.docs[snapshot.docs.length - 1];
    
    return {
      fees,
      hasMore,
      lastDoc
    };
  } catch (error) {
    console.error('Error fetching fees:', error);
    throw new Error('Failed to fetch fees');
  }
}

/**
 * Get fees for a specific student
 */
export async function getFeesByStudent(
  studentId: string, 
  limit: number = 50
): Promise<Fee[]> {
  const result = await getFeesPage({
    ownerId: studentId,
    limit
  });
  return result.fees;
}

/**
 * Query payments with filters and pagination
 */
export async function getPaymentsPage(params: PaymentsQueryParams): Promise<PaginatedPaymentsResponse> {
  try {
    let paymentsQuery = collection(db, 'payments').withConverter(paymentConverter);
    
    // Build query constraints
    const constraints: any[] = [];
    
    if (params.feeId) {
      constraints.push(where('feeId', '==', params.feeId));
    }
    
    if (params.ownerId) {
      constraints.push(where('ownerId', '==', params.ownerId));
    }
    
    if (params.status) {
      constraints.push(where('status', '==', params.status));
    }
    
    if (params.method) {
      constraints.push(where('method', '==', params.method));
    }
    
    if (params.startDate) {
      constraints.push(where('createdAt', '>=', Timestamp.fromDate(params.startDate)));
    }
    
    if (params.endDate) {
      constraints.push(where('createdAt', '<=', Timestamp.fromDate(params.endDate)));
    }
    
    // Add ordering
    constraints.push(orderBy('createdAt', 'desc'));
    
    // Add pagination
    if (params.startAfter) {
      constraints.push(startAfter(params.startAfter));
    }
    
    if (params.limit) {
      constraints.push(firestoreLimit(params.limit));
    }
    
    // Execute query
    const queryRef = query(paymentsQuery, ...constraints);
    const snapshot = await getDocs(queryRef);
    
    const payments = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    
    const hasMore = snapshot.docs.length === (params.limit || 50);
    const lastDoc = snapshot.docs[snapshot.docs.length - 1];
    
    return {
      payments,
      hasMore,
      lastDoc
    };
  } catch (error) {
    console.error('Error fetching payments:', error);
    throw new Error('Failed to fetch payments');
  }
}

/**
 * Get payments for a specific fee
 */
export async function getPaymentsByFee(feeId: string): Promise<Payment[]> {
  const result = await getPaymentsPage({
    feeId,
    limit: 100
  });
  return result.payments;
}

/**
 * Admin-specific queries with broader access
 */
export async function getOverdueFees(limit: number = 50): Promise<Fee[]> {
  const result = await getFeesPage({
    status: 'overdue',
    limit
  });
  return result.fees;
}

export async function getPendingFees(limit: number = 50): Promise<Fee[]> {
  const result = await getFeesPage({
    status: 'pending',
    limit
  });
  return result.fees;
}

/**
 * Get fees requiring admin attention
 */
export async function getFeesRequiringAttention(): Promise<Fee[]> {
  const result = await getFeesPage({
    status: ['overdue', 'pending'],
    limit: 100
  });
  
  // Filter for fees that are significantly overdue
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  
  return result.fees.filter(fee => {
    const dueDate = fee.dueDate instanceof Timestamp ? fee.dueDate.toDate() : fee.dueDate;
    return dueDate < thirtyDaysAgo;
  });
}

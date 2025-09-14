import { Timestamp } from 'firebase/firestore';

export type FeeStatus = 'pending' | 'paid' | 'overdue' | 'waived';
export type FeeCategory = 'tuition' | 'fees' | 'housing' | 'meal' | 'other';
export type PaymentStatus = 'initiated' | 'settled' | 'failed' | 'refunded';
export type PaymentMethod = 'credit_card' | 'bank_transfer' | 'cash' | 'check' | 'financial_aid';

export interface Fee {
  id: string;
  ownerId: string; // Student ID
  invoiceId?: string;
  name: string;
  description?: string;
  amount: number;
  currency: string;
  category: FeeCategory;
  dueDate: Timestamp | Date;
  status: FeeStatus;
  createdAt: Timestamp | Date;
  updatedAt: Timestamp | Date;
  // Metadata
  academicYear?: string;
  semester?: string;
  paymentPlan?: boolean;
}

export interface Payment {
  id: string;
  feeId: string;
  ownerId: string; // Student ID
  amount: number;
  currency: string;
  method: PaymentMethod;
  txnId?: string; // External transaction ID
  status: PaymentStatus;
  notes?: string;
  createdAt: Timestamp | Date;
  settledAt?: Timestamp | Date;
  // Payment processor data
  processorData?: Record<string, any>;
}

export interface Invoice {
  id: string;
  feeId: string;
  ownerId: string; // Student ID
  number: string; // Invoice number
  items: InvoiceItem[];
  subtotal: number;
  tax: number;
  total: number;
  currency: string;
  issuedAt: Timestamp | Date;
  dueDate: Timestamp | Date;
  status: 'draft' | 'issued' | 'paid' | 'cancelled';
  // Optional fields
  notes?: string;
  paymentTerms?: string;
}

export interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

// Query interfaces
export interface FeesQueryParams {
  ownerId?: string;
  status?: FeeStatus | FeeStatus[];
  category?: FeeCategory;
  startDate?: Date;
  endDate?: Date;
  limit?: number;
  startAfter?: any; // Firestore document snapshot for pagination
}

export interface PaymentsQueryParams {
  feeId?: string;
  ownerId?: string;
  status?: PaymentStatus;
  method?: PaymentMethod;
  startDate?: Date;
  endDate?: Date;
  limit?: number;
  startAfter?: any;
}

// Response interfaces
export interface PaginatedFeesResponse {
  fees: Fee[];
  hasMore: boolean;
  lastDoc?: any;
  total?: number;
}

export interface PaginatedPaymentsResponse {
  payments: Payment[];
  hasMore: boolean;
  lastDoc?: any;
  total?: number;
}

// Admin action interfaces
export interface UpdateFeeStatusRequest {
  feeId: string;
  status: FeeStatus;
  notes?: string;
}

export interface CreatePaymentRequest {
  feeId: string;
  amount: number;
  method: PaymentMethod;
  txnId?: string;
  notes?: string;
}

export interface WaiveFeeRequest {
  feeId: string;
  reason: string;
  approvedBy: string;
}

// Firestore converters
export interface FeeFirestoreData {
  ownerId: string;
  invoiceId?: string;
  name: string;
  description?: string;
  amount: number;
  currency: string;
  category: FeeCategory;
  dueDate: Timestamp;
  status: FeeStatus;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  academicYear?: string;
  semester?: string;
  paymentPlan?: boolean;
}

export interface PaymentFirestoreData {
  feeId: string;
  ownerId: string;
  amount: number;
  currency: string;
  method: PaymentMethod;
  txnId?: string;
  status: PaymentStatus;
  notes?: string;
  createdAt: Timestamp;
  settledAt?: Timestamp;
  processorData?: Record<string, any>;
}

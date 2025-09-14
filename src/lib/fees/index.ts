/**
 * Shared fees domain logic
 * Centralizes fee-related types, queries, and utilities
 * Used by both student and admin interfaces
 */

// Re-export types
export type {
  Fee,
  Payment,
  Invoice,
  InvoiceItem,
  FeeStatus,
  FeeCategory,
  PaymentStatus,
  PaymentMethod,
  FeesQueryParams,
  PaymentsQueryParams,
  PaginatedFeesResponse,
  PaginatedPaymentsResponse,
  UpdateFeeStatusRequest,
  CreatePaymentRequest,
  WaiveFeeRequest,
  FeeFirestoreData,
  PaymentFirestoreData
} from './types';

// Re-export converters
export { feeConverter, paymentConverter } from './converters';

// Re-export query functions
export {
  getFeesPage,
  getFeesByStudent,
  getPaymentsPage,
  getPaymentsByFee,
  getOverdueFees,
  getPendingFees,
  getFeesRequiringAttention
} from './queries';

// Utility functions
export function formatCurrency(amount: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
  }).format(amount);
}

export function getFeeStatusColor(status: FeeStatus): string {
  switch (status) {
    case 'paid':
      return 'text-green-600';
    case 'pending':
      return 'text-yellow-600';
    case 'overdue':
      return 'text-red-600';
    case 'waived':
      return 'text-blue-600';
    default:
      return 'text-gray-600';
  }
}

export function getFeeStatusBadgeVariant(status: FeeStatus): 'default' | 'secondary' | 'destructive' | 'outline' {
  switch (status) {
    case 'paid':
      return 'default';
    case 'pending':
      return 'secondary';
    case 'overdue':
      return 'destructive';
    case 'waived':
      return 'outline';
    default:
      return 'secondary';
  }
}

export function getPaymentStatusColor(status: PaymentStatus): string {
  switch (status) {
    case 'settled':
      return 'text-green-600';
    case 'initiated':
      return 'text-yellow-600';
    case 'failed':
      return 'text-red-600';
    case 'refunded':
      return 'text-blue-600';
    default:
      return 'text-gray-600';
  }
}

export function isOverdue(dueDate: Date | any): boolean {
  const now = new Date();
  const due = dueDate instanceof Date ? dueDate : dueDate.toDate();
  return due < now;
}

export function getDaysOverdue(dueDate: Date | any): number {
  const now = new Date();
  const due = dueDate instanceof Date ? dueDate : dueDate.toDate();
  const diffTime = now.getTime() - due.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

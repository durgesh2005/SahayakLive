import { 
  FirestoreDataConverter, 
  QueryDocumentSnapshot, 
  SnapshotOptions,
  Timestamp 
} from 'firebase/firestore';
import { Fee, Payment, FeeFirestoreData, PaymentFirestoreData } from './types';

/**
 * Firestore converter for Fee documents
 */
export const feeConverter: FirestoreDataConverter<Fee> = {
  toFirestore(fee: Fee): FeeFirestoreData {
    return {
      ownerId: fee.ownerId,
      invoiceId: fee.invoiceId,
      name: fee.name,
      description: fee.description,
      amount: fee.amount,
      currency: fee.currency,
      category: fee.category,
      dueDate: fee.dueDate instanceof Date ? Timestamp.fromDate(fee.dueDate) : fee.dueDate as Timestamp,
      status: fee.status,
      createdAt: fee.createdAt instanceof Date ? Timestamp.fromDate(fee.createdAt) : fee.createdAt as Timestamp,
      updatedAt: fee.updatedAt instanceof Date ? Timestamp.fromDate(fee.updatedAt) : fee.updatedAt as Timestamp,
      academicYear: fee.academicYear,
      semester: fee.semester,
      paymentPlan: fee.paymentPlan,
    };
  },
  
  fromFirestore(
    snapshot: QueryDocumentSnapshot,
    options: SnapshotOptions
  ): Fee {
    const data = snapshot.data(options) as FeeFirestoreData;
    return {
      id: snapshot.id,
      ownerId: data.ownerId,
      invoiceId: data.invoiceId,
      name: data.name,
      description: data.description,
      amount: data.amount,
      currency: data.currency,
      category: data.category,
      dueDate: data.dueDate,
      status: data.status,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
      academicYear: data.academicYear,
      semester: data.semester,
      paymentPlan: data.paymentPlan,
    };
  }
};

/**
 * Firestore converter for Payment documents
 */
export const paymentConverter: FirestoreDataConverter<Payment> = {
  toFirestore(payment: Payment): PaymentFirestoreData {
    return {
      feeId: payment.feeId,
      ownerId: payment.ownerId,
      amount: payment.amount,
      currency: payment.currency,
      method: payment.method,
      txnId: payment.txnId,
      status: payment.status,
      notes: payment.notes,
      createdAt: payment.createdAt instanceof Date ? Timestamp.fromDate(payment.createdAt) : payment.createdAt as Timestamp,
      settledAt: payment.settledAt ? (payment.settledAt instanceof Date ? Timestamp.fromDate(payment.settledAt) : payment.settledAt as Timestamp) : undefined,
      processorData: payment.processorData,
    };
  },
  
  fromFirestore(
    snapshot: QueryDocumentSnapshot,
    options: SnapshotOptions
  ): Payment {
    const data = snapshot.data(options) as PaymentFirestoreData;
    return {
      id: snapshot.id,
      feeId: data.feeId,
      ownerId: data.ownerId,
      amount: data.amount,
      currency: data.currency,
      method: data.method,
      txnId: data.txnId,
      status: data.status,
      notes: data.notes,
      createdAt: data.createdAt,
      settledAt: data.settledAt,
      processorData: data.processorData,
    };
  }
};

import { Request } from 'express';
import { DecodedIdToken } from 'firebase-admin/auth';

export interface AuthenticatedRequest extends Request {
  user?: DecodedIdToken;
  roles?: string[];
  file?: any; // Multer file upload (optional dependency)
}

export interface AppCheckRequest extends Request {
  appCheckToken?: {
    appId: string;
    token: string;
    ttlMillis: number;
  };
}

export interface Student {
  uid: string;
  email: string;
  firstName: string;
  lastName: string;
  locale: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Ticket {
  id?: string;
  studentId: string;
  title: string;
  description: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  category?: string;
  assignedTo?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Task {
  id?: string;
  studentId: string;
  title: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed' | 'overdue';
  priority: 'low' | 'medium' | 'high';
  dueDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface KnowledgeDoc {
  id?: string;
  title: string;
  content: string;
  category: 'academic' | 'administrative' | 'technical' | 'general';
  tags?: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ChatMessage {
  id?: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  intent?: string;
  confidence?: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

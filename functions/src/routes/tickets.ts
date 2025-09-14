import { Router, Response } from 'express';
import { getFirestore } from 'firebase-admin/firestore';
import { initializeApp, getApps } from 'firebase-admin/app';
import { body, query, validationResult } from 'express-validator';
import { AuthenticatedRequest, ApiResponse, PaginatedResponse, Ticket } from '../types';
import { requireRole } from '../middleware/auth';

// Initialize Firebase Admin if not already initialized
if (getApps().length === 0) {
  initializeApp();
}

const router = Router();
const db = getFirestore();

// Create a new ticket
router.post('/', [
  body('title').isString().isLength({ min: 1, max: 200 }).withMessage('Title is required and must be less than 200 characters'),
  body('description').isString().isLength({ min: 1, max: 2000 }).withMessage('Description is required and must be less than 2000 characters'),
  body('priority').isIn(['low', 'medium', 'high', 'urgent']).withMessage('Priority must be one of: low, medium, high, urgent'),
  body('category').optional().isString().isLength({ min: 1, max: 50 }).withMessage('Category must be less than 50 characters'),
], async (req: AuthenticatedRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'VALIDATION_ERROR',
        message: 'Invalid request data',
        data: errors.array(),
      });
    }

    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'UNAUTHORIZED',
        message: 'Authentication required',
      });
    }

    const { title, description, priority, category } = req.body;

    const ticketData: Omit<Ticket, 'id'> = {
      studentId: req.user.uid,
      title,
      description,
      status: 'open',
      priority,
      category: category || 'general',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const ticketRef = await db.collection('tickets').add(ticketData);
    const ticket = { id: ticketRef.id, ...ticketData };

    // Log audit event
    await db.collection('auditLogs').add({
      action: 'ticket_created',
      resource: 'tickets',
      resourceId: ticketRef.id,
      userId: req.user.uid,
      timestamp: new Date(),
    });

    const response: ApiResponse<Ticket> = {
      success: true,
      data: ticket,
      message: 'Ticket created successfully',
    };

    res.status(201).json(response);
  } catch (error) {
    console.error('Create ticket error:', error);
    res.status(500).json({
      success: false,
      error: 'INTERNAL_ERROR',
      message: 'Failed to create ticket',
    });
  }
  return;
});

// Get tickets (with role-based filtering)
router.get('/', [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('status').optional().isIn(['open', 'in_progress', 'resolved', 'closed']).withMessage('Invalid status filter'),
  query('priority').optional().isIn(['low', 'medium', 'high', 'urgent']).withMessage('Invalid priority filter'),
], async (req: AuthenticatedRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'VALIDATION_ERROR',
        message: 'Invalid request parameters',
        data: errors.array(),
      });
    }

    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'UNAUTHORIZED',
        message: 'Authentication required',
      });
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const status = req.query.status as string;
    const priority = req.query.priority as string;
    const offset = (page - 1) * limit;

    const userRoles = req.roles || [];
    const isAdvisorOrAdmin = userRoles.some(role => ['advisor', 'admin'].includes(role));

    // Build query based on user role
    let ticketsQuery: any = db.collection('tickets');

    if (!isAdvisorOrAdmin) {
      // Students can only see their own tickets
      ticketsQuery = ticketsQuery.where('studentId', '==', req.user.uid);
    }

    if (status) {
      ticketsQuery = ticketsQuery.where('status', '==', status);
    }

    if (priority) {
      ticketsQuery = ticketsQuery.where('priority', '==', priority);
    }

    ticketsQuery = ticketsQuery
      .orderBy('createdAt', 'desc')
      .offset(offset)
      .limit(limit);

    const ticketsSnapshot = await ticketsQuery.get();

    // Get total count
    let totalQuery: any = db.collection('tickets');
    if (!isAdvisorOrAdmin) {
      totalQuery = totalQuery.where('studentId', '==', req.user.uid);
    }
    if (status) {
      totalQuery = totalQuery.where('status', '==', status);
    }
    if (priority) {
      totalQuery = totalQuery.where('priority', '==', priority);
    }
    const totalSnapshot = await totalQuery.get();

    const tickets = ticketsSnapshot.docs.map((doc: any) => ({
      id: doc.id,
      ...doc.data(),
    }));

    const response: PaginatedResponse<Ticket> = {
      success: true,
      data: tickets as Ticket[],
      pagination: {
        page,
        limit,
        total: totalSnapshot.size,
        totalPages: Math.ceil(totalSnapshot.size / limit),
      },
    };

    res.json(response);
  } catch (error) {
    console.error('Get tickets error:', error);
    res.status(500).json({
      success: false,
      error: 'INTERNAL_ERROR',
      message: 'Failed to fetch tickets',
    });
  }
  return;
});

// Update ticket status (advisors and admins only)
router.patch('/:id/status', [
  body('status').isIn(['open', 'in_progress', 'resolved', 'closed']).withMessage('Invalid status'),
  body('assignedTo').optional().isString().withMessage('Assigned to must be a string'),
], requireRole(['advisor', 'admin']), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'VALIDATION_ERROR',
        message: 'Invalid request data',
        data: errors.array(),
      });
    }

    const { id } = req.params;
    const { status, assignedTo } = req.body;

    const ticketRef = db.collection('tickets').doc(id);
    const ticketDoc = await ticketRef.get();

    if (!ticketDoc.exists) {
      return res.status(404).json({
        success: false,
        error: 'NOT_FOUND',
        message: 'Ticket not found',
      });
    }

    const updateData: any = {
      status,
      updatedAt: new Date(),
    };

    if (assignedTo) {
      updateData.assignedTo = assignedTo;
    }

    await ticketRef.update(updateData);

    // Log audit event
    await db.collection('auditLogs').add({
      action: 'ticket_status_updated',
      resource: 'tickets',
      resourceId: id,
      userId: req.user!.uid,
      details: { status, assignedTo },
      timestamp: new Date(),
    });

    const response: ApiResponse = {
      success: true,
      message: 'Ticket status updated successfully',
    };

    res.json(response);
  } catch (error) {
    console.error('Update ticket status error:', error);
    res.status(500).json({
      success: false,
      error: 'INTERNAL_ERROR',
      message: 'Failed to update ticket status',
    });
  }
  return;
});

// Get ticket by ID
router.get('/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'UNAUTHORIZED',
        message: 'Authentication required',
      });
    }

    const { id } = req.params;
    const ticketDoc = await db.collection('tickets').doc(id).get();

    if (!ticketDoc.exists) {
      return res.status(404).json({
        success: false,
        error: 'NOT_FOUND',
        message: 'Ticket not found',
      });
    }

    const ticket = { id: ticketDoc.id, ...ticketDoc.data() };
    const userRoles = req.roles || [];
    const isAdvisorOrAdmin = userRoles.some(role => ['advisor', 'admin'].includes(role));

    // Check if user can access this ticket
    if (!isAdvisorOrAdmin && (ticket as any).studentId !== req.user.uid) {
      return res.status(403).json({
        success: false,
        error: 'FORBIDDEN',
        message: 'Access denied',
      });
    }

    const response: ApiResponse<Ticket> = {
      success: true,
      data: ticket as Ticket,
    };

    res.json(response);
  } catch (error) {
    console.error('Get ticket error:', error);
    res.status(500).json({
      success: false,
      error: 'INTERNAL_ERROR',
      message: 'Failed to fetch ticket',
    });
  }
  return;
});

export default router;

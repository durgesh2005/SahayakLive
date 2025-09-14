import { Router, Response } from 'express';
import { getFirestore } from 'firebase-admin/firestore';
import { initializeApp, getApps } from 'firebase-admin/app';
import { body, validationResult } from 'express-validator';
import { AuthenticatedRequest, ApiResponse, ChatMessage } from '../types';

// Initialize Firebase Admin if not already initialized
if (getApps().length === 0) {
  initializeApp();
}

const router = Router();
const db = getFirestore();

// Send chat message (placeholder for AI integration)
router.post('/', [
  body('message').isString().isLength({ min: 1, max: 1000 }).withMessage('Message is required and must be less than 1000 characters'),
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

    const { message } = req.body;

    // Sanitize message to prevent injection
    const sanitizedMessage = message.replace(/[<>]/g, '').trim();

    // Create chat message record
    const chatData: Omit<ChatMessage, 'id'> = {
      role: 'user',
      content: sanitizedMessage,
      timestamp: new Date(),
    };

    const chatRef = await db.collection('chatMessages').add(chatData);

    // Generate mock response (placeholder for AI integration)
    const mockResponses = [
      "I understand your question. Let me help you with that.",
      "That's a great question! Here's what I can tell you about that topic.",
      "I'd be happy to assist you with that. Let me provide some information.",
      "Thank you for your question. Here's what I found for you.",
      "I can help you with that. Let me search for the most relevant information.",
    ];

    const randomResponse = mockResponses[Math.floor(Math.random() * mockResponses.length)];

    // Update the chat message with the response
    await chatRef.update({
      response: randomResponse,
    });

    const chatMessage = {
      id: chatRef.id,
      ...chatData,
      response: randomResponse,
    };

    // Log audit event
    await db.collection('auditLogs').add({
      action: 'chat_message_sent',
      resource: 'chatMessages',
      resourceId: chatRef.id,
      userId: req.user.uid,
      timestamp: new Date(),
    });

    const response: ApiResponse<ChatMessage> = {
      success: true,
      data: chatMessage,
      message: 'Message sent successfully',
    };

    res.json(response);
  } catch (error) {
    console.error('Send chat message error:', error);
    res.status(500).json({
      success: false,
      error: 'INTERNAL_ERROR',
      message: 'Failed to send message',
    });
  }
  return;
});

// Get chat history
router.get('/', [
  body('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  body('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
], async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'UNAUTHORIZED',
        message: 'Authentication required',
      });
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = (page - 1) * limit;

    // Get chat history for the user
    const chatSnapshot = await db.collection('chatMessages')
      .where('studentId', '==', req.user.uid)
      .orderBy('timestamp', 'desc')
      .offset(offset)
      .limit(limit)
      .get();

    // Remove unused totalSnapshot for now
    // const totalSnapshot = await db.collection('chatMessages')
    //   .where('studentId', '==', req.user.uid)
    //   .get();

    const chatMessages = chatSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    const response: ApiResponse<ChatMessage[]> = {
      success: true,
      data: chatMessages as ChatMessage[],
    };

    res.json(response);
  } catch (error) {
    console.error('Get chat history error:', error);
    res.status(500).json({
      success: false,
      error: 'INTERNAL_ERROR',
      message: 'Failed to fetch chat history',
    });
  }
  return;
});

export default router;

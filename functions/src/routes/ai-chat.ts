import { Router, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { AuthenticatedRequest, ApiResponse } from '../types';
import { authMiddleware } from '../middleware/auth';
import { sahayakAgent, academicAgent, administrativeAgent, supportAgent, knowledgeAgent } from '../ai/agents/sahayak-agents';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getConversationHistory, saveConversation, createSupportTicket } from '../services/conversation';
import { searchKnowledgeBase } from '../services/knowledge';
import { getAcademicContext } from '../services/student';

// Initialize Firebase Admin if not already initialized
if (getApps().length === 0) {
  initializeApp();
}

const router = Router();

// Enhanced chat endpoint with AI integration
router.post('/', [
  body('message').isString().isLength({ min: 1, max: 2000 }).withMessage('Message is required and must be less than 2000 characters'),
  body('intent').optional().isIn(['academic', 'administrative', 'support', 'general']).withMessage('Invalid intent'),
  body('language').optional().isString().isLength({ min: 2, max: 5 }).withMessage('Invalid language code'),
], authMiddleware, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({
        success: false,
        error: 'VALIDATION_ERROR',
        message: 'Invalid request data',
        data: errors.array(),
      });
      return;
    }

    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'UNAUTHORIZED',
        message: 'Authentication required',
      });
      return;
    }

    const studentId = req.user.uid;

    const { message, intent, language = 'en' } = req.body;

    // Get conversation history
    const conversationHistory = await getConversationHistory(studentId, 10);
    console.log('Conversation history:', JSON.stringify(conversationHistory, null, 2));

    // Search knowledge base for relevant information
    const knowledgeResults = await searchKnowledgeBase(message);

    // Route to appropriate AI agent based on intent or message analysis
    let aiResponse;
    
    try {
      if (intent === 'academic') {
        aiResponse = await academicAgent({
          message,
          studentId,
          academicContext: await getAcademicContext(studentId) || undefined,
        });
      } else if (intent === 'administrative') {
        aiResponse = await administrativeAgent({
          message,
          studentId,
        });
      } else if (intent === 'support') {
        aiResponse = await supportAgent({
          message,
          studentId,
        });
      } else if (knowledgeResults.length > 0) {
        aiResponse = await knowledgeAgent({
          message,
          studentId,
          searchResults: knowledgeResults,
        });
      } else {
        // Use base Sahayak agent for general queries
        console.log('Calling sahayakAgent with:', { message, studentId, conversationHistory: conversationHistory.length, language });
        aiResponse = await sahayakAgent({
          message,
          studentId,
          conversationHistory,
          language,
        });
        console.log('Sahayak agent response:', aiResponse);
      }
    } catch (agentError) {
      console.error('AI Agent error:', agentError);
      const errorMessage = agentError instanceof Error ? agentError.message : 'Unknown error';
      throw new Error(`AI Agent processing failed: ${errorMessage}`);
    }

    // Save the conversation
    await saveConversation(studentId, message, aiResponse.message, aiResponse.intent);

    // Check if escalation is needed
    if (aiResponse.requiresHumanEscalation) {
      await createSupportTicket(studentId, message, aiResponse);
    }

    const response: ApiResponse = {
      success: true,
      data: {
        message: aiResponse.message,
        intent: aiResponse.intent,
        confidence: aiResponse.confidence,
        suggestedActions: aiResponse.suggestedActions,
        requiresEscalation: aiResponse.requiresHumanEscalation,
        language: aiResponse.language,
        timestamp: new Date(),
      },
    };

    res.json(response);
  } catch (error) {
    console.error('AI chat error:', error);
    res.status(500).json({
      success: false,
      error: 'INTERNAL_ERROR',
      message: 'Failed to process chat message',
    });
  }
});

// Get chat history with AI context
router.get('/history', [
  body('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
], authMiddleware, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'UNAUTHORIZED',
        message: 'Authentication required',
      });
      return;
    }

    const limit = parseInt(req.query.limit as string) || 20;
    const studentId = req.user.uid;

    const history = await getConversationHistory(studentId, limit);

    const response: ApiResponse = {
      success: true,
      data: history,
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
});

// Get AI analytics for the student
router.get('/analytics', authMiddleware, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'UNAUTHORIZED',
        message: 'Authentication required',
      });
      return;
    }

    const analytics = {
      totalInteractions: 0,
      intentDistribution: {},
      averageConfidence: 0,
      escalationRate: 0,
      recentActivity: [],
    };

    const response: ApiResponse = {
      success: true,
      data: analytics,
    };

    res.json(response);
  } catch (error) {
    console.error('Get AI analytics error:', error);
    res.status(500).json({
      success: false,
      error: 'INTERNAL_ERROR',
      message: 'Failed to fetch AI analytics',
    });
  }
});








export default router;

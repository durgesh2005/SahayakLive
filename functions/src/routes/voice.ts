import { Router, Response } from 'express';
import { initializeApp, getApps } from 'firebase-admin/app';
import { body, validationResult } from 'express-validator';
import { AuthenticatedRequest, ApiResponse } from '../types';
import { authMiddleware } from '../middleware/auth';
import { sahayakAgent, academicAgent, administrativeAgent, supportAgent, knowledgeAgent } from '../ai/agents/sahayak-agents';
import { getConversationHistory, saveConversation } from '../services/conversation';
import { searchKnowledgeBase } from '../services/knowledge';
import { getAcademicContext } from '../services/student';

// Initialize Firebase Admin if not already initialized
if (getApps().length === 0) {
  initializeApp();
}

const router = Router();

// Voice language configurations
const VOICE_LANGUAGES = {
  en: { code: 'en-US', name: 'en-US-Wavenet-D' },
  hi: { code: 'hi-IN', name: 'hi-IN-Wavenet-A' },
  es: { code: 'es-ES', name: 'es-ES-Wavenet-B' },
  fr: { code: 'fr-FR', name: 'fr-FR-Wavenet-A' },
  ar: { code: 'ar-XA', name: 'ar-XA-Wavenet-A' },
  zh: { code: 'zh-CN', name: 'zh-CN-Wavenet-A' },
} as const;

// Voice chat endpoint (text-based for now, will be enhanced with audio later)
router.post('/chat', [
  body('message').isString().isLength({ min: 1, max: 2000 }).withMessage('Message is required and must be less than 2000 characters'),
  body('language').optional().isString().withMessage('Language must be a string'),
  body('intent').optional().isString().withMessage('Intent must be a string'),
], authMiddleware, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    console.log('Voice chat request received:', { 
      body: req.body, 
      user: req.user?.uid,
      timestamp: new Date().toISOString() 
    });

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('Validation errors:', errors.array());
      res.status(400).json({
        success: false,
        error: 'VALIDATION_ERROR',
        message: 'Invalid request data',
        data: errors.array(),
      });
      return;
    }

    if (!req.user) {
      console.log('No user found in request');
      res.status(401).json({
        success: false,
        error: 'UNAUTHORIZED',
        message: 'Authentication required',
      });
      return;
    }

    const studentId = req.user.uid;

    const { message, language = 'en', intent } = req.body;
    
    console.log('Processing voice chat:', { message, language, intent, studentId });

    // Get conversation history
    console.log('Getting conversation history...');
    const conversationHistory = await getConversationHistory(studentId, 10);
    console.log('Conversation history retrieved:', conversationHistory.length, 'messages');
    
    console.log('Searching knowledge base...');
    const knowledgeResults = await searchKnowledgeBase(message);
    console.log('Knowledge results:', knowledgeResults.length, 'results');

    let aiResponse;
    
    try {
      if (intent === 'academic') {
        console.log('Using academic agent...');
        const academicContext = await getAcademicContext(studentId);
        aiResponse = await academicAgent({
          message,
          studentId,
          academicContext: academicContext || undefined,
        });
      } else if (intent === 'administrative') {
        console.log('Using administrative agent...');
        aiResponse = await administrativeAgent({
          message,
          studentId,
        });
      } else if (intent === 'support') {
        console.log('Using support agent...');
        aiResponse = await supportAgent({
          message,
          studentId,
        });
      } else if (knowledgeResults.length > 0) {
        console.log('Using knowledge agent...');
        aiResponse = await knowledgeAgent({
          message,
          studentId,
          searchResults: knowledgeResults,
        });
      } else {
        console.log('Using base Sahayak agent...');
        aiResponse = await sahayakAgent({
          message,
          studentId,
          conversationHistory: conversationHistory.map(msg => ({
            role: msg.role,
            content: msg.content,
            timestamp: msg.timestamp,
          })),
          language,
        });
      }
      console.log('AI response generated:', { 
        message: aiResponse.message?.substring(0, 100) + '...', 
        intent: aiResponse.intent,
        confidence: aiResponse.confidence 
      });
    } catch (aiError) {
      console.error('AI agent error:', aiError);
      throw aiError;
    }

    // Save the conversation
    await saveConversation(studentId, message, aiResponse.message, aiResponse.intent);

    // Return response with voice configuration
    const apiResponse: ApiResponse<{
      message: string;
      intent: string;
      confidence: number;
      voiceConfig: {
        language: string;
        voiceName: string;
        languageCode: string;
      };
    }> = {
      success: true,
      data: {
        message: aiResponse.message,
        intent: aiResponse.intent,
        confidence: aiResponse.confidence,
        voiceConfig: {
          language,
          voiceName: VOICE_LANGUAGES[language as keyof typeof VOICE_LANGUAGES]?.name || VOICE_LANGUAGES.en.name,
          languageCode: VOICE_LANGUAGES[language as keyof typeof VOICE_LANGUAGES]?.code || VOICE_LANGUAGES.en.code,
        },
      },
      message: 'Voice chat completed successfully',
    };

    res.json(apiResponse);
  } catch (error) {
    console.error('Voice chat error:', error);
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    res.status(500).json({
      success: false,
      error: 'INTERNAL_ERROR',
      message: 'Failed to process voice chat',
      details: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// Get available voice configurations
router.get('/voices/:language', async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'UNAUTHORIZED',
        message: 'Authentication required',
      });
      return;
    }

    const { language } = req.params;
    const languageConfig = VOICE_LANGUAGES[language as keyof typeof VOICE_LANGUAGES];

    if (!languageConfig) {
      res.status(400).json({
        success: false,
        error: 'UNSUPPORTED_LANGUAGE',
        message: 'Language not supported',
      });
      return;
    }

    const apiResponse: ApiResponse<{ 
      language: string;
      voiceName: string;
      languageCode: string;
    }> = {
      success: true,
      data: {
        language,
        voiceName: languageConfig.name,
        languageCode: languageConfig.code,
      },
      message: 'Voice configuration retrieved successfully',
    };

    res.json(apiResponse);
  } catch (error) {
    console.error('Get voice config error:', error);
    res.status(500).json({
      success: false,
      error: 'INTERNAL_ERROR',
      message: 'Failed to retrieve voice configuration',
    });
  }
});

// Get all supported languages
router.get('/languages', async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'UNAUTHORIZED',
        message: 'Authentication required',
      });
      return;
    }

    const languages = Object.keys(VOICE_LANGUAGES).map(lang => ({
      code: lang,
      name: VOICE_LANGUAGES[lang as keyof typeof VOICE_LANGUAGES].name,
      languageCode: VOICE_LANGUAGES[lang as keyof typeof VOICE_LANGUAGES].code,
    }));

    const apiResponse: ApiResponse<{ languages: any[] }> = {
      success: true,
      data: { languages },
      message: 'Supported languages retrieved successfully',
    };

    res.json(apiResponse);
  } catch (error) {
    console.error('Get languages error:', error);
    res.status(500).json({
      success: false,
      error: 'INTERNAL_ERROR',
      message: 'Failed to retrieve supported languages',
    });
  }
});

export default router;
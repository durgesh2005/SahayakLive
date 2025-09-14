"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const auth_1 = require("../middleware/auth");
const sahayak_agents_1 = require("../ai/agents/sahayak-agents");
const app_1 = require("firebase-admin/app");
const conversation_1 = require("../services/conversation");
const knowledge_1 = require("../services/knowledge");
const student_1 = require("../services/student");
// Initialize Firebase Admin if not already initialized
if ((0, app_1.getApps)().length === 0) {
    (0, app_1.initializeApp)();
}
const router = (0, express_1.Router)();
// Enhanced chat endpoint with AI integration
router.post('/', [
    (0, express_validator_1.body)('message').isString().isLength({ min: 1, max: 2000 }).withMessage('Message is required and must be less than 2000 characters'),
    (0, express_validator_1.body)('intent').optional().isIn(['academic', 'administrative', 'support', 'general']).withMessage('Invalid intent'),
    (0, express_validator_1.body)('language').optional().isString().isLength({ min: 2, max: 5 }).withMessage('Invalid language code'),
], auth_1.authMiddleware, async (req, res) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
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
        const conversationHistory = await (0, conversation_1.getConversationHistory)(studentId, 10);
        console.log('Conversation history:', JSON.stringify(conversationHistory, null, 2));
        // Search knowledge base for relevant information
        const knowledgeResults = await (0, knowledge_1.searchKnowledgeBase)(message);
        // Route to appropriate AI agent based on intent or message analysis
        let aiResponse;
        try {
            if (intent === 'academic') {
                aiResponse = await (0, sahayak_agents_1.academicAgent)({
                    message,
                    studentId,
                    academicContext: await (0, student_1.getAcademicContext)(studentId) || undefined,
                });
            }
            else if (intent === 'administrative') {
                aiResponse = await (0, sahayak_agents_1.administrativeAgent)({
                    message,
                    studentId,
                });
            }
            else if (intent === 'support') {
                aiResponse = await (0, sahayak_agents_1.supportAgent)({
                    message,
                    studentId,
                });
            }
            else if (knowledgeResults.length > 0) {
                aiResponse = await (0, sahayak_agents_1.knowledgeAgent)({
                    message,
                    studentId,
                    searchResults: knowledgeResults,
                });
            }
            else {
                // Use base Sahayak agent for general queries
                console.log('Calling sahayakAgent with:', { message, studentId, conversationHistory: conversationHistory.length, language });
                aiResponse = await (0, sahayak_agents_1.sahayakAgent)({
                    message,
                    studentId,
                    conversationHistory,
                    language,
                });
                console.log('Sahayak agent response:', aiResponse);
            }
        }
        catch (agentError) {
            console.error('AI Agent error:', agentError);
            const errorMessage = agentError instanceof Error ? agentError.message : 'Unknown error';
            throw new Error(`AI Agent processing failed: ${errorMessage}`);
        }
        // Save the conversation
        await (0, conversation_1.saveConversation)(studentId, message, aiResponse.message, aiResponse.intent);
        // Check if escalation is needed
        if (aiResponse.requiresHumanEscalation) {
            await (0, conversation_1.createSupportTicket)(studentId, message, aiResponse);
        }
        const response = {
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
    }
    catch (error) {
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
    (0, express_validator_1.body)('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
], auth_1.authMiddleware, async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                error: 'UNAUTHORIZED',
                message: 'Authentication required',
            });
            return;
        }
        const limit = parseInt(req.query.limit) || 20;
        const studentId = req.user.uid;
        const history = await (0, conversation_1.getConversationHistory)(studentId, limit);
        const response = {
            success: true,
            data: history,
        };
        res.json(response);
    }
    catch (error) {
        console.error('Get chat history error:', error);
        res.status(500).json({
            success: false,
            error: 'INTERNAL_ERROR',
            message: 'Failed to fetch chat history',
        });
    }
});
// Get AI analytics for the student
router.get('/analytics', auth_1.authMiddleware, async (req, res) => {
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
        const response = {
            success: true,
            data: analytics,
        };
        res.json(response);
    }
    catch (error) {
        console.error('Get AI analytics error:', error);
        res.status(500).json({
            success: false,
            error: 'INTERNAL_ERROR',
            message: 'Failed to fetch AI analytics',
        });
    }
});
exports.default = router;
//# sourceMappingURL=ai-chat.js.map
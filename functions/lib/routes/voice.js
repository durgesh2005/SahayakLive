"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const app_1 = require("firebase-admin/app");
const express_validator_1 = require("express-validator");
const auth_1 = require("../middleware/auth");
const sahayak_agents_1 = require("../ai/agents/sahayak-agents");
const conversation_1 = require("../services/conversation");
const knowledge_1 = require("../services/knowledge");
const student_1 = require("../services/student");
// Initialize Firebase Admin if not already initialized
if ((0, app_1.getApps)().length === 0) {
    (0, app_1.initializeApp)();
}
const router = (0, express_1.Router)();
// Voice language configurations
const VOICE_LANGUAGES = {
    en: { code: 'en-US', name: 'en-US-Wavenet-D' },
    hi: { code: 'hi-IN', name: 'hi-IN-Wavenet-A' },
    es: { code: 'es-ES', name: 'es-ES-Wavenet-B' },
    fr: { code: 'fr-FR', name: 'fr-FR-Wavenet-A' },
    ar: { code: 'ar-XA', name: 'ar-XA-Wavenet-A' },
    zh: { code: 'zh-CN', name: 'zh-CN-Wavenet-A' },
};
// Voice chat endpoint (text-based for now, will be enhanced with audio later)
router.post('/chat', [
    (0, express_validator_1.body)('message').isString().isLength({ min: 1, max: 2000 }).withMessage('Message is required and must be less than 2000 characters'),
    (0, express_validator_1.body)('language').optional().isString().withMessage('Language must be a string'),
    (0, express_validator_1.body)('intent').optional().isString().withMessage('Intent must be a string'),
], auth_1.authMiddleware, async (req, res) => {
    var _a, _b, _c, _d;
    try {
        console.log('Voice chat request received:', {
            body: req.body,
            user: (_a = req.user) === null || _a === void 0 ? void 0 : _a.uid,
            timestamp: new Date().toISOString()
        });
        const errors = (0, express_validator_1.validationResult)(req);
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
        const conversationHistory = await (0, conversation_1.getConversationHistory)(studentId, 10);
        console.log('Conversation history retrieved:', conversationHistory.length, 'messages');
        console.log('Searching knowledge base...');
        const knowledgeResults = await (0, knowledge_1.searchKnowledgeBase)(message);
        console.log('Knowledge results:', knowledgeResults.length, 'results');
        let aiResponse;
        try {
            if (intent === 'academic') {
                console.log('Using academic agent...');
                const academicContext = await (0, student_1.getAcademicContext)(studentId);
                aiResponse = await (0, sahayak_agents_1.academicAgent)({
                    message,
                    studentId,
                    academicContext: academicContext || undefined,
                });
            }
            else if (intent === 'administrative') {
                console.log('Using administrative agent...');
                aiResponse = await (0, sahayak_agents_1.administrativeAgent)({
                    message,
                    studentId,
                });
            }
            else if (intent === 'support') {
                console.log('Using support agent...');
                aiResponse = await (0, sahayak_agents_1.supportAgent)({
                    message,
                    studentId,
                });
            }
            else if (knowledgeResults.length > 0) {
                console.log('Using knowledge agent...');
                aiResponse = await (0, sahayak_agents_1.knowledgeAgent)({
                    message,
                    studentId,
                    searchResults: knowledgeResults,
                });
            }
            else {
                console.log('Using base Sahayak agent...');
                aiResponse = await (0, sahayak_agents_1.sahayakAgent)({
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
                message: ((_b = aiResponse.message) === null || _b === void 0 ? void 0 : _b.substring(0, 100)) + '...',
                intent: aiResponse.intent,
                confidence: aiResponse.confidence
            });
        }
        catch (aiError) {
            console.error('AI agent error:', aiError);
            throw aiError;
        }
        // Save the conversation
        await (0, conversation_1.saveConversation)(studentId, message, aiResponse.message, aiResponse.intent);
        // Return response with voice configuration
        const apiResponse = {
            success: true,
            data: {
                message: aiResponse.message,
                intent: aiResponse.intent,
                confidence: aiResponse.confidence,
                voiceConfig: {
                    language,
                    voiceName: ((_c = VOICE_LANGUAGES[language]) === null || _c === void 0 ? void 0 : _c.name) || VOICE_LANGUAGES.en.name,
                    languageCode: ((_d = VOICE_LANGUAGES[language]) === null || _d === void 0 ? void 0 : _d.code) || VOICE_LANGUAGES.en.code,
                },
            },
            message: 'Voice chat completed successfully',
        };
        res.json(apiResponse);
    }
    catch (error) {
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
router.get('/voices/:language', async (req, res) => {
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
        const languageConfig = VOICE_LANGUAGES[language];
        if (!languageConfig) {
            res.status(400).json({
                success: false,
                error: 'UNSUPPORTED_LANGUAGE',
                message: 'Language not supported',
            });
            return;
        }
        const apiResponse = {
            success: true,
            data: {
                language,
                voiceName: languageConfig.name,
                languageCode: languageConfig.code,
            },
            message: 'Voice configuration retrieved successfully',
        };
        res.json(apiResponse);
    }
    catch (error) {
        console.error('Get voice config error:', error);
        res.status(500).json({
            success: false,
            error: 'INTERNAL_ERROR',
            message: 'Failed to retrieve voice configuration',
        });
    }
});
// Get all supported languages
router.get('/languages', async (req, res) => {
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
            name: VOICE_LANGUAGES[lang].name,
            languageCode: VOICE_LANGUAGES[lang].code,
        }));
        const apiResponse = {
            success: true,
            data: { languages },
            message: 'Supported languages retrieved successfully',
        };
        res.json(apiResponse);
    }
    catch (error) {
        console.error('Get languages error:', error);
        res.status(500).json({
            success: false,
            error: 'INTERNAL_ERROR',
            message: 'Failed to retrieve supported languages',
        });
    }
});
exports.default = router;
//# sourceMappingURL=voice.js.map
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SUPPORTED_LANGUAGES = exports.AI_MODELS = exports.AIResponseSchema = exports.StudentProfileSchema = exports.ChatMessageSchema = exports.ai = void 0;
const genkit_1 = require("genkit");
const googleai_1 = require("@genkit-ai/googleai");
const zod_1 = require("zod");
// Initialize Genkit with Google AI
exports.ai = (0, genkit_1.genkit)({
    plugins: [
        (0, googleai_1.googleAI)({
            apiKey: process.env.GOOGLE_AI_API_KEY || 'AIzaSyAmA-waqhpwlXLTXPqyAb9SSOdsrfcsi8o',
        }),
    ],
    model: googleai_1.gemini15Flash, // set default model
});
// Define schemas for AI responses
exports.ChatMessageSchema = zod_1.z.object({
    role: zod_1.z.enum(['user', 'assistant', 'system']),
    content: zod_1.z.string(),
    timestamp: zod_1.z.date().optional(),
});
exports.StudentProfileSchema = zod_1.z.object({
    uid: zod_1.z.string(),
    email: zod_1.z.string().email(),
    firstName: zod_1.z.string(),
    lastName: zod_1.z.string(),
    locale: zod_1.z.string(),
    academicLevel: zod_1.z.string().optional(),
    major: zod_1.z.string().optional(),
    interests: zod_1.z.array(zod_1.z.string()).optional(),
});
exports.AIResponseSchema = zod_1.z.object({
    message: zod_1.z.string(),
    intent: zod_1.z.enum(['academic', 'administrative', 'support', 'general']),
    confidence: zod_1.z.number().min(0).max(1),
    suggestedActions: zod_1.z.array(zod_1.z.string()).optional(),
    requiresHumanEscalation: zod_1.z.boolean().optional(),
    language: zod_1.z.string().optional(),
});
// AI Model configurations
exports.AI_MODELS = {
    // Primary model for general conversations
    PRIMARY: googleai_1.gemini15Flash,
    // Fast model for simple queries
    FAST: googleai_1.gemini15Flash,
    // Advanced model for complex reasoning
    ADVANCED: googleai_1.gemini15Flash,
};
// Language configurations
exports.SUPPORTED_LANGUAGES = {
    en: 'English',
    hi: 'Hindi',
    es: 'Spanish',
    fr: 'French',
    ar: 'Arabic',
    zh: 'Chinese',
};
//# sourceMappingURL=genkit.js.map
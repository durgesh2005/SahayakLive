"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.aiService = exports.AIService = exports.AIResponseSchema = void 0;
const generative_ai_1 = require("@google/generative-ai");
const openai_1 = require("openai");
const zod_1 = require("zod");
// AI Response Schema
exports.AIResponseSchema = zod_1.z.object({
    message: zod_1.z.string(),
    intent: zod_1.z.enum(['academic', 'administrative', 'support', 'general']),
    confidence: zod_1.z.number().min(0).max(1),
    suggestedActions: zod_1.z.array(zod_1.z.string()).optional(),
    requiresHumanEscalation: zod_1.z.boolean().optional(),
    language: zod_1.z.string().optional(),
});
// AI Service Class
class AIService {
    constructor() {
        // Initialize Google AI (Gemini)
        this.gemini = new generative_ai_1.GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY || 'test-key');
        // Initialize OpenAI
        this.openai = new openai_1.OpenAI({
            apiKey: process.env.OPENAI_API_KEY || 'test-key',
        });
    }
    // Generate response using Gemini
    async generateWithGemini(message, context, language = 'en') {
        try {
            const model = this.gemini.getGenerativeModel({
                model: 'gemini-1.5-flash',
                generationConfig: {
                    temperature: 0.7,
                    maxOutputTokens: 1000,
                },
            });
            const prompt = `
You are Sahayak, an AI student support assistant. You are empathetic, knowledgeable, and culturally aware.

${context}

Student Message: ${message}

Respond in a helpful, professional, and supportive manner. Consider the student's context and provide relevant, actionable guidance.

Response format:
- Be concise but comprehensive
- Provide actionable steps when possible
- Show empathy and understanding
- Maintain a professional yet friendly tone
      `;
            const result = await model.generateContent(prompt);
            const response = await result.response;
            const text = response.text();
            return {
                message: text,
                intent: this.classifyIntent(message),
                confidence: 0.8,
                suggestedActions: this.extractSuggestedActions(text),
                requiresHumanEscalation: this.checkIfEscalationNeeded(message),
                language,
            };
        }
        catch (error) {
            console.error('Gemini API error:', error);
            return this.getFallbackResponse(message);
        }
    }
    // Generate response using OpenAI
    async generateWithOpenAI(message, context, language = 'en') {
        var _a, _b;
        try {
            const completion = await this.openai.chat.completions.create({
                model: 'gpt-3.5-turbo',
                messages: [
                    {
                        role: 'system',
                        content: `You are Sahayak, an AI student support assistant. You are empathetic, knowledgeable, and culturally aware.

${context}

Provide helpful, professional, and supportive responses. Consider the student's context and provide relevant, actionable guidance.`,
                    },
                    {
                        role: 'user',
                        content: message,
                    },
                ],
                max_tokens: 1000,
                temperature: 0.7,
            });
            const text = ((_b = (_a = completion.choices[0]) === null || _a === void 0 ? void 0 : _a.message) === null || _b === void 0 ? void 0 : _b.content) || '';
            return {
                message: text,
                intent: this.classifyIntent(message),
                confidence: 0.8,
                suggestedActions: this.extractSuggestedActions(text),
                requiresHumanEscalation: this.checkIfEscalationNeeded(message),
                language,
            };
        }
        catch (error) {
            console.error('OpenAI API error:', error);
            return this.getFallbackResponse(message);
        }
    }
    // Academic Support Agent
    async generateAcademicResponse(message, academicContext) {
        var _a;
        const context = `
You are Sahayak, an AI academic advisor specializing in:
- Course planning and recommendations
- Study strategies and time management
- Assignment and project guidance
- Exam preparation and stress management

Student Academic Context:
- Academic Level: ${(academicContext === null || academicContext === void 0 ? void 0 : academicContext.academicLevel) || 'Not specified'}
- Major: ${(academicContext === null || academicContext === void 0 ? void 0 : academicContext.major) || 'Not specified'}
- Current Courses: ${((_a = academicContext === null || academicContext === void 0 ? void 0 : academicContext.currentCourses) === null || _a === void 0 ? void 0 : _a.join(', ')) || 'Not specified'}
    `;
        return this.generateWithGemini(message, context);
    }
    // Administrative Support Agent
    async generateAdministrativeResponse(message) {
        const context = `
You are Sahayak, an AI administrative assistant helping with:
- Fee payment guidance and financial aid
- Registration and enrollment processes
- Document requirements and submissions
- Campus services and facilities
- Policy explanations and procedures

Provide clear, step-by-step guidance for administrative processes.
    `;
        return this.generateWithGemini(message, context);
    }
    // Emotional Support Agent
    async generateSupportResponse(message) {
        const context = `
You are Sahayak, an AI emotional support companion providing:
- Empathetic listening and emotional support
- Stress and anxiety management techniques
- Mental health awareness and resources
- Peer connection facilitation
- Crisis intervention guidance

Respond with empathy, understanding, and practical support. If the student expresses serious mental health concerns, suggest contacting campus counseling services.
    `;
        const response = await this.generateWithGemini(message, context);
        // Check for crisis indicators
        if (this.checkForCrisisIndicators(message)) {
            response.requiresHumanEscalation = true;
            response.suggestedActions = [
                'Contact campus counseling services',
                'Call emergency helpline',
                'Speak with a trusted advisor',
            ];
        }
        return response;
    }
    // Knowledge Base Agent
    async generateKnowledgeResponse(message, searchResults) {
        const knowledgeContext = searchResults.length > 0
            ? `\n\nRelevant Knowledge Base Articles:\n${searchResults.map(r => `- ${r.title}: ${r.content.substring(0, 200)}...`).join('\n')}`
            : '';
        const context = `
You are Sahayak, an AI knowledge assistant helping students find and understand information.

${knowledgeContext}

Provide accurate, helpful answers based on available information. If information is not available, acknowledge this and suggest alternative resources.
    `;
        return this.generateWithGemini(message, context);
    }
    // Helper methods
    classifyIntent(message) {
        const academicKeywords = ['course', 'study', 'assignment', 'exam', 'grade', 'academic', 'major', 'degree'];
        const adminKeywords = ['fee', 'payment', 'registration', 'enrollment', 'document', 'form', 'process'];
        const supportKeywords = ['stress', 'anxiety', 'help', 'support', 'feel', 'worried', 'depressed', 'crisis'];
        const lowerMessage = message.toLowerCase();
        if (academicKeywords.some(keyword => lowerMessage.includes(keyword))) {
            return 'academic';
        }
        else if (adminKeywords.some(keyword => lowerMessage.includes(keyword))) {
            return 'administrative';
        }
        else if (supportKeywords.some(keyword => lowerMessage.includes(keyword))) {
            return 'support';
        }
        return 'general';
    }
    extractSuggestedActions(response) {
        const actions = [];
        if (response.includes('contact') || response.includes('reach out')) {
            actions.push('Contact advisor');
        }
        if (response.includes('schedule') || response.includes('appointment')) {
            actions.push('Schedule meeting');
        }
        if (response.includes('document') || response.includes('form')) {
            actions.push('Submit document');
        }
        if (response.includes('payment') || response.includes('fee')) {
            actions.push('Make payment');
        }
        return actions;
    }
    checkIfEscalationNeeded(message) {
        const escalationKeywords = ['complex', 'urgent', 'emergency', 'crisis', 'complaint', 'appeal'];
        return escalationKeywords.some(keyword => message.toLowerCase().includes(keyword));
    }
    checkForCrisisIndicators(message) {
        const crisisKeywords = ['suicide', 'self-harm', 'crisis', 'emergency', 'urgent help', 'can\'t cope'];
        return crisisKeywords.some(keyword => message.toLowerCase().includes(keyword));
    }
    getFallbackResponse(message) {
        return {
            message: "I understand you need help. I'm currently experiencing some technical difficulties, but I'm here to assist you. Please try rephrasing your question, or if it's urgent, consider contacting our support team directly.",
            intent: 'general',
            confidence: 0.3,
            suggestedActions: ['Contact support team', 'Try rephrasing your question'],
            requiresHumanEscalation: true,
        };
    }
}
exports.AIService = AIService;
// Export singleton instance
exports.aiService = new AIService();
//# sourceMappingURL=ai-service.js.map
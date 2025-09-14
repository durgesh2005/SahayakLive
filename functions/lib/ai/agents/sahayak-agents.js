"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.knowledgeAgent = exports.supportAgent = exports.administrativeAgent = exports.academicAgent = exports.sahayakAgent = void 0;
const genkit_1 = require("../genkit");
const firestore_1 = require("firebase-admin/firestore");
const zod_1 = require("zod");
const db = (0, firestore_1.getFirestore)();
// Base Sahayak AI Agent
exports.sahayakAgent = genkit_1.ai.defineFlow({
    name: 'sahayak-agent',
    inputSchema: zod_1.z.object({
        message: zod_1.z.string(),
        studentId: zod_1.z.string(),
        conversationHistory: zod_1.z.array(genkit_1.ChatMessageSchema).optional(),
        language: zod_1.z.string().optional(),
    }),
    outputSchema: genkit_1.AIResponseSchema,
}, async (input) => {
    const { message, studentId, conversationHistory = [], language = 'en' } = input;
    // Get student profile for context
    const studentProfile = await getStudentProfile(studentId);
    // Build conversation context
    const context = buildConversationContext(studentProfile, conversationHistory, language);
    // Generate AI response
    const response = await generateResponse(message, context, language);
    // Log interaction for analytics
    await logInteraction(studentId, message, response);
    return response;
});
// Academic Support Agent
exports.academicAgent = genkit_1.ai.defineFlow({
    name: 'academic-agent',
    inputSchema: zod_1.z.object({
        message: zod_1.z.string(),
        studentId: zod_1.z.string(),
        academicContext: zod_1.z.object({
            currentCourses: zod_1.z.array(zod_1.z.string()).optional(),
            academicLevel: zod_1.z.string().optional(),
            major: zod_1.z.string().optional(),
        }).optional(),
    }),
    outputSchema: genkit_1.AIResponseSchema,
}, async (input) => {
    var _a;
    const { message, academicContext } = input;
    const prompt = `
You are Sahayak, an AI academic advisor and tutor for students. You specialize in:
- Course planning and recommendations
- Study strategies and time management
- Assignment and project guidance
- Exam preparation and stress management
- Academic goal setting and career planning
- Explaining academic concepts and subjects
- Answering questions about various fields of study
- Providing educational content and explanations

Student Context:
- Academic Level: ${(academicContext === null || academicContext === void 0 ? void 0 : academicContext.academicLevel) || 'Not specified'}
- Major: ${(academicContext === null || academicContext === void 0 ? void 0 : academicContext.major) || 'Not specified'}
- Current Courses: ${((_a = academicContext === null || academicContext === void 0 ? void 0 : academicContext.currentCourses) === null || _a === void 0 ? void 0 : _a.join(', ')) || 'Not specified'}

Student Message: ${message}

Provide helpful, empathetic, and educational responses. If the student is asking about academic concepts, subjects, or topics, provide clear explanations and educational content. Be encouraging and supportive while maintaining professionalism. You can explain complex topics in simple terms and provide examples when helpful.
    `;
    const response = await genkit_1.ai.generate(prompt);
    return {
        message: response.text,
        intent: 'academic',
        confidence: 0.9,
        suggestedActions: extractSuggestedActions(response.text),
        requiresHumanEscalation: false,
    };
});
// Administrative Support Agent
exports.administrativeAgent = genkit_1.ai.defineFlow({
    name: 'administrative-agent',
    inputSchema: zod_1.z.object({
        message: zod_1.z.string(),
        studentId: zod_1.z.string(),
    }),
    outputSchema: genkit_1.AIResponseSchema,
}, async (input) => {
    const { message } = input;
    const prompt = `
You are Sahayak, an AI administrative assistant for students. You help with:
- Fee payment guidance and financial aid
- Registration and enrollment processes
- Document requirements and submissions
- Campus services and facilities
- Policy explanations and procedures

Student Message: ${message}

Provide clear, step-by-step guidance for administrative processes. If the query requires specific account information or complex procedures, suggest escalating to a human advisor.
    `;
    const response = await genkit_1.ai.generate(prompt);
    return {
        message: response.text,
        intent: 'administrative',
        confidence: 0.85,
        suggestedActions: extractSuggestedActions(response.text),
        requiresHumanEscalation: checkIfEscalationNeeded(message),
    };
});
// Emotional Support Agent
exports.supportAgent = genkit_1.ai.defineFlow({
    name: 'support-agent',
    inputSchema: zod_1.z.object({
        message: zod_1.z.string(),
        studentId: zod_1.z.string(),
    }),
    outputSchema: genkit_1.AIResponseSchema,
}, async (input) => {
    const { message } = input;
    const prompt = `
You are Sahayak, an AI emotional support companion for students. You provide:
- Empathetic listening and emotional support
- Stress and anxiety management techniques
- Mental health awareness and resources
- Peer connection facilitation
- Crisis intervention guidance

Student Message: ${message}

Respond with empathy, understanding, and practical support. If the student expresses serious mental health concerns or crisis situations, immediately suggest contacting campus counseling services or emergency resources.
    `;
    const response = await genkit_1.ai.generate(prompt);
    const requiresEscalation = checkForCrisisIndicators(message);
    return {
        message: response.text,
        intent: 'support',
        confidence: 0.9,
        suggestedActions: extractSuggestedActions(response.text),
        requiresHumanEscalation: requiresEscalation,
    };
});
// Knowledge Base Agent
exports.knowledgeAgent = genkit_1.ai.defineFlow({
    name: 'knowledge-agent',
    inputSchema: zod_1.z.object({
        message: zod_1.z.string(),
        studentId: zod_1.z.string(),
        searchResults: zod_1.z.array(zod_1.z.object({
            title: zod_1.z.string(),
            content: zod_1.z.string(),
            category: zod_1.z.string(),
        })).optional(),
    }),
    outputSchema: genkit_1.AIResponseSchema,
}, async (input) => {
    const { message, searchResults = [] } = input;
    const knowledgeContext = searchResults.length > 0
        ? `\n\nRelevant Knowledge Base Articles:\n${searchResults.map(r => `- ${r.title}: ${r.content.substring(0, 200)}...`).join('\n')}`
        : '';
    const prompt = `
You are Sahayak, an AI knowledge assistant. You help students find and understand information from the knowledge base.

Student Question: ${message}
${knowledgeContext}

Provide accurate, helpful answers based on the available information. If the knowledge base doesn't contain relevant information, acknowledge this and suggest alternative resources or escalating to a human advisor.
    `;
    const response = await genkit_1.ai.generate(prompt);
    return {
        message: response.text,
        intent: 'general',
        confidence: searchResults.length > 0 ? 0.9 : 0.6,
        suggestedActions: extractSuggestedActions(response.text),
        requiresHumanEscalation: searchResults.length === 0,
    };
});
// Helper functions
async function getStudentProfile(studentId) {
    try {
        const doc = await db.collection('students').doc(studentId).get();
        if (doc.exists) {
            return doc.data();
        }
        return null;
    }
    catch (error) {
        console.error('Error fetching student profile:', error);
        return null;
    }
}
function buildConversationContext(profile, history, language) {
    const profileContext = profile
        ? `Student: ${profile.firstName} ${profile.lastName} (${profile.email})\nLocale: ${profile.locale}\n`
        : 'Student: Anonymous\n';
    const historyContext = history.length > 0
        ? `\nRecent conversation:\n${history.slice(-5).map(msg => `${msg.role}: ${msg.content}`).join('\n')}`
        : '';
    return `${profileContext}${historyContext}\nLanguage: ${genkit_1.SUPPORTED_LANGUAGES[language] || 'English'}`;
}
async function generateResponse(message, context, language) {
    const prompt = `
You are Sahayak, an AI student support assistant and academic tutor. You are empathetic, knowledgeable, and culturally aware.

${context}

Student Message: ${message}

Respond in a helpful, professional, and supportive manner. Consider the student's context and provide relevant, actionable guidance. If the student is asking about academic concepts, subjects, or educational topics, provide clear explanations and educational content. You can explain complex topics in simple terms and provide examples when helpful.
  `;
    const response = await genkit_1.ai.generate(prompt);
    return {
        message: response.text,
        intent: classifyIntent(message),
        confidence: 0.8,
        suggestedActions: extractSuggestedActions(response.text),
        requiresHumanEscalation: false,
        language,
    };
}
function classifyIntent(message) {
    const academicKeywords = [
        'course', 'study', 'assignment', 'exam', 'grade', 'academic', 'major', 'degree',
        'data science', 'computer science', 'engineering', 'mathematics', 'statistics',
        'machine learning', 'artificial intelligence', 'programming', 'coding',
        'biology', 'chemistry', 'physics', 'literature', 'history', 'economics',
        'psychology', 'sociology', 'philosophy', 'business', 'finance', 'marketing',
        'what is', 'explain', 'define', 'concept', 'theory', 'research', 'analysis',
        'homework', 'project', 'thesis', 'dissertation', 'paper', 'essay'
    ];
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
function extractSuggestedActions(response) {
    // Simple extraction of suggested actions from response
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
function checkIfEscalationNeeded(message) {
    const escalationKeywords = ['complex', 'urgent', 'emergency', 'crisis', 'complaint', 'appeal'];
    return escalationKeywords.some(keyword => message.toLowerCase().includes(keyword));
}
function checkForCrisisIndicators(message) {
    const crisisKeywords = ['suicide', 'self-harm', 'crisis', 'emergency', 'urgent help', 'can\'t cope'];
    return crisisKeywords.some(keyword => message.toLowerCase().includes(keyword));
}
async function logInteraction(studentId, message, response) {
    try {
        await db.collection('aiInteractions').add({
            studentId,
            userMessage: message,
            aiResponse: response.message,
            intent: response.intent,
            confidence: response.confidence,
            timestamp: new Date(),
            requiresEscalation: response.requiresHumanEscalation,
        });
    }
    catch (error) {
        console.error('Error logging AI interaction:', error);
    }
}
//# sourceMappingURL=sahayak-agents.js.map
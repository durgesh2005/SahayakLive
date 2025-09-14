"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getConversationHistory = getConversationHistory;
exports.saveConversation = saveConversation;
exports.getConversationStats = getConversationStats;
exports.createSupportTicket = createSupportTicket;
const firestore_1 = require("firebase-admin/firestore");
const db = (0, firestore_1.getFirestore)();
async function getConversationHistory(studentId, limit = 10) {
    try {
        // For now, get all conversations for the student and sort in memory to avoid index requirement
        const conversationRef = db.collection('conversations')
            .where('studentId', '==', studentId);
        const snapshot = await conversationRef.get();
        if (snapshot.empty) {
            return [];
        }
        const conversations = [];
        snapshot.forEach(doc => {
            const data = doc.data();
            // Handle both old and new data formats
            if (data.role && data.content) {
                // New format
                conversations.push({
                    id: doc.id,
                    role: data.role,
                    content: data.content,
                    timestamp: data.timestamp.toDate(),
                    intent: data.intent,
                    confidence: data.confidence,
                });
            }
            else if (data.userMessage && data.aiResponse) {
                // Old format - convert to new format
                // Add user message
                conversations.push({
                    id: doc.id + '_user',
                    role: 'user',
                    content: data.userMessage,
                    timestamp: data.timestamp.toDate(),
                    intent: data.intent,
                    confidence: data.confidence,
                });
                // Add AI response
                conversations.push({
                    id: doc.id + '_ai',
                    role: 'assistant',
                    content: data.aiResponse,
                    timestamp: new Date(data.timestamp.toDate().getTime() + 1000),
                    intent: data.intent,
                    confidence: data.confidence,
                });
            }
        });
        // Sort by timestamp in memory and limit
        return conversations
            .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
            .slice(0, limit)
            .reverse(); // Return in chronological order
    }
    catch (error) {
        console.error('Error getting conversation history:', error);
        return [];
    }
}
async function saveConversation(studentId, userMessage, aiResponse, intent, confidence = 0.8) {
    try {
        const batch = db.batch();
        const timestamp = new Date();
        // Save user message
        const userMessageRef = db.collection('conversations').doc();
        batch.set(userMessageRef, {
            studentId,
            role: 'user',
            content: userMessage,
            timestamp,
            intent,
            confidence,
        });
        // Save AI response
        const aiMessageRef = db.collection('conversations').doc();
        batch.set(aiMessageRef, {
            studentId,
            role: 'assistant',
            content: aiResponse,
            timestamp: new Date(timestamp.getTime() + 1000), // 1 second later
            intent,
            confidence,
        });
        await batch.commit();
    }
    catch (error) {
        console.error('Error saving conversation:', error);
        throw error;
    }
}
async function getConversationStats(studentId) {
    try {
        const conversationRef = db.collection('conversations')
            .where('studentId', '==', studentId);
        const snapshot = await conversationRef.get();
        if (snapshot.empty) {
            return {
                totalMessages: 0,
                lastActivity: null,
                mostCommonIntent: null,
            };
        }
        let totalMessages = 0;
        let lastActivity = null;
        const intentCounts = {};
        snapshot.forEach(doc => {
            const data = doc.data();
            totalMessages++;
            const messageTime = data.timestamp.toDate();
            if (!lastActivity || messageTime > lastActivity) {
                lastActivity = messageTime;
            }
            if (data.intent) {
                intentCounts[data.intent] = (intentCounts[data.intent] || 0) + 1;
            }
        });
        const mostCommonIntent = Object.keys(intentCounts).length > 0
            ? Object.keys(intentCounts).reduce((a, b) => intentCounts[a] > intentCounts[b] ? a : b)
            : null;
        return {
            totalMessages,
            lastActivity,
            mostCommonIntent,
        };
    }
    catch (error) {
        console.error('Error getting conversation stats:', error);
        return {
            totalMessages: 0,
            lastActivity: null,
            mostCommonIntent: null,
        };
    }
}
async function createSupportTicket(studentId, message, aiResponse) {
    try {
        const ticketData = {
            studentId,
            title: 'AI Escalation: ' + message.substring(0, 50),
            description: `Original message: ${message}\n\nAI Response: ${aiResponse.message}\n\nEscalation reason: ${aiResponse.requiresHumanEscalation ? 'Complex query requiring human assistance' : 'User requested human help'}`,
            status: 'open',
            priority: 'medium',
            category: 'ai-escalation',
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        await db.collection('tickets').add(ticketData);
    }
    catch (error) {
        console.error('Error creating support ticket:', error);
    }
}
//# sourceMappingURL=conversation.js.map
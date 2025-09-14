"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.searchKnowledgeBase = searchKnowledgeBase;
exports.getKnowledgeArticle = getKnowledgeArticle;
exports.getKnowledgeCategories = getKnowledgeCategories;
const firestore_1 = require("firebase-admin/firestore");
const db = (0, firestore_1.getFirestore)();
async function searchKnowledgeBase(query, limit = 5) {
    try {
        // Simple text search implementation
        // In production, you might want to use a more sophisticated search engine
        const knowledgeRef = db.collection('knowledgeBase');
        const snapshot = await knowledgeRef.get();
        if (snapshot.empty) {
            return [];
        }
        const results = [];
        const queryLower = query.toLowerCase();
        const queryWords = queryLower.split(' ').filter(word => word.length > 2);
        snapshot.forEach(doc => {
            const data = doc.data();
            const title = data.title || '';
            const content = data.content || '';
            const category = data.category || 'general';
            const tags = data.tags || [];
            const titleLower = title.toLowerCase();
            const contentLower = content.toLowerCase();
            const tagsLower = tags.map((tag) => tag.toLowerCase());
            let relevanceScore = 0;
            // Calculate relevance score based on keyword matches
            queryWords.forEach(word => {
                if (titleLower.includes(word)) {
                    relevanceScore += 3; // Title matches are more important
                }
                if (contentLower.includes(word)) {
                    relevanceScore += 1; // Content matches
                }
                if (tagsLower.includes(word)) {
                    relevanceScore += 2; // Tag matches are important
                }
            });
            // Exact phrase match bonus
            if (titleLower.includes(queryLower) || contentLower.includes(queryLower)) {
                relevanceScore += 5;
            }
            if (relevanceScore > 0) {
                results.push({
                    id: doc.id,
                    title,
                    content,
                    category,
                    tags,
                    relevanceScore,
                });
            }
        });
        // Sort by relevance score and return top results
        return results
            .sort((a, b) => b.relevanceScore - a.relevanceScore)
            .slice(0, limit);
    }
    catch (error) {
        console.error('Error searching knowledge base:', error);
        return [];
    }
}
async function getKnowledgeArticle(id) {
    try {
        const doc = await db.collection('knowledgeBase').doc(id).get();
        if (!doc.exists) {
            return null;
        }
        const data = doc.data();
        return {
            id: doc.id,
            title: data.title || '',
            content: data.content || '',
            category: data.category || 'general',
            tags: data.tags || [],
            relevanceScore: 0,
        };
    }
    catch (error) {
        console.error('Error getting knowledge article:', error);
        return null;
    }
}
async function getKnowledgeCategories() {
    try {
        const knowledgeRef = db.collection('knowledgeBase');
        const snapshot = await knowledgeRef.get();
        const categories = new Set();
        snapshot.forEach(doc => {
            const data = doc.data();
            if (data.category) {
                categories.add(data.category);
            }
        });
        return Array.from(categories);
    }
    catch (error) {
        console.error('Error getting knowledge categories:', error);
        return [];
    }
}
//# sourceMappingURL=knowledge.js.map
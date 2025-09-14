"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const firestore_1 = require("firebase-admin/firestore");
const app_1 = require("firebase-admin/app");
const express_validator_1 = require("express-validator");
// Initialize Firebase Admin if not already initialized
if ((0, app_1.getApps)().length === 0) {
    (0, app_1.initializeApp)();
}
const router = (0, express_1.Router)();
const db = (0, firestore_1.getFirestore)();
// Search knowledge base
router.get('/search', [
    (0, express_validator_1.query)('q').isString().isLength({ min: 1, max: 100 }).withMessage('Search query is required and must be less than 100 characters'),
    (0, express_validator_1.query)('category').optional().isIn(['academic', 'administrative', 'technical', 'general']).withMessage('Invalid category filter'),
    (0, express_validator_1.query)('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    (0, express_validator_1.query)('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
], async (req, res) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                error: 'VALIDATION_ERROR',
                message: 'Invalid request parameters',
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
        const searchQuery = req.query.q;
        const category = req.query.category;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const offset = (page - 1) * limit;
        // Sanitize search query to prevent injection
        const sanitizedQuery = searchQuery.replace(/[<>]/g, '').trim();
        // Build Firestore query
        let docsQuery = db.collection('knowledgeDocs');
        if (category) {
            docsQuery = docsQuery.where('category', '==', category);
        }
        // Get all documents and filter by search query (Firestore doesn't support full-text search)
        const docsSnapshot = await docsQuery.get();
        // Filter documents by search query
        const filteredDocs = docsSnapshot.docs
            .map((doc) => (Object.assign({ id: doc.id }, doc.data())))
            .filter((doc) => doc.title.toLowerCase().includes(sanitizedQuery.toLowerCase()) ||
            doc.content.toLowerCase().includes(sanitizedQuery.toLowerCase()) ||
            (doc.tags && doc.tags.some((tag) => tag.toLowerCase().includes(sanitizedQuery.toLowerCase()))))
            .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        // Apply pagination
        const total = filteredDocs.length;
        const paginatedDocs = filteredDocs.slice(offset, offset + limit);
        const response = {
            success: true,
            data: paginatedDocs,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
        res.json(response);
    }
    catch (error) {
        console.error('Knowledge search error:', error);
        res.status(500).json({
            success: false,
            error: 'INTERNAL_ERROR',
            message: 'Failed to search knowledge base',
        });
    }
    return;
});
// Get knowledge base categories
router.get('/categories', async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                error: 'UNAUTHORIZED',
                message: 'Authentication required',
            });
        }
        const categories = [
            { id: 'academic', name: 'Academic', description: 'Academic policies, procedures, and resources' },
            { id: 'administrative', name: 'Administrative', description: 'Administrative processes and forms' },
            { id: 'technical', name: 'Technical', description: 'Technical support and IT resources' },
            { id: 'general', name: 'General', description: 'General information and frequently asked questions' },
        ];
        const response = {
            success: true,
            data: categories,
        };
        res.json(response);
    }
    catch (error) {
        console.error('Get categories error:', error);
        res.status(500).json({
            success: false,
            error: 'INTERNAL_ERROR',
            message: 'Failed to fetch categories',
        });
    }
    return;
});
// Get recent knowledge base articles
router.get('/recent', [
    (0, express_validator_1.query)('limit').optional().isInt({ min: 1, max: 20 }).withMessage('Limit must be between 1 and 20'),
], async (req, res) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                error: 'VALIDATION_ERROR',
                message: 'Invalid request parameters',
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
        const limit = parseInt(req.query.limit) || 5;
        const docsSnapshot = await db.collection('knowledgeDocs')
            .orderBy('createdAt', 'desc')
            .limit(limit)
            .get();
        const docs = docsSnapshot.docs.map(doc => (Object.assign({ id: doc.id }, doc.data())));
        const response = {
            success: true,
            data: docs,
        };
        res.json(response);
    }
    catch (error) {
        console.error('Get recent articles error:', error);
        res.status(500).json({
            success: false,
            error: 'INTERNAL_ERROR',
            message: 'Failed to fetch recent articles',
        });
    }
    return;
});
// Get knowledge base article by ID
router.get('/:id', async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                error: 'UNAUTHORIZED',
                message: 'Authentication required',
            });
        }
        const { id } = req.params;
        const docSnapshot = await db.collection('knowledgeDocs').doc(id).get();
        if (!docSnapshot.exists) {
            return res.status(404).json({
                success: false,
                error: 'NOT_FOUND',
                message: 'Article not found',
            });
        }
        const doc = Object.assign({ id: docSnapshot.id }, docSnapshot.data());
        const response = {
            success: true,
            data: doc,
        };
        res.json(response);
    }
    catch (error) {
        console.error('Get article error:', error);
        res.status(500).json({
            success: false,
            error: 'INTERNAL_ERROR',
            message: 'Failed to fetch article',
        });
    }
    return;
});
exports.default = router;
//# sourceMappingURL=knowledge.js.map
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const firestore_1 = require("firebase-admin/firestore");
const app_1 = require("firebase-admin/app");
const express_validator_1 = require("express-validator");
const auth_1 = require("../middleware/auth");
// Initialize Firebase Admin if not already initialized
if ((0, app_1.getApps)().length === 0) {
    (0, app_1.initializeApp)();
}
const router = (0, express_1.Router)();
const db = (0, firestore_1.getFirestore)();
// Get student tasks
router.get('/:id/tasks', [
    (0, express_validator_1.param)('id').isString().notEmpty().withMessage('Student ID is required'),
    (0, express_validator_1.query)('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    (0, express_validator_1.query)('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
], (0, auth_1.requireOwnerOrRole)(['advisor', 'admin']), async (req, res) => {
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
        const { id } = req.params;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const offset = (page - 1) * limit;
        // Get tasks for the student
        const tasksQuery = db.collection('tasks')
            .where('studentId', '==', id)
            .orderBy('dueDate', 'asc')
            .offset(offset)
            .limit(limit);
        const tasksSnapshot = await tasksQuery.get();
        const totalSnapshot = await db.collection('tasks')
            .where('studentId', '==', id)
            .get();
        const tasks = tasksSnapshot.docs.map(doc => (Object.assign({ id: doc.id }, doc.data())));
        const response = {
            success: true,
            data: tasks,
            pagination: {
                page,
                limit,
                total: totalSnapshot.size,
                totalPages: Math.ceil(totalSnapshot.size / limit),
            },
        };
        res.json(response);
    }
    catch (error) {
        console.error('Get tasks error:', error);
        res.status(500).json({
            success: false,
            error: 'INTERNAL_ERROR',
            message: 'Failed to fetch tasks',
        });
    }
    return;
});
// Get student schedule
router.get('/:id/schedule', [
    (0, express_validator_1.param)('id').isString().notEmpty().withMessage('Student ID is required'),
    (0, express_validator_1.query)('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    (0, express_validator_1.query)('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
], (0, auth_1.requireOwnerOrRole)(['advisor', 'admin']), async (req, res) => {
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
        const { id } = req.params;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const offset = (page - 1) * limit;
        // Get schedule for the student
        const scheduleQuery = db.collection('schedules')
            .where('studentId', '==', id)
            .orderBy('dayOfWeek', 'asc')
            .orderBy('startTime', 'asc')
            .offset(offset)
            .limit(limit);
        const scheduleSnapshot = await scheduleQuery.get();
        const totalSnapshot = await db.collection('schedules')
            .where('studentId', '==', id)
            .get();
        const schedule = scheduleSnapshot.docs.map(doc => (Object.assign({ id: doc.id }, doc.data())));
        const response = {
            success: true,
            data: schedule,
            pagination: {
                page,
                limit,
                total: totalSnapshot.size,
                totalPages: Math.ceil(totalSnapshot.size / limit),
            },
        };
        res.json(response);
    }
    catch (error) {
        console.error('Get schedule error:', error);
        res.status(500).json({
            success: false,
            error: 'INTERNAL_ERROR',
            message: 'Failed to fetch schedule',
        });
    }
    return;
});
// Get student fees
router.get('/:id/fees', [
    (0, express_validator_1.param)('id').isString().notEmpty().withMessage('Student ID is required'),
    (0, express_validator_1.query)('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    (0, express_validator_1.query)('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    (0, express_validator_1.query)('status').optional().isIn(['pending', 'paid', 'overdue', 'waived']).withMessage('Invalid status filter'),
], (0, auth_1.requireOwnerOrRole)(['advisor', 'admin']), async (req, res) => {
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
        const { id } = req.params;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const status = req.query.status;
        const offset = (page - 1) * limit;
        // Build query
        let feesQuery = db.collection('fees')
            .where('studentId', '==', id);
        if (status) {
            feesQuery = feesQuery.where('status', '==', status);
        }
        feesQuery = feesQuery
            .orderBy('dueDate', 'asc')
            .offset(offset)
            .limit(limit);
        const feesSnapshot = await feesQuery.get();
        // Get total count
        let totalQuery = db.collection('fees').where('studentId', '==', id);
        if (status) {
            totalQuery = totalQuery.where('status', '==', status);
        }
        const totalSnapshot = await totalQuery.get();
        const fees = feesSnapshot.docs.map(doc => (Object.assign({ id: doc.id }, doc.data())));
        const response = {
            success: true,
            data: fees,
            pagination: {
                page,
                limit,
                total: totalSnapshot.size,
                totalPages: Math.ceil(totalSnapshot.size / limit),
            },
        };
        res.json(response);
    }
    catch (error) {
        console.error('Get fees error:', error);
        res.status(500).json({
            success: false,
            error: 'INTERNAL_ERROR',
            message: 'Failed to fetch fees',
        });
    }
    return;
});
// Get student payments
router.get('/:id/payments', [
    (0, express_validator_1.param)('id').isString().notEmpty().withMessage('Student ID is required'),
    (0, express_validator_1.query)('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    (0, express_validator_1.query)('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
], (0, auth_1.requireOwnerOrRole)(['advisor', 'admin']), async (req, res) => {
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
        const { id } = req.params;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const offset = (page - 1) * limit;
        // Get payments for the student
        const paymentsQuery = db.collection('payments')
            .where('studentId', '==', id)
            .orderBy('paidAt', 'desc')
            .offset(offset)
            .limit(limit);
        const paymentsSnapshot = await paymentsQuery.get();
        const totalSnapshot = await db.collection('payments')
            .where('studentId', '==', id)
            .get();
        const payments = paymentsSnapshot.docs.map(doc => (Object.assign({ id: doc.id }, doc.data())));
        const response = {
            success: true,
            data: payments,
            pagination: {
                page,
                limit,
                total: totalSnapshot.size,
                totalPages: Math.ceil(totalSnapshot.size / limit),
            },
        };
        res.json(response);
    }
    catch (error) {
        console.error('Get payments error:', error);
        res.status(500).json({
            success: false,
            error: 'INTERNAL_ERROR',
            message: 'Failed to fetch payments',
        });
    }
    return;
});
exports.default = router;
//# sourceMappingURL=students.js.map
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("firebase-admin/auth");
const firestore_1 = require("firebase-admin/firestore");
const app_1 = require("firebase-admin/app");
const express_validator_1 = require("express-validator");
const auth_2 = require("../middleware/auth");
// Initialize Firebase Admin if not already initialized
if ((0, app_1.getApps)().length === 0) {
    (0, app_1.initializeApp)();
}
const router = (0, express_1.Router)();
const db = (0, firestore_1.getFirestore)();
// Session management endpoint
router.post('/session', [
    (0, express_validator_1.body)('idToken').isString().notEmpty().withMessage('ID token is required'),
], async (req, res) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                error: 'VALIDATION_ERROR',
                message: 'Invalid request data',
                data: errors.array(),
            });
        }
        const { idToken } = req.body;
        // Verify the ID token
        const decodedToken = await (0, auth_1.getAuth)().verifyIdToken(idToken);
        // Check if user exists in Firestore (optional - don't fail if not found)
        const userDoc = await db.collection('students').doc(decodedToken.uid).get();
        const userData = userDoc.exists ? userDoc.data() : null;
        // Create session cookie
        const expiresIn = 60 * 60 * 24 * 5 * 1000; // 5 days
        const sessionCookie = await (0, auth_1.getAuth)().createSessionCookie(idToken, { expiresIn });
        // Set secure HTTP-only cookie
        res.cookie('session', sessionCookie, {
            maxAge: expiresIn,
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
        });
        const response = {
            success: true,
            data: {
                user: {
                    uid: decodedToken.uid,
                    email: decodedToken.email,
                    emailVerified: decodedToken.email_verified,
                    role: decodedToken.role || 'student',
                },
                profile: userData,
            },
        };
        res.json(response);
    }
    catch (error) {
        console.error('Session creation error:', error);
        res.status(401).json({
            success: false,
            error: 'INVALID_TOKEN',
            message: 'Invalid or expired ID token',
        });
    }
    return;
});
// Logout endpoint
router.post('/logout', (req, res) => {
    // Clear session cookie
    res.clearCookie('session');
    const response = {
        success: true,
        message: 'Logged out successfully',
    };
    res.json(response);
});
// Create user profile endpoint
router.post('/profile', [
    (0, express_validator_1.body)('uid').isString().notEmpty().withMessage('User ID is required'),
    (0, express_validator_1.body)('email').isEmail().withMessage('Valid email is required'),
    (0, express_validator_1.body)('firstName').isString().isLength({ min: 1, max: 50 }).withMessage('First name is required'),
    (0, express_validator_1.body)('lastName').isString().isLength({ min: 1, max: 50 }).withMessage('Last name is required'),
    (0, express_validator_1.body)('locale').isString().isLength({ min: 2, max: 5 }).withMessage('Valid locale is required'),
], async (req, res) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                error: 'VALIDATION_ERROR',
                message: 'Invalid request data',
                data: errors.array(),
            });
        }
        const { uid, email, firstName, lastName, locale } = req.body;
        // Check if user already exists
        const existingUser = await db.collection('students').doc(uid).get();
        if (existingUser.exists) {
            return res.status(409).json({
                success: false,
                error: 'USER_EXISTS',
                message: 'User profile already exists',
            });
        }
        // Create user profile
        const userData = {
            uid,
            email,
            firstName,
            lastName,
            locale,
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        await db.collection('students').doc(uid).set(userData);
        const response = {
            success: true,
            data: userData,
            message: 'User profile created successfully',
        };
        res.status(201).json(response);
    }
    catch (error) {
        console.error('Profile creation error:', error);
        res.status(500).json({
            success: false,
            error: 'INTERNAL_ERROR',
            message: 'Failed to create user profile',
        });
    }
    return;
});
// Get current user profile
router.get('/profile', auth_2.authMiddleware, async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                error: 'UNAUTHORIZED',
                message: 'Authentication required',
            });
            return;
        }
        const userDoc = await db.collection('students').doc(req.user.uid).get();
        if (!userDoc.exists) {
            return res.status(404).json({
                success: false,
                error: 'USER_NOT_FOUND',
                message: 'User profile not found',
            });
        }
        const response = {
            success: true,
            data: userDoc.data(),
        };
        res.json(response);
    }
    catch (error) {
        console.error('Profile fetch error:', error);
        res.status(500).json({
            success: false,
            error: 'INTERNAL_ERROR',
            message: 'Failed to fetch user profile',
        });
    }
    return;
});
exports.default = router;
//# sourceMappingURL=auth.js.map
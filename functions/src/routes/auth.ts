import { Router, Request, Response } from 'express';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { initializeApp, getApps } from 'firebase-admin/app';
import { body, validationResult } from 'express-validator';
import { AuthenticatedRequest, ApiResponse } from '../types';
import { authMiddleware } from '../middleware/auth';

// Initialize Firebase Admin if not already initialized
if (getApps().length === 0) {
  initializeApp();
}

const router = Router();
const db = getFirestore();

// Session management endpoint
router.post('/session', [
  body('idToken').isString().notEmpty().withMessage('ID token is required'),
], async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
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
    const decodedToken = await getAuth().verifyIdToken(idToken);
    
    // Check if user exists in Firestore (optional - don't fail if not found)
    const userDoc = await db.collection('students').doc(decodedToken.uid).get();
    const userData = userDoc.exists ? userDoc.data() : null;
    
    // Create session cookie
    const expiresIn = 60 * 60 * 24 * 5 * 1000; // 5 days
    const sessionCookie = await getAuth().createSessionCookie(idToken, { expiresIn });

    // Set secure HTTP-only cookie
    res.cookie('session', sessionCookie, {
      maxAge: expiresIn,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
    });

    const response: ApiResponse = {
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
  } catch (error) {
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
router.post('/logout', (req: Request, res: Response) => {
  // Clear session cookie
  res.clearCookie('session');
  
  const response: ApiResponse = {
    success: true,
    message: 'Logged out successfully',
  };

  res.json(response);
});

// Create user profile endpoint
router.post('/profile', [
  body('uid').isString().notEmpty().withMessage('User ID is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('firstName').isString().isLength({ min: 1, max: 50 }).withMessage('First name is required'),
  body('lastName').isString().isLength({ min: 1, max: 50 }).withMessage('Last name is required'),
  body('locale').isString().isLength({ min: 2, max: 5 }).withMessage('Valid locale is required'),
], async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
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

    const response: ApiResponse = {
      success: true,
      data: userData,
      message: 'User profile created successfully',
    };

    res.status(201).json(response);
  } catch (error) {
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
router.get('/profile', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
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

    const response: ApiResponse = {
      success: true,
      data: userDoc.data(),
    };

    res.json(response);
  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'INTERNAL_ERROR',
      message: 'Failed to fetch user profile',
    });
  }
  return;
});

export default router;

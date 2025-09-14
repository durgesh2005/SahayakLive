import { NextRequest, NextResponse } from 'next/server';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { adminApp } from '@/lib/firebase-admin';

const db = getFirestore(adminApp);

export async function POST(request: NextRequest) {
  try {
    const { idToken } = await request.json();

    if (!idToken) {
      return NextResponse.json(
        { success: false, error: 'INVALID_TOKEN', message: 'ID token is required' },
        { status: 400 }
      );
    }

    // Verify the ID token
    const decodedToken = await getAuth(adminApp).verifyIdToken(idToken);
    
    // Check if user exists in Firestore
    const userDoc = await db.collection('students').doc(decodedToken.uid).get();
    
    if (!userDoc.exists) {
      return NextResponse.json(
        { success: false, error: 'USER_NOT_FOUND', message: 'User profile not found' },
        { status: 404 }
      );
    }

    const userData = userDoc.data();
    
    // Create session cookie
    const expiresIn = 60 * 60 * 24 * 5 * 1000; // 5 days
    const sessionCookie = await getAuth(adminApp).createSessionCookie(idToken, { expiresIn });

    // Create response with session cookie
    const response = NextResponse.json({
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
    });

    // Set secure HTTP-only cookie
    response.cookies.set('session', sessionCookie, {
      maxAge: expiresIn,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
    });

    return response;
  } catch (error) {
    console.error('Session creation error:', error);
    return NextResponse.json(
      { success: false, error: 'INVALID_TOKEN', message: 'Invalid or expired ID token' },
      { status: 401 }
    );
  }
}

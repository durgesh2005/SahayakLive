import { NextRequest, NextResponse } from 'next/server';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { adminApp } from '@/lib/firebase-admin';

const db = getFirestore(adminApp);

export async function POST(request: NextRequest) {
  try {
    const { uid, email, firstName, lastName, locale } = await request.json();

    if (!uid || !email || !firstName || !lastName || !locale) {
      return NextResponse.json(
        { success: false, error: 'VALIDATION_ERROR', message: 'All fields are required' },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await db.collection('students').doc(uid).get();
    if (existingUser.exists) {
      return NextResponse.json(
        { success: false, error: 'USER_EXISTS', message: 'User profile already exists' },
        { status: 409 }
      );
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

    return NextResponse.json({
      success: true,
      data: userData,
      message: 'User profile created successfully',
    }, { status: 201 });
  } catch (error) {
    console.error('Profile creation error:', error);
    return NextResponse.json(
      { success: false, error: 'INTERNAL_ERROR', message: 'Failed to create user profile' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const sessionCookie = request.cookies.get('session')?.value;

    if (!sessionCookie) {
      return NextResponse.json(
        { success: false, error: 'UNAUTHORIZED', message: 'No session found' },
        { status: 401 }
      );
    }

    // Verify session cookie
    const decodedToken = await getAuth(adminApp).verifySessionCookie(sessionCookie);
    
    // Get user profile
    const userDoc = await db.collection('students').doc(decodedToken.uid).get();
    
    if (!userDoc.exists) {
      return NextResponse.json(
        { success: false, error: 'USER_NOT_FOUND', message: 'User profile not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: userDoc.data(),
    });
  } catch (error) {
    console.error('Profile fetch error:', error);
    return NextResponse.json(
      { success: false, error: 'INTERNAL_ERROR', message: 'Failed to fetch user profile' },
      { status: 500 }
    );
  }
}

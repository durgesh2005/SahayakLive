import { cookies } from 'next/headers';
import { adminAuth } from '@/lib/firebase/admin';
import { DecodedIdToken } from 'firebase-admin/auth';

export interface ServerUser {
  uid: string;
  email: string | undefined;
  emailVerified: boolean;
  customClaims: Record<string, any>;
}

/**
 * Server-side function to get current authenticated user from session cookie
 * @returns Promise<ServerUser | null>
 */
export async function getCurrentUser(): Promise<ServerUser | null> {
  try {
    const cookieStore = cookies();
    const sessionCookie = cookieStore.get('session')?.value;
    
    if (!sessionCookie) {
      return null;
    }

    // Verify session cookie
    const decodedClaims: DecodedIdToken = await adminAuth().verifySessionCookie(sessionCookie, true);
    
    return {
      uid: decodedClaims.uid,
      email: decodedClaims.email,
      emailVerified: decodedClaims.email_verified || false,
      customClaims: decodedClaims
    };
  } catch (error) {
    console.error('Failed to get current user:', error);
    return null;
  }
}

/**
 * Verify session cookie and return decoded token
 * @returns Promise<DecodedIdToken | null>
 */
export async function verifySession(): Promise<DecodedIdToken | null> {
  try {
    const cookieStore = cookies();
    const sessionCookie = cookieStore.get('session')?.value;
    
    if (!sessionCookie) {
      return null;
    }

    return await adminAuth().verifySessionCookie(sessionCookie, true);
  } catch (error) {
    console.error('Failed to verify session:', error);
    return null;
  }
}

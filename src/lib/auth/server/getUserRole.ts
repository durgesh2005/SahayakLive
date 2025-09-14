import { adminAuth, adminDb } from '@/lib/firebase/admin';
import { getCurrentUser } from './getCurrentUser';

export type UserRole = 'student' | 'advisor' | 'admin';

export interface UserRoleInfo {
  role: UserRole;
  source: 'claims' | 'firestore' | 'default';
}

/**
 * Get user role with fallback chain:
 * 1. Firebase Auth custom claims (preferred for authorization)
 * 2. Firestore users/{uid}.role (fallback for UI gating)  
 * 3. Default to 'student'
 */
export async function getUserRole(uid?: string): Promise<UserRoleInfo> {
  try {
    let userId = uid;
    
    // If no UID provided, get from current session
    if (!userId) {
      const currentUser = await getCurrentUser();
      if (!currentUser) {
        return { role: 'student', source: 'default' };
      }
      userId = currentUser.uid;
    }

    // 1. Check Firebase Auth custom claims first (authoritative)
    try {
      const userRecord = await adminAuth().getUser(userId);
      const customClaims = userRecord.customClaims;
      
      if (customClaims?.role && isValidRole(customClaims.role)) {
        return { 
          role: customClaims.role as UserRole, 
          source: 'claims' 
        };
      }
    } catch (error) {
      console.warn('Failed to get user custom claims:', error);
    }

    // 2. Fallback to Firestore users collection
    try {
      const userDoc = await adminDb().collection('users').doc(userId).get();
      
      if (userDoc.exists) {
        const userData = userDoc.data();
        if (userData?.role && isValidRole(userData.role)) {
          return { 
            role: userData.role as UserRole, 
            source: 'firestore' 
          };
        }
      }
    } catch (error) {
      console.warn('Failed to get user role from Firestore:', error);
    }

    // 3. Default fallback
    return { role: 'student', source: 'default' };
  } catch (error) {
    console.error('Error getting user role:', error);
    return { role: 'student', source: 'default' };
  }
}

/**
 * Check if user has admin role
 */
export async function isAdmin(uid?: string): Promise<boolean> {
  const { role } = await getUserRole(uid);
  return role === 'admin';
}

/**
 * Check if user has advisor or admin role
 */
export async function isAdvisorOrAdmin(uid?: string): Promise<boolean> {
  const { role } = await getUserRole(uid);
  return role === 'advisor' || role === 'admin';
}

/**
 * Set user role in both custom claims and Firestore for consistency
 */
export async function setUserRole(uid: string, role: UserRole): Promise<void> {
  try {
    // Set custom claims (authoritative)
    await adminAuth().setCustomUserClaims(uid, { role });
    
    // Also update Firestore for UI fallback
    await adminDb().collection('users').doc(uid).set(
      { role, updatedAt: new Date() },
      { merge: true }
    );
    
    console.log(`✅ User role updated: ${uid} -> ${role}`);
  } catch (error) {
    console.error('Failed to set user role:', error);
    throw error;
  }
}

function isValidRole(role: any): role is UserRole {
  return typeof role === 'string' && ['student', 'advisor', 'admin'].includes(role);
}

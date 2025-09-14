'use client';

import { useState, useEffect } from 'react';
import { onSnapshot, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';

export type UserRole = 'student' | 'advisor' | 'admin';

export interface UseUserRoleReturn {
  role: UserRole;
  loading: boolean;
  error: string | null;
}

/**
 * Client-side hook to subscribe to user role for UI gating
 * Uses Firestore subscription for real-time updates
 * Note: For authorization checks, always verify on server-side
 */
export function useUserRole(): UseUserRoleReturn {
  const { user } = useAuth();
  const [role, setRole] = useState<UserRole>('student');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user?.uid) {
      setRole('student');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    // Subscribe to user document for role changes
    const unsubscribe = onSnapshot(
      doc(db, 'users', user.uid),
      (userDoc) => {
        try {
          if (userDoc.exists()) {
            const userData = userDoc.data();
            const userRole = userData?.role;
            
            if (userRole && isValidRole(userRole)) {
              setRole(userRole);
            } else {
              setRole('student'); // Default fallback
            }
          } else {
            setRole('student'); // Default for non-existent user doc
          }
        } catch (err) {
          console.error('Error processing user role:', err);
          setError('Failed to load user role');
          setRole('student');
        } finally {
          setLoading(false);
        }
      },
      (err) => {
        console.error('Error subscribing to user role:', err);
        setError('Failed to subscribe to user role');
        setRole('student');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user?.uid]);

  return { role, loading, error };
}

/**
 * Hook to check if current user is admin (for UI gating only)
 */
export function useIsAdmin(): boolean {
  const { role } = useUserRole();
  return role === 'admin';
}

/**
 * Hook to check if current user is advisor or admin (for UI gating only)
 */
export function useIsAdvisorOrAdmin(): boolean {
  const { role } = useUserRole();
  return role === 'advisor' || role === 'admin';
}

function isValidRole(role: any): role is UserRole {
  return typeof role === 'string' && ['student', 'advisor', 'admin'].includes(role);
}

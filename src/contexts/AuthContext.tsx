'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { AuthUser, convertFirebaseUser } from '@/lib/auth';
import { apiClient } from '@/lib/api';

interface AuthContextType {
  user: AuthUser | null;
  profile: any | null;
  loading: boolean;
  signUp: (data: any) => Promise<void>;
  signIn: (data: any) => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: User | null) => {
      try {
        if (firebaseUser) {
          const authUser = convertFirebaseUser(firebaseUser);
          setUser(authUser);

          // Create session with server
          try {
            const idToken = await firebaseUser.getIdToken();
            await apiClient.createSession(idToken);
            
            // Fetch user profile
            await refreshProfile();
          } catch (error) {
            console.error('Failed to create session or fetch profile:', error);
          }
        } else {
          setUser(null);
          setProfile(null);
        }
      } catch (error) {
        console.error('Auth state change error:', error);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const refreshProfile = async () => {
    try {
      const response = await apiClient.getCurrentUserProfile();
      if (response.success) {
        setProfile(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch profile:', error);
    }
  };

  const signUp = async (data: any) => {
    try {
      setLoading(true);
      
      // Import auth functions dynamically to avoid SSR issues
      const { signUp: signUpUser, createUserProfile } = await import('@/lib/auth');
      
      const userCredential = await signUpUser(data);
      
      // Create user profile
      await createUserProfile({
        uid: userCredential.user.uid,
        email: userCredential.user.email!,
        firstName: data.firstName,
        lastName: data.lastName,
        locale: data.locale,
      });
      
      // Profile will be fetched automatically by auth state change
    } catch (error) {
      console.error('Sign up error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (data: any) => {
    try {
      setLoading(true);
      
      const { signIn: signInUser } = await import('@/lib/auth');
      await signInUser(data);
      
      // Auth state change will handle session creation and profile fetching
    } catch (error) {
      console.error('Sign in error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      setLoading(true);
      
      const { logout } = await import('@/lib/auth');
      await logout();
      
      setUser(null);
      setProfile(null);
    } catch (error) {
      console.error('Sign out error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (email: string) => {
    try {
      const { resetPassword: resetPasswordUser } = await import('@/lib/auth');
      await resetPasswordUser(email);
    } catch (error) {
      console.error('Password reset error:', error);
      throw error;
    }
  };

  const value: AuthContextType = {
    user,
    profile,
    loading,
    signUp,
    signIn,
    signOut,
    resetPassword,
    refreshProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

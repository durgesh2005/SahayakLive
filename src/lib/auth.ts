import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  sendEmailVerification,
  sendPasswordResetEmail,
  sendSignInLinkToEmail,
  isSignInWithEmailLink,
  signInWithEmailLink,
  User,
  UserCredential
} from 'firebase/auth';
import { auth } from './firebase';

export interface AuthUser {
  uid: string;
  email: string | null;
  emailVerified: boolean;
  displayName: string | null;
}

export interface SignUpData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  locale: string;
}

export interface SignInData {
  email: string;
  password: string;
}

// Sign up with email and password
export const signUp = async (data: SignUpData): Promise<UserCredential> => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
    
    // Send email verification
    await sendEmailVerification(userCredential.user);
    
    return userCredential;
  } catch (error) {
    console.error('Sign up error:', error);
    throw error;
  }
};

// Sign in with email and password
export const signIn = async (data: SignInData): Promise<UserCredential> => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, data.email, data.password);
    return userCredential;
  } catch (error) {
    console.error('Sign in error:', error);
    throw error;
  }
};

// Sign out
export const signOutUser = async (): Promise<void> => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error('Sign out error:', error);
    throw error;
  }
};

// Send password reset email
export const resetPassword = async (email: string): Promise<void> => {
  try {
    await sendPasswordResetEmail(auth, email);
  } catch (error) {
    console.error('Password reset error:', error);
    throw error;
  }
};

// Send sign-in link via email
export const sendSignInLink = async (email: string): Promise<void> => {
  try {
    const actionCodeSettings = {
      url: `${window.location.origin}/auth/sign-in`,
      handleCodeInApp: true,
    };
    
    await sendSignInLinkToEmail(auth, email, actionCodeSettings);
    
    // Save email for later use
    window.localStorage.setItem('emailForSignIn', email);
  } catch (error) {
    console.error('Send sign-in link error:', error);
    throw error;
  }
};

// Complete sign-in with email link
export const completeSignInWithEmailLink = async (): Promise<UserCredential | null> => {
  try {
    if (isSignInWithEmailLink(auth, window.location.href)) {
      let email = window.localStorage.getItem('emailForSignIn');
      
      if (!email) {
        // User opened the link on a different device
        email = window.prompt('Please provide your email for confirmation');
      }
      
      if (email) {
        const userCredential = await signInWithEmailLink(auth, email, window.location.href);
        window.localStorage.removeItem('emailForSignIn');
        return userCredential;
      }
    }
    
    return null;
  } catch (error) {
    console.error('Complete sign-in with email link error:', error);
    throw error;
  }
};

// Create session with server
export const createSession = async (idToken: string): Promise<any> => {
  try {
    const response = await fetch('https://us-central1-personal-assistant-670ab.cloudfunctions.net/api/auth/session', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ idToken }),
    });

    if (!response.ok) {
      throw new Error('Failed to create session');
    }

    return await response.json();
  } catch (error) {
    console.error('Create session error:', error);
    throw error;
  }
};

// Create user profile
export const createUserProfile = async (userData: {
  uid: string;
  email: string;
  firstName: string;
  lastName: string;
  locale: string;
}): Promise<any> => {
  try {
    const response = await fetch('https://us-central1-personal-assistant-670ab.cloudfunctions.net/api/auth/profile', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });

    if (!response.ok) {
      throw new Error('Failed to create user profile');
    }

    return await response.json();
  } catch (error) {
    console.error('Create user profile error:', error);
    throw error;
  }
};

// Get current user profile
export const getCurrentUserProfile = async (): Promise<any> => {
  try {
    const response = await fetch('https://us-central1-personal-assistant-670ab.cloudfunctions.net/api/auth/profile', {
      method: 'GET',
    });

    if (!response.ok) {
      throw new Error('Failed to get user profile');
    }

    return await response.json();
  } catch (error) {
    console.error('Get user profile error:', error);
    throw error;
  }
};

// Logout and clear session
export const logout = async (): Promise<void> => {
  try {
    // Clear server session
    await fetch('https://us-central1-personal-assistant-670ab.cloudfunctions.net/api/auth/logout', {
      method: 'POST',
    });
    
    // Sign out from Firebase
    await signOutUser();
  } catch (error) {
    console.error('Logout error:', error);
    throw error;
  }
};

// Convert Firebase User to AuthUser
export const convertFirebaseUser = (user: User): AuthUser => {
  return {
    uid: user.uid,
    email: user.email,
    emailVerified: user.emailVerified,
    displayName: user.displayName,
  };
};

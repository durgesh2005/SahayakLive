import { initializeApp, getApps, cert, App as AdminApp } from 'firebase-admin/app';
import { getAuth, Auth as AdminAuth } from 'firebase-admin/auth';
import { getFirestore, Firestore as AdminFirestore } from 'firebase-admin/firestore';

// Validate required environment variables for admin
const validateAdminEnv = (): void => {
  const required = ['FIREBASE_PROJECT_ID', 'FIREBASE_CLIENT_EMAIL', 'FIREBASE_PRIVATE_KEY'];
  const missing = required.filter(key => !process.env[key]);
  
  if (missing.length > 0) {
    throw new Error(
      `Missing required Firebase Admin environment variables: ${missing.join(', ')}\n` +
      'Please set these in your .env.local file:\n' +
      'FIREBASE_PROJECT_ID=your-project-id\n' +
      'FIREBASE_CLIENT_EMAIL=your-service-account-email\n' +
      'FIREBASE_PRIVATE_KEY=your-private-key'
    );
  }
};

class FirebaseAdmin {
  private static instance: FirebaseAdmin;
  private app: AdminApp;
  private authInstance: AdminAuth;
  private firestoreInstance: AdminFirestore;

  private constructor() {
    // Validate environment in server context only
    if (typeof window === 'undefined') {
      validateAdminEnv();
    }

    // Use existing config as fallback for development 
    const projectId = process.env.FIREBASE_PROJECT_ID || "personal-assistant-670ab";
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

    // Initialize Firebase Admin app (singleton pattern)
    if (getApps().length === 0) {
      this.app = initializeApp({
        projectId,
        credential: cert({
          projectId,
          clientEmail,
          privateKey,
        }),
      });
    } else {
      this.app = getApps()[0];
    }
    
    // Initialize services
    this.authInstance = getAuth(this.app);
    this.firestoreInstance = getFirestore(this.app);

    console.log('✅ Firebase Admin initialized');
  }

  public static getInstance(): FirebaseAdmin {
    if (!FirebaseAdmin.instance) {
      FirebaseAdmin.instance = new FirebaseAdmin();
    }
    return FirebaseAdmin.instance;
  }

  public get auth(): AdminAuth {
    return this.authInstance;
  }

  public get firestore(): AdminFirestore {
    return this.firestoreInstance;
  }

  public get app(): AdminApp {
    return this.app;
  }
}

// Ensure this only runs in server context
const getFirebaseAdmin = (): FirebaseAdmin => {
  if (typeof window !== 'undefined') {
    throw new Error('Firebase Admin SDK cannot be used in client-side code');
  }
  return FirebaseAdmin.getInstance();
};

// Server-only exports
export const adminAuth = () => getFirebaseAdmin().auth;
export const adminDb = () => getFirebaseAdmin().firestore;
export const adminApp = () => getFirebaseAdmin().app;

export default getFirebaseAdmin;

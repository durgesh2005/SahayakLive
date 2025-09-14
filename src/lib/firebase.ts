import { initializeApp, getApps } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check';

const firebaseConfig = {
  apiKey: "AIzaSyDO987XtsfUFka71rnq7oJL4Gq-qexjWwI",
  authDomain: "personal-assistant-670ab.firebaseapp.com",
  projectId: "personal-assistant-670ab",
  storageBucket: "personal-assistant-670ab.appspot.com",
  messagingSenderId: "689395851934",
  appId: "1:689395851934:web:3e94665c8c9aab2283518f",
  measurementId: "G-RY60TL4GGD"
};

// Initialize Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

// Initialize Firebase Auth
export const auth = getAuth(app);

// Initialize Firestore
export const db = getFirestore(app);

// Initialize App Check (only in production with valid site key)
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'production' && process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY) {
  try {
    initializeAppCheck(app, {
      provider: new ReCaptchaEnterpriseProvider(process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY),
      isTokenAutoRefreshEnabled: true,
    });
  } catch (error) {
    // App Check already initialized or not configured
    console.log('App Check initialization skipped:', error);
  }
}

// Connect to emulators in development (only if emulators are running)
if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined') {
  // Check if we should use emulators (set USE_EMULATORS=true in .env.local)
  const useEmulators = process.env.NEXT_PUBLIC_USE_EMULATORS === 'true';
  
  if (useEmulators) {
    try {
      connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true });
      connectFirestoreEmulator(db, 'localhost', 8080);
      console.log('Connected to Firebase emulators');
    } catch (error) {
      // Emulators already connected or not available
      console.log('Firebase emulators connection skipped:', error.message);
    }
  } else {
    console.log('Using production Firebase services');
  }
} else {
  console.log('Using production Firebase services');
}

export default app;

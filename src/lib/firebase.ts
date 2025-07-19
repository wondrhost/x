
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updatePassword } from 'firebase/auth';
import { getFirestore, enableIndexedDbPersistence } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

// Enable offline persistence
try {
  enableIndexedDbPersistence(db);
} catch (err: any) {
  if (err.code === 'failed-precondition') {
    // This could happen if multiple tabs are open.
    console.warn('Firestore persistence failed to initialize. This is normal if you have multiple tabs open.');
  } else if (err.code === 'unimplemented') {
    // The current browser does not support all of the
    // features required to enable persistence.
    console.warn('Firestore persistence is not supported in this browser.');
  }
}


// Authentication functions
const signUpWithEmail = (email, password) => {
  return createUserWithEmailAndPassword(auth, email, password);
};

const signInWithEmail = (email, password) => {
  return signInWithEmailAndPassword(auth, email, password);
};

const signOutUser = () => {
  return signOut(auth);
};

// Note: firebase/auth updatePassword requires the user to be recently signed in.
// You might need to implement re-authentication logic for this to work securely.

export { app, auth, db, signUpWithEmail, signInWithEmail, signOutUser };

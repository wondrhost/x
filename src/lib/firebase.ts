
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { getFirestore, enableIndexedDbPersistence, collection, addDoc, serverTimestamp, query, where, onSnapshot, doc, deleteDoc, getDocs, writeBatch, orderBy, limit } from 'firebase/firestore';
import { getStorage, ref, uploadString, getDownloadURL, deleteObject } from "firebase/storage";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Initialize Firebase
let app: FirebaseApp;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}

const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

// Enable offline persistence
try {
  enableIndexedDbPersistence(db);
} catch (err: any) {
  if (err.code === 'failed-precondition') {
    console.warn('Firestore persistence failed to initialize. This is normal if you have multiple tabs open.');
  } else if (err.code === 'unimplemented') {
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


// Firestore & Storage functions for Creations
const creationsCollection = collection(db, 'creations');

const addCreation = async (creationData) => {
  return await addDoc(creationsCollection, {
    ...creationData,
    timestamp: serverTimestamp(),
  });
};

const getCreations = (userId, callback) => {
    const q = query(creationsCollection, where("userId", "==", userId), orderBy("timestamp", "desc"));
    return onSnapshot(q, (querySnapshot) => {
        const creations = [];
        querySnapshot.forEach((doc) => {
            creations.push({ id: doc.id, ...doc.data() });
        });
        callback(creations);
    });
};

const getPublicCreations = (callback) => {
    const q = query(creationsCollection, orderBy("timestamp", "desc"), limit(10));
    return onSnapshot(q, (querySnapshot) => {
        const creations = [];
        querySnapshot.forEach((doc) => {
            creations.push({ id: doc.id, ...doc.data() });
        });
        callback(creations);
    });
};

const deleteCreation = async (creationId, storagePath) => {
    // Delete from Firestore
    const creationDocRef = doc(db, 'creations', creationId);
    await deleteDoc(creationDocRef);

    // Delete from Storage
    const storageRef = ref(storage, storagePath);
    await deleteObject(storageRef);
};

const deleteAllUserCreations = async (userId) => {
    const q = query(creationsCollection, where("userId", "==", userId));
    const querySnapshot = await getDocs(q);

    const batch = writeBatch(db);
    const deletePromises = [];

    querySnapshot.forEach((doc) => {
        const creation = doc.data();
        if(creation.storagePath) {
            const storageRef = ref(storage, creation.storagePath);
            deletePromises.push(deleteObject(storageRef));
        }
        batch.delete(doc.ref);
    });

    await Promise.all(deletePromises);
    await batch.commit();
}


export { 
    app, 
    auth, 
    db, 
    storage,
    signUpWithEmail, 
    signInWithEmail, 
    signOutUser,
    addCreation,
    getCreations,
    getPublicCreations,
    deleteCreation,
    deleteAllUserCreations,
    ref,
    uploadString,
    getDownloadURL,
};

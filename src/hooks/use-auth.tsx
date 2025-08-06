
'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { 
  onAuthStateChanged, 
  User, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut as firebaseSignOut,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  sendPasswordResetEmail,
  deleteUser
} from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { Skeleton } from '@/components/ui/skeleton';
import { FirebaseError } from 'firebase/app';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  signUpWithEmail: (email:string, password:string) => Promise<any>;
  signInWithEmail: (email:string, password:string) => Promise<any>;
  updateUserProfile: (profile: { displayName?: string, photoURL?: string }) => Promise<void>;
  sendPasswordReset: () => Promise<void>;
  deleteUserAccount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Error signing in with Google: ", error);
      throw error;
    }
  };

  const signUpWithEmail = async (email:string, password:string) => {
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        return userCredential;
    } catch(error) {
        console.error("Error signing up with email: ", error);
        throw error;
    }
  }

  const signInWithEmail = async (email:string, password:string) => {
     try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        return userCredential;
    } catch(error) {
        console.error("Error signing in with email: ", error);
        throw error;
    }
  }

  const signOut = async () => {
    try {
      await firebaseSignOut(auth);
    } catch (error) {
      console.error("Error signing out: ", error);
    }
  };

  const updateUserProfile = async (profile: { displayName?: string, photoURL?: string }) => {
    if (!auth.currentUser) throw new Error("Not authenticated");
    try {
        await updateProfile(auth.currentUser, profile);
        // Manually update the user state because onAuthStateChanged might not trigger for profile updates
        setUser(auth.currentUser);
    } catch (error) {
        console.error("Error updating profile:", error);
        throw error;
    }
  };
  
  const sendPasswordReset = async () => {
    if (!auth.currentUser?.email) throw new Error("No email found for current user.");
    try {
      await sendPasswordResetEmail(auth, auth.currentUser.email);
    } catch (error) {
      console.error("Error sending password reset email:", error);
      throw error;
    }
  };

  const deleteUserAccount = async () => {
    if (!auth.currentUser) throw new Error("Not authenticated");
    try {
        await deleteUser(auth.currentUser);
        setUser(null);
    } catch (error) {
        console.error("Error deleting user account:", error);
        throw error as FirebaseError;
    }
  };

  
  const value = { 
      user, 
      loading, 
      signInWithGoogle, 
      signOut, 
      signUpWithEmail, 
      signInWithEmail,
      updateUserProfile,
      sendPasswordReset,
      deleteUserAccount,
  };

  return (
    <AuthContext.Provider value={value}>
      {loading ? (
        <div className="flex h-screen w-screen items-center justify-center">
            <div className="w-full max-w-md space-y-4 p-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-40 w-full" />
                <Skeleton className="h-10 w-full" />
            </div>
        </div>
      ) : children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

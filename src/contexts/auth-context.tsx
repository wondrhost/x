'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { onAuthStateChanged, User, updatePassword as firebaseUpdatePassword, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { auth, db, signUpWithEmail, signInWithEmail, signOutUser } from '@/lib/firebase';
import { useRouter } from 'next/navigation';

interface UserData {
  email: string;
}

interface AuthContextType {
  user: User | null;
  userData: UserData | null;
  loading: boolean;
  signUp: typeof signUpWithEmail;
  signIn: typeof signInWithEmail;
  signOut: () => Promise<void>;
  updatePassword: (currentPassword: string, newPassword: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        const userRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userRef);

        if (!userSnap.exists()) {
          // New user, create their document
          const newUserData: UserData = {
            email: user.email!,
          };
          await setDoc(userRef, newUserData);
          setUserData(newUserData);
        }
        
        // Set up a real-time listener for user data changes
        const unsubSnapshot = onSnapshot(userRef, (doc) => {
           if (doc.exists()) {
               setUserData(doc.data() as UserData);
           }
        });

        // Cleanup snapshot listener on unmount
        return () => unsubSnapshot();
      } else {
        setUserData(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleSignOut = async () => {
    await signOutUser();
    router.push('/');
  };
  
  const updatePassword = async (currentPassword: string, newPassword: string) => {
    const currentUser = auth.currentUser;
    if (!currentUser || !currentUser.email) throw new Error("User not authenticated.");
    
    // Re-authenticate user before changing password for security
    const credential = EmailAuthProvider.credential(currentUser.email, currentPassword);
    
    try {
        await reauthenticateWithCredential(currentUser, credential);
        // User re-authenticated, now we can update the password.
        await firebaseUpdatePassword(currentUser, newPassword);
    } catch(error: any) {
        // An error occurred.
        console.error("Password update error:", error);
        if (error.code === 'auth/wrong-password') {
            throw new Error('Incorrect current password.');
        }
        throw new Error('Failed to update password. Please try again.');
    }
  }

  const value = {
    user,
    userData,
    loading,
    signUp: signUpWithEmail,
    signIn: signInWithEmail,
    signOut: handleSignOut,
    updatePassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
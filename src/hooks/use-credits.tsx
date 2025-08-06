
'use client';

import { useState, useEffect, useCallback, createContext, useContext, ReactNode } from 'react';
import { useAuth } from './use-auth';

const INITIAL_FREE_CREDITS = 10;
const CREDITS_STORAGE_KEY_PREFIX = 'wondrAiUserCredits_';

interface CreditsContextType {
    credits: number;
    loading: boolean;
    addCredits: (amount: number) => void;
    deductCredits: (amount: number) => boolean;
}

const CreditsContext = createContext<CreditsContextType | undefined>(undefined);

export const CreditsProvider = ({ children }: { children: ReactNode }) => {
    const { user, loading: authLoading } = useAuth();
    const [credits, setCredits] = useState(0);
    const [loading, setLoading] = useState(true);
    const [storageKey, setStorageKey] = useState<string | null>(null);

    useEffect(() => {
        if (user) {
            setStorageKey(`${CREDITS_STORAGE_KEY_PREFIX}${user.uid}`);
        } else {
            setStorageKey(null);
        }
    }, [user]);

    const loadCreditsFromStorage = useCallback(() => {
        if (!storageKey) return;
        setLoading(true);
        try {
            const storedCredits = localStorage.getItem(storageKey);
            if (storedCredits === null) {
                // First time user for this account, give free credits
                localStorage.setItem(storageKey, String(INITIAL_FREE_CREDITS));
                setCredits(INITIAL_FREE_CREDITS);
            } else {
                const balance = parseInt(storedCredits, 10);
                // Ensure balance is not negative
                if (balance < 0) {
                    setCredits(0);
                    localStorage.setItem(storageKey, '0');
                } else {
                    setCredits(balance);
                }
            }
        } catch (error) {
            console.error("Failed to load credits from localStorage", error);
            setCredits(0);
        } finally {
            setLoading(false);
        }
    }, [storageKey]);

    useEffect(() => {
        if (!authLoading) {
            loadCreditsFromStorage();
        }
    }, [authLoading, loadCreditsFromStorage]);
    
    // Sync across tabs
    useEffect(() => {
        const handleStorageChange = (event: StorageEvent) => {
            if (event.key === storageKey) {
                loadCreditsFromStorage();
            }
        };
        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, [storageKey, loadCreditsFromStorage]);

    const addCredits = (amount: number) => {
        if (!storageKey) return;
        setCredits(prev => {
            const newTotal = prev + amount;
            localStorage.setItem(storageKey, String(newTotal));
            window.dispatchEvent(new StorageEvent('storage', { key: storageKey }));
            return newTotal;
        });
    };

    const deductCredits = (amount: number): boolean => {
        if (!storageKey) return false;
        
        let canDeduct = false;
        setCredits(prev => {
            if (prev < amount) {
                canDeduct = false;
                return prev;
            }
            canDeduct = true;
            const newTotal = Math.max(0, prev - amount);
            localStorage.setItem(storageKey, String(newTotal));
            window.dispatchEvent(new StorageEvent('storage', { key: storageKey, newValue: String(newTotal) }));
            return newTotal;
        });
        return canDeduct;
    };

    const value = {
        credits,
        loading: authLoading || loading,
        addCredits,
        deductCredits
    };

    return <CreditsContext.Provider value={value}>{children}</CreditsContext.Provider>;
}

export const useCredits = () => {
    const context = useContext(CreditsContext);
    if (context === undefined) {
        throw new Error('useCredits must be used within a CreditsProvider');
    }
    return context;
};

// We need to wrap AuthProvider with CreditsProvider in the root layout or page
// I'll do this in page.tsx

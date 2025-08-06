
"use client";

import { useState, useEffect, useCallback } from 'react';

const UNLOCKED_FEATURES_KEY = 'wondrAiUnlockedFeatures';

let unlockCallback: (() => void) | null = null;

const setUnlockCallback = (cb: () => void) => {
    unlockCallback = cb;
}

export function useUnlockedStatus(featureId: string) {
  const [isUnlocked, setIsUnlocked] = useState(false);

  const checkStatus = useCallback(() => {
    try {
      const unlockedFeatures: Record<string, boolean> = JSON.parse(localStorage.getItem(UNLOCKED_FEATURES_KEY) || '{}');
      const featureIsUnlocked = unlockedFeatures[featureId] === true;
      
      setIsUnlocked(featureIsUnlocked);
      return featureIsUnlocked;

    } catch (error) {
      console.error("Failed to check unlocked status:", error);
      setIsUnlocked(false);
      return false;
    }
  }, [featureId]);

  useEffect(() => {
    checkStatus();
    setUnlockCallback(checkStatus);
    
    const handleStorageChange = (event: StorageEvent) => {
        if (event.key === UNLOCKED_FEATURES_KEY) {
            checkStatus();
        }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
        window.removeEventListener('storage', handleStorageChange);
        setUnlockCallback(null);
    };

  }, [checkStatus]);

  const unlockFeature = () => {
     try {
      const unlockedFeatures: Record<string, boolean> = JSON.parse(localStorage.getItem(UNLOCKED_FEATURES_KEY) || '{}');
      if (!unlockedFeatures[featureId]) {
        unlockedFeatures[featureId] = true;
        localStorage.setItem(UNLOCKED_FEATURES_KEY, JSON.stringify(unlockedFeatures));
        
        // Directly update state and notify other components
        checkStatus();
        window.dispatchEvent(new StorageEvent('storage', { key: UNLOCKED_FEATURES_KEY }));

        if (unlockCallback) {
            unlockCallback();
        }
        return true;
      }
      return false;
    } catch (error) {
      console.error("Failed to unlock feature:", error);
      return false;
    }
  }
  
  return { isUnlocked, checkStatus, unlockFeature };
}

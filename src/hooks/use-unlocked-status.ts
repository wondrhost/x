
"use client";

import { useState, useEffect, useCallback } from 'react';

const UNLOCKED_FEATURES_KEY = 'wondrAiUnlockedFeatures';

export function useUnlockedStatus(featureId: string) {
  const [isUnlocked, setIsUnlocked] = useState(false);

  const checkStatus = useCallback(() => {
    try {
      const unlockedFeatures = JSON.parse(localStorage.getItem(UNLOCKED_FEATURES_KEY) || '[]');
      const featureIsUnlocked = unlockedFeatures.includes(featureId);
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
    
    const handleStorageChange = (event: StorageEvent) => {
        if (event.key === UNLOCKED_FEATURES_KEY) {
            checkStatus();
        }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
        window.removeEventListener('storage', handleStorageChange);
    };

  }, [checkStatus]);
  
  return { isUnlocked, checkStatus };
}

export function unlockFeature(featureId: string) {
    try {
      const unlockedFeatures = JSON.parse(localStorage.getItem(UNLOCKED_FEATURES_KEY) || '[]');
      if (!unlockedFeatures.includes(featureId)) {
        unlockedFeatures.push(featureId);
        localStorage.setItem(UNLOCKED_FEATURES_KEY, JSON.stringify(unlockedFeatures));
        // Dispatch a storage event to notify other tabs/components
        window.dispatchEvent(new Event('storage'));
        return true;
      }
      return false;
    } catch (error) {
      console.error("Failed to unlock feature:", error);
      return false;
    }
}

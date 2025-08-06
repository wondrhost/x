
"use client";

import { useState, useEffect, useCallback } from 'react';

const UNLOCKED_FEATURES_KEY = 'wondrAiUnlockedFeatures';
const WAIT_PERIOD_HOURS = 7; // Wait time in hours

export function useUnlockedStatus(featureId: string) {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [accessRequested, setAccessRequested] = useState(false);

  const checkStatus = useCallback(() => {
    try {
      const storedData = localStorage.getItem(UNLOCKED_FEATURES_KEY);
      if (!storedData) {
        setIsUnlocked(false);
        setAccessRequested(false);
        return;
      }

      const unlockedFeatures: Record<string, { requestTimestamp?: number }> = JSON.parse(storedData);
      const featureData = unlockedFeatures[featureId];

      if (!featureData || !featureData.requestTimestamp) {
        setIsUnlocked(false);
        setAccessRequested(false);
        return;
      }
      
      setAccessRequested(true);

      const now = new Date().getTime();
      const unlockTime = featureData.requestTimestamp + (WAIT_PERIOD_HOURS * 60 * 60 * 1000);
      
      const featureIsUnlocked = now >= unlockTime;
      setIsUnlocked(featureIsUnlocked);

    } catch (error) {
      console.error("Failed to check unlocked status:", error);
      setIsUnlocked(false);
      setAccessRequested(false);
    }
  }, [featureId]);

  // Effect to run checkStatus on mount and periodically
  useEffect(() => {
    checkStatus();
    
    const interval = setInterval(() => {
        checkStatus();
    }, 60 * 1000); // Check every minute

    // Also listen for storage changes to sync across tabs
    const handleStorageChange = (event: StorageEvent) => {
        if (event.key === UNLOCKED_FEATURES_KEY) {
            checkStatus();
        }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
        clearInterval(interval);
        window.removeEventListener('storage', handleStorageChange);
    };
  }, [checkStatus]);

  const requestAccess = () => {
     try {
      const storedData = localStorage.getItem(UNLOCKED_FEATURES_KEY) || '{}';
      const unlockedFeatures: Record<string, { requestTimestamp?: number }> = JSON.parse(storedData);

      // Only set timestamp if it doesn't exist to prevent overwriting
      if (!unlockedFeatures[featureId]?.requestTimestamp) {
        unlockedFeatures[featureId] = {
            requestTimestamp: new Date().getTime()
        };
        localStorage.setItem(UNLOCKED_FEATURES_KEY, JSON.stringify(unlockedFeatures));
        
        // Trigger an immediate re-check
        checkStatus();
      }
    } catch (error) {
      console.error("Failed to request access:", error);
    }
  }
  
  return { isUnlocked, accessRequested, requestAccess };
}

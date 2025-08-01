
"use client";

import { useState, useEffect, useCallback } from 'react';

const UNLOCKED_FEATURES_KEY = 'wondrAiUnlockedFeatures';

/**
 * A mock function to simulate verifying a transaction ID with a backend.
 * In a real application, this would be an API call.
 * For this simulation, we'll consider any non-empty string as a valid ID.
 * @param transactionId The transaction ID to verify.
 * @returns {boolean} True if the ID is considered valid, false otherwise.
 */
function simulateVerification(transactionId: string): boolean {
  return transactionId.trim().length > 0;
}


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

  const verifyPurchase = (transactionId: string): boolean => {
    const isValid = simulateVerification(transactionId);
    if (isValid) {
        unlockFeature(featureId);
        checkStatus(); // Re-check and update the state
        return true;
    }
    return false;
  };
  
  return { isUnlocked, checkStatus, verifyPurchase };
}

export function unlockFeature(featureId: string) {
    try {
      const unlockedFeatures = JSON.parse(localStorage.getItem(UNLOCKED_FEATURES_KEY) || '[]');
      if (!unlockedFeatures.includes(featureId)) {
        unlockedFeatures.push(featureId);
        localStorage.setItem(UNLOCKED_FEATURES_KEY, JSON.stringify(unlockedFeatures));
        // Dispatch a storage event to notify other tabs/components
        window.dispatchEvent(new StorageEvent('storage', { key: UNLOCKED_FEATURES_KEY }));
        return true;
      }
      return false;
    } catch (error) {
      console.error("Failed to unlock feature:", error);
      return false;
    }
}

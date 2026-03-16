import { useCallback, useEffect, useState } from 'react';
import { getStoredItem, storeItem } from '@/helpers/utils/appmmkvStorage';

/**
 * Simple local dismissal helper. Persists a dismissal flag in MMKV.
 * Usage:
 *   const { dismissed, dismiss } = useAdvertDismiss('advert:kyc-banner');
 *   if (dismissed) return null;
 *   <TouchableOpacity onPress={dismiss}>X</TouchableOpacity>
 */
export const useAdvertDismiss = (key: string) => {
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    // MMKV is synchronous, so we can read directly
    const val = getStoredItem(key);
    setDismissed(val === '1');
  }, [key]);

  const dismiss = useCallback(() => {
    storeItem(key, '1');
    setDismissed(true);
  }, [key]);

  return { dismissed, dismiss };
};



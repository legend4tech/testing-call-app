import { useRef, useCallback } from 'react';
import { useRouter } from 'expo-router';

/**
 * Custom hook to prevent multiple rapid navigation clicks
 * Returns a safe navigate function that ignores duplicate clicks within the delay period
 * 
 * @param delay - Time in milliseconds to wait before allowing another navigation (default: 500ms)
 * @returns Object with navigate function that safely handles navigation
 */
export const useSafeNavigation = (delay: number = 500) => {
  const router = useRouter();
  const isNavigatingRef = useRef(false);

  const navigate = useCallback((path: string | { pathname: string; params?: any }) => {
    // Prevent multiple navigations
    if (isNavigatingRef.current) {
      return;
    }
    
    // Mark as navigating
    isNavigatingRef.current = true;
    
    // Perform navigation
    router.push(path);
    
    // Reset after delay to allow next navigation
    setTimeout(() => {
      isNavigatingRef.current = false;
    }, delay);
  }, [router, delay]);

  return { navigate };
};

export default useSafeNavigation;


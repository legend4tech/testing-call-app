// Hook for native iOS swipe down gesture handling
import { useEffect, useRef, useCallback } from 'react';
import { Platform, Dimensions, View } from 'react-native';
import NativeGestureHandler from '@/modules/NativeGestureHandler';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface UseNativeSwipeDownProps {
  onSwipeDown?: (progress: number, translationY: number) => void;
  onSwipeEnd?: (shouldReveal: boolean, velocity: number, translationY: number) => void;
  threshold?: number; // Percentage of screen height to trigger action (0-1)
  enabled?: boolean;
  canSwipeDown?: boolean;
  isMapRevealed?: boolean;
  lastScrollY?: number;
}

export const useNativeSwipeDown = ({
  onSwipeDown,
  onSwipeEnd,
  threshold = 0.15,
  enabled = true,
  canSwipeDown = true,
  isMapRevealed = false,
  lastScrollY = 0,
}: UseNativeSwipeDownProps) => {
  const viewRef = useRef<View>(null);
  const startY = useRef(0);
  const currentTranslation = useRef(0);
  const isGesturing = useRef(false);

  // Setup native gesture
  useEffect(() => {
    if (Platform.OS !== 'ios' || !enabled) {
      return;
    }

    // Only enable if conditions are met
    if (!canSwipeDown && !isMapRevealed) {
      return;
    }

    if (lastScrollY > 0) {
      return; // Don't enable if scrolled down
    }

    // Wait for view ref to be ready
    const setupGesture = async () => {
      // Retry mechanism - wait for view to be mounted
      let retries = 0;
      const maxRetries = 15;
      
      const trySetup = async () => {
        if (!viewRef.current) {
          if (retries < maxRetries) {
            retries++;
            setTimeout(trySetup, 150);
            return;
          } else {
            console.warn('Native gesture: View ref not available after retries');
            return;
          }
        }

        try {
          const success = await NativeGestureHandler.enableNativePanGesture(viewRef.current);
          if (success) {
            console.log('Native gesture enabled successfully');
          } else {
            console.warn('Failed to enable native gesture - will use fallback');
          }
        } catch (error) {
          console.error('Error enabling native gesture:', error);
        }
      };

      // Initial delay to ensure view is mounted
      setTimeout(trySetup, 300);
    };

    setupGesture();
    
    // Cleanup function
    return () => {
      // Remove any listeners when component unmounts or dependencies change
    };
  }, [enabled, canSwipeDown, isMapRevealed, lastScrollY]);

  // Listen to gesture events
  useEffect(() => {
    if (Platform.OS !== 'ios' || !enabled) {
      return;
    }

    // Only listen if conditions are met
    if (!canSwipeDown && !isMapRevealed) {
      return;
    }

    if (lastScrollY > 0) {
      return; // Don't listen if scrolled down
    }

    let removeStart: (() => void) | undefined;
    let removeMove: (() => void) | undefined;
    let removeEnd: (() => void) | undefined;

    try {
      removeStart = NativeGestureHandler.addListener('onGestureStart', (event) => {
        try {
          isGesturing.current = true;
          startY.current = currentTranslation.current;
        } catch (error) {
          console.error('Error in onGestureStart:', error);
        }
      });

      removeMove = NativeGestureHandler.addListener('onGestureMove', (event) => {
        try {
          if (!isGesturing.current) return;

          const { translationY } = event;
          const newTranslation = startY.current + translationY;

          // Only allow downward swipes (positive translation)
          if (newTranslation >= 0) {
            currentTranslation.current = newTranslation;

            // Calculate progress (0 to 1)
            const progress = Math.min(newTranslation / SCREEN_HEIGHT, 1);

            onSwipeDown?.(progress, newTranslation);

            // Update view transform
            if (viewRef.current) {
              NativeGestureHandler.setTransform(viewRef.current, newTranslation).catch((err: any) => {
                console.error('Error setting transform:', err);
              });
            }
          }
        } catch (error) {
          console.error('Error in onGestureMove:', error);
        }
      });

      removeEnd = NativeGestureHandler.addListener('onGestureEnd', (event) => {
        try {
          if (!isGesturing.current) return;
          isGesturing.current = false;

          const { translationY, velocityY } = event;
          const finalTranslation = startY.current + translationY;

          // Determine if should reveal based on threshold or velocity
          const thresholdValue = SCREEN_HEIGHT * threshold;
          const shouldReveal =
            finalTranslation >= thresholdValue ||
            (velocityY > 400 && finalTranslation > 25); // Fast downward swipe

          onSwipeEnd?.(shouldReveal, velocityY, finalTranslation);

          // Animate to final position
          if (viewRef.current) {
            if (shouldReveal) {
              NativeGestureHandler.animateSpring(
                viewRef.current,
                SCREEN_HEIGHT,
                { tension: 80, friction: 10 }
              ).catch((err: any) => {
                console.error('Error animating spring (reveal):', err);
              });
              currentTranslation.current = SCREEN_HEIGHT;
            } else {
              NativeGestureHandler.animateSpring(
                viewRef.current,
                0,
                { tension: 80, friction: 10 }
              ).catch((err: any) => {
                console.error('Error animating spring (close):', err);
              });
              currentTranslation.current = 0;
            }
          }
        } catch (error) {
          console.error('Error in onGestureEnd:', error);
        }
      });
    } catch (error) {
      console.error('Error setting up gesture listeners:', error);
    }

    return () => {
      try {
        removeStart?.();
        removeMove?.();
        removeEnd?.();
      } catch (error) {
        console.error('Error removing gesture listeners:', error);
      }
    };
  }, [enabled, onSwipeDown, onSwipeEnd, threshold, canSwipeDown, isMapRevealed, lastScrollY]);

  // Method to programmatically reveal
  const reveal = useCallback(async () => {
    if (Platform.OS !== 'ios' || !viewRef.current) return;
    await NativeGestureHandler.animateSpring(
      viewRef.current,
      SCREEN_HEIGHT,
      { tension: 80, friction: 10 }
    );
    currentTranslation.current = SCREEN_HEIGHT;
  }, []);

  // Method to programmatically close
  const close = useCallback(async () => {
    if (Platform.OS !== 'ios' || !viewRef.current) return;
    await NativeGestureHandler.animateSpring(
      viewRef.current,
      0,
      { tension: 90, friction: 11 }
    );
    currentTranslation.current = 0;
  }, []);

  // Method to instantly close (no animation)
  const closeInstant = useCallback(async () => {
    if (Platform.OS !== 'ios' || !viewRef.current) return;
    await NativeGestureHandler.setTransform(viewRef.current, 0);
    currentTranslation.current = 0;
  }, []);

  return {
    viewRef,
    reveal,
    close,
    closeInstant,
  };
};


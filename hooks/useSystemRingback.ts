import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';

// Try to import InCallManager at module level
let InCallManager: any = null;
try {
  InCallManager = require('react-native-incall-manager').default;
} catch (error) {
  console.warn('⚠️ react-native-incall-manager not available at module level:', error);
}

/**
 * Custom hook to play system ringback tone for outgoing calls (caller)
 * Uses react-native-incall-manager to play the device's default ringback tone
 * 
 * According to react-native-incall-manager docs:
 * - ringback is for OUTGOING calls (what the caller hears while waiting)
 * - Use startRingback('_BUNDLE_') to play system default ringback tone
 * - Use stopRingback() to stop
 * 
 * @param shouldPlay - Whether the ringback tone should be playing
 */
export const useSystemRingback = (shouldPlay: boolean) => {
  const isPlayingRef = useRef(false);
  const InCallManagerRef = useRef<any>(InCallManager);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // Get InCallManager instance
    let manager: any = InCallManagerRef.current;
    
    // Try to get it if not already available
    if (!manager) {
      try {
        manager = require('react-native-incall-manager').default;
        InCallManagerRef.current = manager;
      } catch (error) {
        console.warn('⚠️ react-native-incall-manager not available:', error);
        return;
      }
    }

    if (!manager) {
      console.warn('⚠️ InCallManager is null');
      return;
    }
    
    const InCallManager = manager;

    const startRingback = () => {
      try {
        if (!isPlayingRef.current && InCallManager) {
          console.log('📞 Starting system ringback tone for caller');
          console.log('🔍 Platform:', Platform.OS);
          console.log('🔍 InCallManager available:', !!InCallManager);
          console.log('🔍 startRingback available:', typeof InCallManager.startRingback === 'function');
          
          // Verify the method exists
          if (typeof InCallManager.startRingback !== 'function') {
            console.error('❌ startRingback is not a function on InCallManager');
            console.error('❌ Available methods:', Object.keys(InCallManager));
            return;
          }
          
          // Start InCallManager for proper audio routing
          // This is important for ringback to work correctly
          try {
            InCallManager.start({ media: 'audio' });
            console.log('✅ InCallManager started for audio routing');
          } catch (startError) {
            console.warn('⚠️ Could not start InCallManager:', startError);
          }
          
          // Add a small delay to ensure InCallManager is ready
          // Store timeout ID so we can cancel if shouldPlay becomes false before it fires
          console.log('🎵 Calling startRingback("_BUNDLE_")...');
          timeoutRef.current = setTimeout(() => {
            timeoutRef.current = null;
            try {
              InCallManager.startRingback('_DEFAULT_');
              isPlayingRef.current = true;
              console.log('✅ System ringback tone command sent - should be playing now');
            } catch (error) {
              console.error('❌ Error calling startRingback:', error);
              // Retry once after a longer delay
              timeoutRef.current = setTimeout(() => {
                timeoutRef.current = null;
                try {
                  InCallManager.startRingback('_BUNDLE_');
                  isPlayingRef.current = true;
                  console.log('✅ System ringback tone started on retry');
                } catch (retryError) {
                  console.error('❌ Error on retry:', retryError);
                }
              }, 500);
            }
          }, 200);
        }
      } catch (error) {
        console.error('❌ Error starting ringback tone:', error);
        isPlayingRef.current = false;
      }
    };

    const stopRingback = () => {
      try {
        // Cancel any pending startRingback timeout (prevents ringback starting after we've stopped)
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
          timeoutRef.current = null;
        }
        if (isPlayingRef.current && InCallManager) {
          console.log('🔇 Stopping system ringback tone');
          
          if (typeof InCallManager.stopRingback === 'function') {
            InCallManager.stopRingback();
            console.log('✅ System ringback tone stopped');
          } else {
            console.warn('⚠️ stopRingback is not a function on InCallManager');
          }
          
          isPlayingRef.current = false;
        }
      } catch (error) {
        console.error('❌ Error stopping ringback tone:', error);
        isPlayingRef.current = false;
      }
    };

    if (shouldPlay && !isPlayingRef.current) {
      startRingback();
    } else if (!shouldPlay) {
      stopRingback();
    }

    // Cleanup on unmount or when shouldPlay changes
    return () => {
      stopRingback();
    };
  }, [shouldPlay]);

  // Return cleanup function
  return () => {
    try {
      const manager = InCallManagerRef.current;
      if (manager && typeof manager.stopRingback === 'function') {
        manager.stopRingback();
        isPlayingRef.current = false;
      }
    } catch (error) {
      console.error('❌ Error in cleanup:', error);
    }
  };
};


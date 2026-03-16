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
 * Custom hook to play system ringtone for incoming calls
 * Uses react-native-incall-manager to play the device's default ringtone
 * 
 * According to react-native-incall-manager docs:
 * - ringtone is for INCOMING calls and is independent to start() and stop()
 * - Use startRingtone('_DEFAULT_') to play system default ringtone
 * - Use stopRingtone() to stop
 * 
 * @param shouldPlay - Whether the ringtone should be playing
 */
export const useSystemRingtone = (shouldPlay: boolean) => {
  const isPlayingRef = useRef(false);
  const InCallManagerRef = useRef<any>(InCallManager);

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

    const startRingtone = () => {
      try {
        if (!isPlayingRef.current && InCallManager) {
          console.log('🔔 Starting system ringtone');
          console.log('🔍 Platform:', Platform.OS);
          console.log('🔍 InCallManager available:', !!InCallManager);
          console.log('🔍 startRingtone available:', typeof InCallManager.startRingtone === 'function');
          
          // Verify the method exists
          if (typeof InCallManager.startRingtone !== 'function') {
            console.error('❌ startRingtone is not a function on InCallManager');
            console.error('❌ Available methods:', Object.keys(InCallManager));
            return;
          }
          
          // According to docs: startRingtone(ringtone: string)
          // ringtone can be: '_DEFAULT_', '_BUNDLE_', or system filename
          // Use '_DEFAULT_' for system default ringtone
          console.log('🎵 Calling startRingtone("_DEFAULT_")...');
          InCallManager.startRingtone('_DEFAULT_');
          isPlayingRef.current = true;
          console.log('✅ System ringtone command sent - should be playing now');
          
          // Verify it's actually playing after a short delay
          setTimeout(() => {
            if (isPlayingRef.current) {
              console.log('✅ Ringtone should still be playing');
            } else {
              console.warn('⚠️ Ringtone stopped unexpectedly');
            }
          }, 1000);
        } else {
          console.warn('⚠️ Cannot start ringtone:', {
            isPlaying: isPlayingRef.current,
            hasManager: !!InCallManager
          });
        }
      } catch (error: any) {
        console.error('❌ Error starting system ringtone:', error);
        console.error('❌ Error message:', error?.message);
        console.error('❌ Error name:', error?.name);
        console.error('❌ Error code:', error?.code);
        isPlayingRef.current = false;
      }
    };

    const stopRingtone = () => {
      try {
        if (isPlayingRef.current && InCallManager) {
          console.log('🔇 Stopping system ringtone');
          InCallManager.stopRingtone();
          isPlayingRef.current = false;
          console.log('✅ System ringtone stopped');
        }
      } catch (error) {
        console.error('❌ Error stopping system ringtone:', error);
      }
    };

    if (shouldPlay && !isPlayingRef.current) {
      // Start immediately
      startRingtone();
      
      // Also retry after a short delay in case the first attempt fails
      const timeoutId = setTimeout(() => {
        if (!isPlayingRef.current && shouldPlay) {
          console.log('🔄 Retrying ringtone start...');
          startRingtone();
        }
      }, 500);
      
      // Cleanup: only stop if shouldPlay becomes false
      return () => {
        clearTimeout(timeoutId);
        // Don't stop here - let the else branch handle it when shouldPlay changes
      };
    } else if (!shouldPlay && isPlayingRef.current) {
      stopRingtone();
    }
  }, [shouldPlay]);

  // Cleanup function
  useEffect(() => {
    return () => {
      if (InCallManagerRef.current && isPlayingRef.current) {
        try {
          InCallManagerRef.current.stopRingtone();
          isPlayingRef.current = false;
        } catch (error) {
          console.error('❌ Error cleaning up ringtone:', error);
        }
      }
    };
  }, []);
};



/* eslint-disable react-hooks/exhaustive-deps */
import Voice from '@react-native-voice/voice';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, AppState, Linking, PermissionsAndroid, Platform } from 'react-native';

interface UseVoiceToTextOptions {
  onTextChange?: (text: string) => void;
  onRecordingStart?: () => void;
  onRecordingStop?: () => void;
  onError?: (error: string) => void;
  silenceTimeout?: number;
  language?: string;
  showPermissionAlert?: boolean;
  maxRecordingTime?: number; // Auto-stop after this time (in ms)
}

interface UseVoiceToTextReturn {
  // States
  isRecording: boolean;
  isListening: boolean;
  error: string | null;
  transcribedText: string;
  hasPermission: boolean | null;
  isInitialized: boolean;
  
  // Actions
  startRecording: () => Promise<boolean>;
  stopRecording: () => Promise<boolean>;
  toggleRecording: () => Promise<boolean>;
  clearText: () => void;
  setText: (text: string) => void;
  checkPermissions: () => Promise<boolean>;
  requestPermissions: () => Promise<boolean>;
  reset: () => void; // Reset all states
  
  // Voice events for custom animations
  onVolumeChange: (callback: (volume: number) => void) => void;
  removeVolumeListener: () => void;
}

export const useVoiceToText = (options: UseVoiceToTextOptions = {}): UseVoiceToTextReturn => {
  const {
    onTextChange,
    onRecordingStart,
    onRecordingStop,
    onError,
    silenceTimeout = 5000, // Increased default
    language = 'en-US',
    showPermissionAlert = true,
    maxRecordingTime = 120000, // 2 minutes max
  } = options;

  // States
  const [isRecording, setIsRecording] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [transcribedText, setTranscribedText] = useState('');
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  
  // Refs for cleanup and state management
  const isActiveRef = useRef(true);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const maxTimeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const volumeCallbackRef = useRef<((volume: number) => void) | null>(null);
  const isRecordingRef = useRef(false); // Track recording state
  const transcribedTextRef = useRef<string>(''); // Track latest transcribed text in ref

  // Clear all timers
  const clearTimers = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (maxTimeTimerRef.current) {
      clearTimeout(maxTimeTimerRef.current);
      maxTimeTimerRef.current = null;
    }
  }, []);

  // Check microphone permissions
  const checkPermissions = useCallback(async (): Promise<boolean> => {
    try {
      if (!Voice) {
        setHasPermission(false);
        return false;
      }

      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO
        );
        setHasPermission(granted);
        return granted;
      } else {
        // For iOS, we'll check if Voice recognition is available
        // Wrap in try-catch in case isAvailable doesn't exist or throws
        try {
          if (typeof Voice.isAvailable === 'function') {
            const available = await Voice.isAvailable();
            const isAvailable = Boolean(available);
            setHasPermission(isAvailable);
            return isAvailable;
          } else {
            // If isAvailable doesn't exist, assume available on iOS
            setHasPermission(true);
            return true;
          }
        } catch (err) {
          setHasPermission(true);
          return true;
        }
      }
    } catch (error) {
      setHasPermission(false);
      return false;
    }
  }, []);

  // Request microphone permissions
  const requestPermissions = useCallback(async (): Promise<boolean> => {
    try {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
          {
            title: 'Microphone Permission',
            message: 'This app needs access to your microphone for voice recognition.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );
        
        const isGranted = granted === PermissionsAndroid.RESULTS.GRANTED;
        setHasPermission(isGranted);
        
        if (!isGranted && showPermissionAlert) {
          Alert.alert(
            'Microphone Permission Required',
            'To use voice recording, please enable microphone permission in app settings.',
            [
              { text: 'Cancel', style: 'cancel' },
              { 
                text: 'Open Settings', 
                onPress: () => Linking.openSettings() 
              }
            ]
          );
        }
        
        return isGranted;
      } else {
        // For iOS, permission will be requested automatically
        setHasPermission(true);
        return true;
      }
    } catch (error) {
      console.error('Error requesting permissions:', error);
      setHasPermission(false);
      const errorMsg = 'Failed to request microphone permission';
      setError(errorMsg);
      onError?.(errorMsg);
      return false;
    }
  }, [showPermissionAlert, onError]);

  // Store subscription refs for cleanup
  const subscriptionsRef = useRef<{
    speechStart?: any;
    speechEnd?: any;
    speechVolumeChanged?: any;
    speechError?: any;
    speechResults?: any;
    speechPartialResults?: any;
  }>({});

  // Setup event listeners when recording starts
  const setupVoiceListeners = useCallback(() => {
    if (!Voice) {
      return false;
    }

    try {
      // Check if listeners are already set up
      let listenersSetUp = false;

      // Try to set up each listener individually, skip if not available
      try {
        if (typeof Voice.onSpeechStart === 'function') {
          subscriptionsRef.current.speechStart = Voice.onSpeechStart(() => {
            if (isActiveRef.current) {
              setIsListening(true);
              // Clear silence timer when speech starts
              if (silenceTimerRef.current) {
                clearTimeout(silenceTimerRef.current);
                silenceTimerRef.current = null;
              }
            }
          });
        }
      } catch (err) {
        // Silently handle errors
      }

      try {
        if (typeof Voice.onSpeechEnd === 'function') {
          subscriptionsRef.current.speechEnd = Voice.onSpeechEnd(() => {
            handleSpeechEnd();
          });
        }
      } catch (err) {
        // Silently handle errors
      }

      try {
        if (typeof Voice.onSpeechVolumeChanged === 'function') {
          subscriptionsRef.current.speechVolumeChanged = Voice.onSpeechVolumeChanged((e: any) => {
            if (!isActiveRef.current || !isRecordingRef.current) return;
            
            // Better volume normalization for real-time waveform
            const volumeValue = e?.value ?? 0;
            // Normalize to 0-1 range with better sensitivity
            const normalizedVolume = Math.max(0.1, Math.min(1, volumeValue * 15));
            
            // Call volume callback if it exists
            volumeCallbackRef.current?.(normalizedVolume);
          });
        }
      } catch (err) {
        // Silently handle errors
      }

      try {
        if (typeof Voice.onSpeechError === 'function') {
          subscriptionsRef.current.speechError = Voice.onSpeechError((e: any) => {
            if (!isActiveRef.current) return;
            
            const errorMsg = e?.error?.message || 'Voice recognition error';
            setError(errorMsg);
            onError?.(errorMsg);
            
            // Reset recording state
            isRecordingRef.current = false;
            setIsRecording(false);
            setIsListening(false);
            clearTimers();
          });
        }
      } catch (err) {
        // Silently handle errors
      }

      try {
        if (typeof Voice.onSpeechResults === 'function') {
          // Remove old listener if it exists
          if (subscriptionsRef.current.speechResults && typeof subscriptionsRef.current.speechResults.remove === 'function') {
            try {
              subscriptionsRef.current.speechResults.remove();
            } catch (err) {
              // Silently handle errors
            }
          }
          
          subscriptionsRef.current.speechResults = Voice.onSpeechResults((e: any) => {
            if (!isActiveRef.current) {
              return;
            }
            
            const text = e?.value?.[0] ?? '';
            
            if (text && text.trim()) {
              // Update both state and ref
              transcribedTextRef.current = text;
              setTranscribedText(text);
              // Call callback with the text
              onTextChange?.(text);
            }
          });
          listenersSetUp = true;
        }
      } catch (err) {
        // Silently handle errors
      }

      try {
        if (typeof Voice.onSpeechPartialResults === 'function') {
          // Remove old listener if it exists
          if (subscriptionsRef.current.speechPartialResults && typeof subscriptionsRef.current.speechPartialResults.remove === 'function') {
            try {
              subscriptionsRef.current.speechPartialResults.remove();
            } catch (err) {
              // Silently handle errors
            }
          }
          
          subscriptionsRef.current.speechPartialResults = Voice.onSpeechPartialResults((e: any) => {
            const partialText = e?.value?.[0] ?? '';
            
            if (partialText && partialText.trim() && isActiveRef.current && isRecordingRef.current) {
              // Update both state and ref with partial results in real-time
              transcribedTextRef.current = partialText;
              setTranscribedText(partialText);
              onTextChange?.(partialText);
            }
          });
          listenersSetUp = true;
        }
      } catch (err) {
        // Silently handle errors
      }

      return listenersSetUp;
    } catch (error) {
      return false;
    }
  }, [handleSpeechEnd, onTextChange, onError, clearTimers]);

  // Start voice recording
  const startRecording = useCallback(async (): Promise<boolean> => {
    if (!isActiveRef.current || isRecordingRef.current) {
      return false;
    }

    try {
      // Check if Voice module is available
      if (!Voice || typeof Voice.start !== 'function') {
        const errorMsg = 'Voice recognition is not available';
        setError(errorMsg);
        onError?.(errorMsg);
        return false;
      }

      setError(null);
      clearTimers();
      
      // Check permissions first
      const permissionGranted = hasPermission ?? await requestPermissions();
      if (!permissionGranted) {
        const errorMsg = 'Microphone permission is required';
        setError(errorMsg);
        onError?.(errorMsg);
        return false;
      }

      // Listeners should already be set up at component mount

      // Start Voice recognition
      await Voice.start(language);
      
      if (isActiveRef.current) {
        // Reset transcribed text when starting new recording
        transcribedTextRef.current = '';
        setTranscribedText('');
        isRecordingRef.current = true;
        setIsRecording(true);
        setIsListening(true);
        console.log('✅ Recording state set to true');
        onRecordingStart?.();
        
        // Set max recording time timer
        maxTimeTimerRef.current = setTimeout(() => {
          if (isRecordingRef.current) {
            console.log('⏰ Max recording time reached, stopping...');
            stopRecording();
          }
        }, maxRecordingTime);
        
        return true;
      }
      
      return false;
    } catch (err: any) {
      const errorMsg = err.message || 'Failed to start voice recognition';
      setError(errorMsg);
      onError?.(errorMsg);
      
      // Reset states on error
      isRecordingRef.current = false;
      setIsRecording(false);
      setIsListening(false);
      clearTimers();
      
      return false;
    }
  }, [language, hasPermission, requestPermissions, onRecordingStart, onError, maxRecordingTime, clearTimers, setupVoiceListeners]);

  // Stop voice recording
  const stopRecording = useCallback(async (): Promise<boolean> => {
    if (!isRecordingRef.current) {
      return false;
    }

    try {
      clearTimers();
      
      // Check if Voice module is available
      if (!Voice || typeof Voice.stop !== 'function') {
        // Force reset states even if Voice is not available
        isRecordingRef.current = false;
        setIsRecording(false);
        setIsListening(false);
        // Send any text we have before stopping
        const finalText = transcribedTextRef.current;
        if (finalText && finalText.trim()) {
          onTextChange?.(finalText);
        }
        onRecordingStop?.();
        return false;
      }

      await Voice.stop();
      
      // Wait a moment for final results to come through
      // Increased delay to give time for results even if listeners aren't working
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Get the latest text from ref (most reliable)
      const finalText = transcribedTextRef.current;
      
      // Ensure final text is sent via callback
      if (finalText && finalText.trim()) {
        setTranscribedText(finalText); // Ensure state is updated
        onTextChange?.(finalText);
      }
      
      if (isActiveRef.current) {
        isRecordingRef.current = false;
        setIsRecording(false);
        setIsListening(false);
        onRecordingStop?.();
      }
      
      return true;
    } catch (err: any) {
      const errorMsg = err.message || 'Failed to stop voice recognition';
      setError(errorMsg);
      onError?.(errorMsg);
      
      // Send any text we have before error
      const finalText = transcribedTextRef.current;
      if (finalText && finalText.trim()) {
        onTextChange?.(finalText);
      }
      
      // Force reset states
      isRecordingRef.current = false;
      setIsRecording(false);
      setIsListening(false);
      clearTimers();
      
      return false;
    }
  }, [onRecordingStop, onError, clearTimers, onTextChange]);

  // Toggle recording state
  const toggleRecording = useCallback(async (): Promise<boolean> => {
    if (isRecordingRef.current) {
      return await stopRecording();
    } else {
      return await startRecording();
    }
  }, [startRecording, stopRecording]);

  // Clear transcribed text
  const clearText = useCallback(() => {
    transcribedTextRef.current = '';
    setTranscribedText('');
    onTextChange?.('');
  }, [onTextChange]);

  // Set transcribed text manually
  const setText = useCallback((text: string) => {
    transcribedTextRef.current = text;
    setTranscribedText(text);
    onTextChange?.(text);
  }, [onTextChange]);

  // Reset all states
  const reset = useCallback(() => {
    clearTimers();
    isRecordingRef.current = false;
    setIsRecording(false);
    setIsListening(false);
    setError(null);
    transcribedTextRef.current = '';
    setTranscribedText('');
    onTextChange?.('');
  }, [onTextChange, clearTimers]);

  // Handle speech end with silence detection
  const handleSpeechEnd = useCallback(() => {
    if (!isRecordingRef.current) return;
    
    // Set silence timer
    silenceTimerRef.current = setTimeout(() => {
      if (isRecordingRef.current && isActiveRef.current) {
        stopRecording();
      }
    }, silenceTimeout);
  }, [silenceTimeout, stopRecording]);

  // Volume change handler with better normalization
  const onVolumeChange = useCallback((callback: (volume: number) => void) => {
    volumeCallbackRef.current = callback;
  }, []);

  // Remove volume listener
  const removeVolumeListener = useCallback(() => {
    volumeCallbackRef.current = null;
  }, []);

  // Set up listeners ONCE at component mount - using property assignment (not function calls)
  useEffect(() => {
    if (!Voice) {
      return;
    }

    // Check if Voice methods exist - if not, native module isn't linked
    if (!Voice.start || !Voice.stop) {
      return;
    }

    // Try property assignment approach (older React Native Voice API)
    try {
      // Speech Results (final results)
      const onSpeechResultsHandler = (e: any) => {
        if (!isActiveRef.current) {
          return;
        }
        
        const text = e?.value?.[0] ?? '';
        
        if (text && text.trim()) {
          transcribedTextRef.current = text;
          setTranscribedText(text);
          onTextChange?.(text);
        }
      };

      // Partial Results (real-time updates)
      const onSpeechPartialResultsHandler = (e: any) => {
        if (!isActiveRef.current || !isRecordingRef.current) {
          return;
        }
        
        const partialText = e?.value?.[0] ?? '';
        
        if (partialText && partialText.trim()) {
          transcribedTextRef.current = partialText;
          setTranscribedText(partialText);
          onTextChange?.(partialText);
        }
      };

      // Try property assignment first (if supported)
      if (Voice.onSpeechResults !== undefined) {
        (Voice as any).onSpeechResults = onSpeechResultsHandler;
        subscriptionsRef.current.speechResults = { handler: onSpeechResultsHandler };
      } else if (typeof (Voice as any).onSpeechResults === 'function') {
        const subscription = (Voice as any).onSpeechResults(onSpeechResultsHandler);
        if (subscription && typeof subscription.remove === 'function') {
          subscriptionsRef.current.speechResults = subscription;
        } else {
          (Voice as any).onSpeechResults = onSpeechResultsHandler;
          subscriptionsRef.current.speechResults = { handler: onSpeechResultsHandler };
        }
      }

      if (Voice.onSpeechPartialResults !== undefined) {
        (Voice as any).onSpeechPartialResults = onSpeechPartialResultsHandler;
        subscriptionsRef.current.speechPartialResults = { handler: onSpeechPartialResultsHandler };
      } else if (typeof (Voice as any).onSpeechPartialResults === 'function') {
        const subscription = (Voice as any).onSpeechPartialResults(onSpeechPartialResultsHandler);
        if (subscription && typeof subscription.remove === 'function') {
          subscriptionsRef.current.speechPartialResults = subscription;
        } else {
          (Voice as any).onSpeechPartialResults = onSpeechPartialResultsHandler;
          subscriptionsRef.current.speechPartialResults = { handler: onSpeechPartialResultsHandler };
        }
      }

      // Other event handlers
      if (typeof (Voice as any).onSpeechStart === 'function' || (Voice as any).onSpeechStart !== undefined) {
        (Voice as any).onSpeechStart = () => {
          if (isActiveRef.current) {
            setIsListening(true);
            if (silenceTimerRef.current) {
              clearTimeout(silenceTimerRef.current);
              silenceTimerRef.current = null;
            }
          }
        };
      }

      if (typeof (Voice as any).onSpeechEnd === 'function' || (Voice as any).onSpeechEnd !== undefined) {
        (Voice as any).onSpeechEnd = () => {
          handleSpeechEnd();
        };
      }

      if (typeof (Voice as any).onSpeechVolumeChanged === 'function' || (Voice as any).onSpeechVolumeChanged !== undefined) {
        (Voice as any).onSpeechVolumeChanged = (e: any) => {
          if (!isActiveRef.current || !isRecordingRef.current) return;
          const volumeValue = e?.value ?? 0;
          const normalizedVolume = Math.max(0.1, Math.min(1, volumeValue * 15));
          volumeCallbackRef.current?.(normalizedVolume);
        };
      }

      if (typeof (Voice as any).onSpeechError === 'function' || (Voice as any).onSpeechError !== undefined) {
        (Voice as any).onSpeechError = (e: any) => {
          if (!isActiveRef.current) return;
          const errorMsg = e?.error?.message || 'Voice recognition error';
          setError(errorMsg);
          onError?.(errorMsg);
          isRecordingRef.current = false;
          setIsRecording(false);
          setIsListening(false);
          clearTimers();
        };
      }
    } catch (error) {
      // Silently handle errors
    }

    // Cleanup on unmount
    return () => {
      // Remove property assignments
      try {
        if (Voice && typeof (Voice as any).removeAllListeners === 'function') {
          (Voice as any).removeAllListeners();
        }
      } catch (err) {
        // Silently handle cleanup errors
      }
      subscriptionsRef.current = {};
    };
  }, [handleSpeechEnd, onTextChange, onError, clearTimers]);

  // Initialize Voice recognition
  useEffect(() => {
    let mounted = true;
    
    const initializeVoice = async () => {
      try {
        console.log('🔧 Initializing Voice recognition...');
        
        if (!Voice) {
          console.error('❌ Voice module is not available');
          if (mounted) {
            setError('Voice recognition is not available on this device');
          }
          return;
        }

        console.log('✅ Voice module found');
        
        if (typeof Voice.isAvailable !== 'function') {
          console.warn('⚠️ Voice.isAvailable is not a function, initializing anyway');
          await checkPermissions();
          if (mounted) {
            setIsInitialized(true);
          }
          return;
        }
        
        try {
          const available = await Voice.isAvailable();
          console.log('📊 Voice.isAvailable() returned:', available);
          if (!available && mounted) {
            setError('Voice recognition is not available on this device');
            return;
          }
        } catch (availabilityError) {
          console.warn('⚠️ Voice.isAvailable() threw error, continuing anyway:', availabilityError);
        }
        
        await checkPermissions();
        
        if (mounted) {
          setIsInitialized(true);
          console.log('✅✅✅ Voice recognition initialized successfully');
        }
      } catch (error) {
        console.error('❌ Voice initialization error:', error);
        if (mounted) {
          const errorMessage = error instanceof Error ? error.message : String(error);
          if (!errorMessage.includes('isSpeechAvailable')) {
            setError('Failed to initialize voice recognition');
          }
        }
      }
    };

    initializeVoice();
    
    return () => {
      mounted = false;
    };
  }, [checkPermissions]);

  // Cleanup listeners on unmount - but ONLY if not recording
  useEffect(() => {
    return () => {
      // Only clean up if we're not currently recording
      if (!isRecordingRef.current) {
        console.log('🧹 Cleaning up listeners on unmount (not recording)');
        // Clean up all subscriptions
        Object.values(subscriptionsRef.current).forEach(subscription => {
          if (subscription && typeof subscription.remove === 'function') {
            try {
              subscription.remove();
            } catch (err) {
              console.warn('⚠️ Error removing subscription:', err);
            }
          }
        });
        subscriptionsRef.current = {};
        
        // Also remove all Voice listeners (but be careful not to interfere with active recording)
        if (Voice && typeof Voice.removeAllListeners === 'function' && !isRecordingRef.current) {
          try {
            Voice.removeAllListeners();
          } catch (err) {
            console.warn('⚠️ Error removing all listeners:', err);
          }
        }
      } else {
        console.log('⚠️ Component unmounting while recording - listeners will be cleaned up after recording stops');
      }
    };
  }, []);

  // Handle app state changes
  useEffect(() => {
    const handleAppStateChange = (nextAppState: string) => {
      if (nextAppState === 'background' || nextAppState === 'inactive') {
        if (isRecordingRef.current) {
          stopRecording();
        }
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => subscription?.remove();
  }, [stopRecording]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isActiveRef.current = false;
      clearTimers();
      
      // Clean up all subscriptions
      Object.values(subscriptionsRef.current).forEach(subscription => {
        if (subscription && typeof subscription.remove === 'function') {
          subscription.remove();
        }
      });
      subscriptionsRef.current = {};
      
      // Only cleanup Voice if it's available
      if (!Voice) return;

      const cleanupVoice = async () => {
        try {
          if (isRecordingRef.current && typeof Voice.stop === 'function') {
            await Voice.stop();
          }
          if (typeof Voice.destroy === 'function') {
            await Voice.destroy();
          }
          if (typeof Voice.removeAllListeners === 'function') {
            Voice.removeAllListeners();
          }
        } catch (error) {
          // Silently handle cleanup errors
        }
      };

      cleanupVoice();
    };
  }, [clearTimers]);

  return {
    // States
    isRecording,
    isListening,
    error,
    transcribedText,
    hasPermission,
    isInitialized,
    
    // Actions
    startRecording,
    stopRecording,
    toggleRecording,
    clearText,
    setText,
    checkPermissions,
    requestPermissions,
    reset,
    
    // Volume events for animations
    onVolumeChange,
    removeVolumeListener,
  };
};

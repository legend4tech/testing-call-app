import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system/legacy';
import { useCallback, useRef, useState } from 'react';
import { Alert } from 'react-native';

interface UseAudioRecorderReturn {
  isRecording: boolean;
  isPaused: boolean;
  recordingDuration: number;
  startRecording: () => Promise<boolean>;
  pauseRecording: () => Promise<void>;
  resumeRecording: () => Promise<void>;
  stopRecording: () => Promise<{ uri: string; duration: number } | null>; // Returns file URI and duration
  cancelRecording: () => Promise<void>;
}

export const useAudioRecorder = (): UseAudioRecorderReturn => {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const recordingRef = useRef<Audio.Recording | null>(null);
  const durationIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const pausedDurationRef = useRef<number>(0); // Track total paused time
  const isStartingRef = useRef(false); // Prevent double-start race

  const startRecording = useCallback(async (): Promise<boolean> => {
    if (isStartingRef.current || recordingRef.current || isRecording) {
      console.warn('⚠️ Recording already in progress or starting, skipping startRecording');
      return false;
    }

    isStartingRef.current = true;
    try {
      // Request permissions
      const { status } = await Audio.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Microphone permission is required to record audio.');
        return false;
      }

      // Set audio mode (minimal options to avoid invalid enum issues)
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
        staysActiveInBackground: false,
      });

      // If any stale recording exists, clean it up before starting new one
      if (recordingRef.current) {
        try {
          const status = await recordingRef.current.getStatusAsync();
          if (status.isRecording || status.isDoneRecording) {
            // If paused, resume first before stopping
            if (!status.isRecording && !status.isDoneRecording) {
              try {
                await recordingRef.current.startAsync();
                await new Promise(resolve => setTimeout(resolve, 100));
              } catch (resumeError) {
                // Ignore resume errors
              }
            }
            await recordingRef.current.stopAndUnloadAsync();
          }
        } catch (e) {
          console.warn('⚠️ Cleaning previous recording before start failed:', e);
        } finally {
          recordingRef.current = null;
          // Small delay to ensure expo-av fully releases the recording object
          await new Promise(resolve => setTimeout(resolve, 200));
        }
      }

      // Create and start recording
      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );

      recordingRef.current = recording;
      setIsRecording(true);
      setIsPaused(false);
      setRecordingDuration(0);
      pausedDurationRef.current = 0;

      // Start duration timer
      durationIntervalRef.current = setInterval(() => {
        setRecordingDuration((prev) => prev + 1);
      }, 1000);

      return true;
    } catch (error) {
      console.error('Failed to start recording:', error);
      Alert.alert('Error', 'Failed to start recording. Please try again.');
      return false;
    } finally {
      isStartingRef.current = false;
    }
  }, []);

  const stopRecording = useCallback(async (): Promise<{ uri: string; duration: number } | null> => {
    try {
      if (!recordingRef.current) {
        console.warn('⚠️ stopRecording called but no recording exists');
        return null;
      }

      // Check recording status before stopping
      const status = await recordingRef.current.getStatusAsync();
      if (!status.isRecording && !status.isDoneRecording) {
        console.warn('⚠️ Recording is not active, cannot stop');
        // Clean up anyway
        recordingRef.current = null;
        setIsRecording(false);
        setIsPaused(false);
        return null;
      }

      // Capture duration before stopping
      const finalDuration = recordingDuration;

      // Stop duration timer first
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
        durationIntervalRef.current = null;
      }

      // Stop and get URI - ensure recording is fully stopped
      console.log('🛑 Stopping recording, status:', status);
      
      // If recording is paused, resume it first before stopping (some platforms require this)
      if (status.isRecording === false && !status.isDoneRecording) {
        try {
          await recordingRef.current.startAsync();
          // Wait a brief moment for recording to resume
          await new Promise(resolve => setTimeout(resolve, 100));
        } catch (resumeError) {
          console.warn('⚠️ Could not resume paused recording before stopping:', resumeError);
        }
      }

      // Now stop the recording
      await recordingRef.current.stopAndUnloadAsync();
      
      // Small delay to ensure recording is fully written to disk
      // This prevents the recording from being cut off at the end
      await new Promise(resolve => setTimeout(resolve, 200));
      
      // Get URI after stopping
      const uri = recordingRef.current.getURI();
      
      console.log('✅ Recording stopped, URI:', uri, 'Duration:', finalDuration);
      
      // Clean up state
      setIsRecording(false);
      setIsPaused(false);
      recordingRef.current = null;
      setRecordingDuration(0);
      pausedDurationRef.current = 0;

      if (!uri) {
        console.error('❌ Recording stopped but no URI returned');
        return null;
      }

      // Verify file exists
      const fileInfo = await FileSystem.getInfoAsync(uri);
      if (!fileInfo.exists) {
        console.error('❌ Recording file does not exist:', uri);
        return null;
      }

      return { uri, duration: finalDuration };
    } catch (error) {
      console.error('❌ Failed to stop recording:', error);
      // Clean up state even on error
      setIsRecording(false);
      setIsPaused(false);
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
        durationIntervalRef.current = null;
      }
      recordingRef.current = null;
      setRecordingDuration(0);
      pausedDurationRef.current = 0;
      return null;
    }
  }, [recordingDuration]);

  const pauseRecording = useCallback(async (): Promise<void> => {
    try {
      if (!recordingRef.current || !isRecording || isPaused) {
        return;
      }

      await recordingRef.current.pauseAsync();
      setIsPaused(true);

      // Stop duration timer
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
        durationIntervalRef.current = null;
      }
    } catch (error) {
      console.error('Failed to pause recording:', error);
    }
  }, [isRecording, isPaused]);

  const resumeRecording = useCallback(async (): Promise<void> => {
    try {
      if (!recordingRef.current || !isRecording || !isPaused) {
        return;
      }

      await recordingRef.current.startAsync();
      setIsPaused(false);

      // Resume duration timer
      durationIntervalRef.current = setInterval(() => {
        setRecordingDuration((prev) => prev + 1);
      }, 1000);
    } catch (error) {
      console.error('Failed to resume recording:', error);
    }
  }, [isRecording, isPaused]);

  const cancelRecording = useCallback(async (): Promise<void> => {
    try {
      // Stop duration timer first
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
        durationIntervalRef.current = null;
      }

      if (recordingRef.current) {
        try {
          // Check status before stopping
          const status = await recordingRef.current.getStatusAsync();
          
          // Only stop if recording is active or paused
          if (status.isRecording || status.isDoneRecording) {
            // If paused, resume first before stopping (some platforms require this)
            if (!status.isRecording && !status.isDoneRecording) {
              try {
                await recordingRef.current.startAsync();
                await new Promise(resolve => setTimeout(resolve, 100));
              } catch (resumeError) {
                // Ignore resume errors, just try to stop
              }
            }
            
            // Stop and unload the recording
            await recordingRef.current.stopAndUnloadAsync();
            
            // Get URI and delete file if it exists
            const uri = recordingRef.current.getURI();
            if (uri) {
              try {
                await FileSystem.deleteAsync(uri, { idempotent: true });
              } catch (deleteError) {
                // Ignore delete errors, file might not exist
              }
            }
          }
        } catch (stopError) {
          // If stop fails, try to get URI and delete anyway
          try {
            const uri = recordingRef.current.getURI();
            if (uri) {
              await FileSystem.deleteAsync(uri, { idempotent: true });
            }
          } catch (deleteError) {
            // Ignore delete errors
          }
        } finally {
          // Always clear the reference
          recordingRef.current = null;
        }
      }

      // Small delay to ensure expo-av fully releases the recording object
      await new Promise(resolve => setTimeout(resolve, 200));

      // Update state
      setIsRecording(false);
      setIsPaused(false);
      setRecordingDuration(0);
      pausedDurationRef.current = 0;
    } catch (error) {
      console.error('Failed to cancel recording:', error);
      // Ensure state is cleaned up even on error
      setIsRecording(false);
      setIsPaused(false);
      setRecordingDuration(0);
      pausedDurationRef.current = 0;
      recordingRef.current = null;
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
        durationIntervalRef.current = null;
      }
    }
  }, []);

  return {
    isRecording,
    isPaused,
    recordingDuration,
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
    cancelRecording,
  };
};


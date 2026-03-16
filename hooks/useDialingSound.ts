import { useEffect, useRef } from 'react';
import { Audio } from 'expo-av';
import { Platform } from 'react-native';

/**
 * Custom hook to play dialing sound for outgoing calls (caller)
 * Plays a continuous "hmmmm" dialing tone
 * 
 * @param shouldPlay - Whether the dialing sound should be playing
 * @param options - Optional configuration
 */
export const useDialingSound = (
  shouldPlay: boolean,
  options?: {
    volume?: number;
  }
) => {
  const soundRef = useRef<Audio.Sound | null>(null);
  const isPlayingRef = useRef(false);

  useEffect(() => {
    let isMounted = true;

    const playDialingSound = async () => {
      try {
        // Stop any existing sound first
        if (soundRef.current) {
          await soundRef.current.unloadAsync();
          soundRef.current = null;
        }

        // Configure audio mode for playback
        await Audio.setAudioModeAsync({
          playsInSilentModeIOS: false, // Respect silent mode
          staysActiveInBackground: Platform.OS === 'android',
          shouldDuckAndroid: true,
        });

        // Use a simple dialing tone
        // For production, add a dialing tone file to assets/sounds/dialing.mp3
        // and uncomment: require('../../assets/sounds/dialing.mp3')
        
        // For now, using a placeholder URL - replace with local file or proper dialing tone
        const dialingToneUrl = 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3';
        
        const { sound } = await Audio.Sound.createAsync(
          { uri: dialingToneUrl },
          {
            shouldPlay: true,
            isLooping: true, // Loop the dialing tone continuously
            volume: options?.volume ?? 0.5, // Lower volume for dialing tone
            isMuted: false,
          }
        );

        if (isMounted) {
          soundRef.current = sound;
          isPlayingRef.current = true;
          console.log('📞 Dialing sound started');
          
          // Set up playback status listener
          sound.setOnPlaybackStatusUpdate((status) => {
            if (status.isLoaded) {
              if (status.didJustFinish && !status.isLooping) {
                sound.replayAsync();
              }
            } else if (status.error) {
              console.error('❌ Dialing sound playback error:', status.error);
              isPlayingRef.current = false;
            }
          });
        } else {
          await sound.unloadAsync();
        }
      } catch (error) {
        console.error('❌ Error playing dialing sound:', error);
        isPlayingRef.current = false;
      }
    };

    const stopDialingSound = async () => {
      try {
        if (soundRef.current && isPlayingRef.current) {
          await soundRef.current.stopAsync();
          await soundRef.current.unloadAsync();
          soundRef.current = null;
          isPlayingRef.current = false;
          console.log('🔇 Dialing sound stopped');
        }
      } catch (error) {
        console.error('❌ Error stopping dialing sound:', error);
      }
    };

    if (shouldPlay && !isPlayingRef.current) {
      playDialingSound();
    } else if (!shouldPlay && isPlayingRef.current) {
      stopDialingSound();
    }

    return () => {
      isMounted = false;
      stopDialingSound();
    };
  }, [shouldPlay, options?.volume]);

  // Cleanup function
  useEffect(() => {
    return () => {
      if (soundRef.current) {
        soundRef.current.unloadAsync().catch(console.error);
        soundRef.current = null;
      }
    };
  }, []);
};


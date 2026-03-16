import { Audio } from 'expo-av';
import * as Haptics from 'expo-haptics';

let sentSound: Audio.Sound | null = null;

/**
 * Plays a sound when a message is sent (like WhatsApp)
 * Uses haptic feedback + optional sound file
 * 
 * To add custom sound: Add assets/sounds/message_sent.mp3 and uncomment the sound file code
 */
export const playSentSound = async () => {
  try {
    // Unload previous sound if exists
    if (sentSound) {
      try {
        await sentSound.unloadAsync();
      } catch (e) {
        // Ignore errors when unloading
      }
      sentSound = null;
    }

    // Configure audio mode
    await Audio.setAudioModeAsync({
      playsInSilentModeIOS: false, // Respect silent mode
      shouldDuckAndroid: false,
    });

    // Try to use custom sound file first (if available)
    // To enable: Add assets/sounds/message_sent.mp3 and uncomment below
    try {
      // Option 1: Use custom sound file (uncomment when file is added)
      // const { sound } = await Audio.Sound.createAsync(
      //   require('../../assets/sounds/message_sent.mp3'),
      //   { shouldPlay: true, volume: 0.5 }
      // );
      // sentSound = sound;
      // sound.setOnPlaybackStatusUpdate((status) => {
      //   if (status.isLoaded && status.didJustFinish) {
      //     sound.unloadAsync();
      //     sentSound = null;
      //   }
      // });
      // return; // Exit early if sound file works

      // Option 2: Use a simple beep sound from URL (works without sound file)
      // Using a very short beep sound - you can replace this with your own beep URL
      // For a proper beep, add a short beep.mp3 file to your assets
      const beepUrl = 'https://assets.mixkit.co/sfx/preview/mixkit-click-button-1109.mp3';
      const { sound } = await Audio.Sound.createAsync(
        { uri: beepUrl },
        { shouldPlay: true, volume: 0.3 }
      );
      sentSound = sound;
      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          sound.unloadAsync();
          sentSound = null;
        }
      });
      return; // Exit early if URL sound works
    } catch (soundError) {
      // Sound URL/file not found, continue to haptic feedback
      console.log('Sound playback failed, using haptics:', soundError);
    }

    // Use haptic feedback (works on iOS and Android)
    // This provides tactile feedback similar to WhatsApp's sound
    // For actual audio sound, add a sound file at assets/sounds/message_sent.mp3
    // and uncomment the sound file code above
    try {
      // Use medium impact for more noticeable feedback
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (hapticError) {
      // Haptics not available on this device, try light impact
      try {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } catch (e) {
        console.log('Haptics not available');
      }
    }
    
  } catch (error) {
    console.error('Error playing sent sound:', error);
    // Fail silently - don't block message sending
  }
};


import { Audio } from 'expo-av';

/**
 * Singleton class to manage audio playback across the app.
 * Ensures only one audio plays at a time.
 */
class AudioManager {
  private currentSound: Audio.Sound | null = null;
  private currentId: string | null = null;
  private stopCallback: (() => Promise<void>) | null = null;

  /**
   * Register a new audio player and stop any currently playing audio
   * @param id Unique identifier for this audio
   * @param sound The Audio.Sound instance
   * @param onStop Callback to update the player's state when stopped externally
   */
  async playAudio(id: string, sound: Audio.Sound, onStop: () => Promise<void>) {
    // If this is the same audio that's currently playing, do nothing
    if (this.currentId === id) {
      return;
    }

    // Stop the currently playing audio if it exists
    if (this.currentSound && this.currentId !== id) {
      console.log('🎵 AudioManager: Stopping current audio:', this.currentId);
      try {
        await this.currentSound.pauseAsync();
        
        // Call the stop callback to update the previous player's state
        if (this.stopCallback) {
          await this.stopCallback();
        }
      } catch (error) {
        console.warn('AudioManager: Error stopping previous audio:', error);
      }
    }

    // Register the new audio as current
    this.currentSound = sound;
    this.currentId = id;
    this.stopCallback = onStop;
    
    console.log('🎵 AudioManager: Now playing:', id);
  }

  /**
   * Stop the currently playing audio
   */
  async stopCurrent() {
    if (this.currentSound) {
      console.log('🎵 AudioManager: Stopping current audio');
      try {
        await this.currentSound.pauseAsync();
        
        if (this.stopCallback) {
          await this.stopCallback();
        }
      } catch (error) {
        console.warn('AudioManager: Error stopping audio:', error);
      }
      
      this.currentSound = null;
      this.currentId = null;
      this.stopCallback = null;
    }
  }

  /**
   * Clear the current audio reference without stopping it
   * Called when an audio finishes naturally or is paused by user
   */
  clearCurrent(id: string) {
    if (this.currentId === id) {
      console.log('🎵 AudioManager: Clearing audio:', id);
      this.currentSound = null;
      this.currentId = null;
      this.stopCallback = null;
    }
  }

  /**
   * Check if a specific audio is currently playing
   */
  isPlaying(id: string): boolean {
    return this.currentId === id;
  }

  /**
   * Get the currently playing audio ID
   */
  getCurrentId(): string | null {
    return this.currentId;
  }
}

// Export singleton instance
export const audioManager = new AudioManager();

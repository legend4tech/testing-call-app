import { useLocalParticipant } from '@livekit/react-native';
import React, { useEffect, useRef, useState } from 'react';
import BarVisualizer from './BarVisualizer';
import { Colors } from '@/constants/Colors';

/**
 * Audio visualizer component that uses LiveKit to monitor local microphone audio levels
 * Must be rendered inside LiveKitRoom context
 */
const LiveKitAudioVisualizer: React.FC<{
  barCount?: number;
  height?: number;
  color?: string;
  onAudioLevelChange?: (level: number, isSpeaking: boolean) => void;
}> = ({ barCount = 5, height = 40, color = Colors.white.light, onAudioLevelChange }) => {
  let localParticipant = null;
  try {
    const result = useLocalParticipant();
    localParticipant = result?.localParticipant || null;
  } catch (error) {
    // Not inside LiveKitRoom context - gracefully handle
    console.warn('⚠️ LiveKitAudioVisualizer: Not inside LiveKitRoom context');
    localParticipant = null;
  }
  const [audioLevel, setAudioLevel] = useState(0);
  const [audioTrack, setAudioTrack] = useState<any>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!localParticipant) {
      setAudioTrack(null);
      setAudioLevel(0);
      return;
    }

    // Find microphone track
    let micPublication: any = null;
    try {
      micPublication = localParticipant.getTrackPublication('microphone');
    } catch (e) {
      // If that fails, try to find it in audioTrackPublications
      localParticipant.audioTrackPublications.forEach((pub: any) => {
        if (pub.source === 'microphone' || pub.trackName === 'microphone') {
          micPublication = pub;
        }
      });
    }

    if (micPublication && micPublication.track) {
      const track = micPublication.track;
      setAudioTrack(track);

      // Monitor audio levels using LiveKit's actual audio level monitoring
      const updateAudioLevel = async () => {
        try {
          // Check if track is active and not muted
          if (track && !track.isMuted && track.isEnabled && track.state === 'live') {
            let actualLevel = 0;
            
            // Method 1: Try to get audio level from track stats
            try {
              if (track.getStats) {
                const stats = await track.getStats();
                // Audio level might be in stats.audioLevel, stats.volume, or similar
                if (stats.audioLevel !== undefined) {
                  actualLevel = Math.min(1, Math.max(0, stats.audioLevel / 100)); // Normalize to 0-1
                } else if (stats.volume !== undefined) {
                  actualLevel = Math.min(1, Math.max(0, stats.volume / 100));
                }
              }
            } catch (statsError) {
              // Stats not available, try other methods
            }
            
            // Method 2: Use localParticipant.isSpeaking as a fallback
            if (actualLevel === 0 && localParticipant.isSpeaking) {
              // If speaking but no level, use a moderate level
              actualLevel = 0.5;
            }
            
            // Method 3: If still no level, try track.audioLevel property directly
            if (actualLevel === 0 && track.audioLevel !== undefined) {
              actualLevel = Math.min(1, Math.max(0, track.audioLevel / 100));
            }
            
            // Method 4: Use isSpeaking to create dynamic levels
            if (localParticipant.isSpeaking) {
              // Create dynamic levels based on speaking state
              // This will at least show activity when speaking
              actualLevel = actualLevel > 0 ? actualLevel : (0.4 + Math.random() * 0.4);
            }
            
            setAudioLevel(actualLevel);
            const speaking = actualLevel > 0.2 || localParticipant.isSpeaking;
            setIsSpeaking(speaking);
            onAudioLevelChange?.(actualLevel, speaking);
          } else {
            setAudioLevel(0);
            setIsSpeaking(false);
            onAudioLevelChange?.(0, false);
          }
        } catch (error) {
          console.warn('⚠️ Error reading audio level:', error);
          setAudioLevel(0);
        }
      };

      // Also listen to speaking events for immediate response
      const handleSpeakingChanged = () => {
        if (localParticipant.isSpeaking && !track.isMuted) {
          // Trigger immediate update when speaking starts
          updateAudioLevel();
        } else {
          setAudioLevel(0);
          setIsSpeaking(false);
          onAudioLevelChange?.(0, false);
        }
      };
      
      // Listen to speaking state changes
      if (localParticipant.on) {
        localParticipant.on('isSpeakingChanged', handleSpeakingChanged);
      }
      
      // Update audio level periodically (every 50ms for more responsive animation)
      intervalRef.current = setInterval(updateAudioLevel, 50);

      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
        if (localParticipant.off) {
          localParticipant.off('isSpeakingChanged', handleSpeakingChanged);
        }
      };
    } else {
      setAudioTrack(null);
      setAudioLevel(0);
      setIsSpeaking(false);
      onAudioLevelChange?.(0, false);
    }
  }, [localParticipant]);

  // Only show visualizer when there's actual audio activity
  const isActive = audioLevel > 0.1 && audioTrack && !audioTrack.isMuted;

  return (
    <BarVisualizer
      barCount={barCount}
      trackRef={audioTrack}
      isActive={isActive}
      height={height}
      color={color}
    />
  );
};

export default LiveKitAudioVisualizer;


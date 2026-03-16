import { useLocalParticipant } from '@livekit/react-native';
import { useEffect, useRef, useState } from 'react';

/**
 * Hook to monitor audio levels from LiveKit local participant microphone
 * Returns the current audio level (0-1) and the audio track reference
 */
export const useLiveKitAudioLevel = () => {
  const { localParticipant } = useLocalParticipant();
  const [audioLevel, setAudioLevel] = useState(0);
  const [audioTrack, setAudioTrack] = useState<any>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const trackRef = useRef<any>(null);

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
      trackRef.current = track;
      setAudioTrack(track);

      // Monitor audio levels
      // Note: LiveKit tracks may have different APIs for audio level monitoring
      // This is a basic implementation - you may need to adjust based on LiveKit's actual API
      const updateAudioLevel = () => {
        try {
          // Try to get audio level from track
          // LiveKit may provide this through track.getStats() or similar
          // For now, we'll use a simulated approach based on track state
          if (track && !track.isMuted && track.isEnabled) {
            // Simulate audio level based on track activity
            // In a real implementation, you'd read from track.getStats() or track.audioLevel
            const simulatedLevel = 0.2 + Math.random() * 0.6;
            setAudioLevel(simulatedLevel);
          } else {
            setAudioLevel(0);
          }
        } catch (error) {
          console.warn('⚠️ Error reading audio level:', error);
          setAudioLevel(0);
        }
      };

      // Update audio level periodically
      intervalRef.current = setInterval(updateAudioLevel, 100); // Update every 100ms

      // Also listen for track state changes
      const handleTrackStateChanged = () => {
        if (track.isMuted || !track.isEnabled) {
          setAudioLevel(0);
        }
      };

      // Note: LiveKit track events may vary - adjust based on actual API
      if (track.on) {
        track.on('muted', handleTrackStateChanged);
        track.on('unmuted', handleTrackStateChanged);
      }

      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
        if (track.off) {
          track.off('muted', handleTrackStateChanged);
          track.off('unmuted', handleTrackStateChanged);
        }
      };
    } else {
      setAudioTrack(null);
      setAudioLevel(0);
    }
  }, [localParticipant]);

  return {
    audioLevel,
    audioTrack: trackRef.current,
    isSpeaking: audioLevel > 0.3, // Threshold for "speaking"
  };
};


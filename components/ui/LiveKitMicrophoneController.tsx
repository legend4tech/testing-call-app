/**
 * LiveKitMicrophoneController Component
 * 
 * This component must be rendered inside LiveKitRoom to access LiveKit hooks.
 * It provides microphone control functionality and syncs with external state.
 */
import { useLocalParticipant } from '@livekit/react-native';
import { useEffect, useRef } from 'react';

interface LiveKitMicrophoneControllerProps {
  /**
   * External mute state - when this changes, the microphone will be toggled
   */
  isMuted: boolean;
  
  /**
   * Callback when microphone state changes in LiveKit
   */
  onMicrophoneStateChanged?: (isMuted: boolean) => void;
  
  /**
   * Enable microphone on mount
   */
  enableOnMount?: boolean;
}

export const LiveKitMicrophoneController = ({
  isMuted,
  onMicrophoneStateChanged,
  enableOnMount = true,
}: LiveKitMicrophoneControllerProps) => {
  const { localParticipant } = useLocalParticipant();
  const previousMuteState = useRef<boolean | null>(null);
  const hasEnabledOnMount = useRef(false);

  // Enable microphone on mount if requested, but respect initial mute state
  useEffect(() => {
    if (enableOnMount && localParticipant && !hasEnabledOnMount.current) {
      // Capture the current mute state to ensure we use the persisted value
      const currentMuteState = isMuted;
      
      console.log('🔍 ========== INITIALIZING MICROPHONE ON MOUNT ==========');
      console.log('🎤 Local Participant:', {
        identity: localParticipant.identity,
        sid: localParticipant.sid,
        hasAudioTracks: localParticipant.audioTrackPublications.size > 0,
        initialMuteState: currentMuteState,
      });
      
      // Always enable the microphone track first (required for LiveKit)
      // Then immediately apply the mute state to preserve user's mute preference
      localParticipant
        .setMicrophoneEnabled(true) // Always enable the track first
        .then(() => {
          console.log('✅ Microphone track enabled');
          hasEnabledOnMount.current = true;
          
          // Immediately apply the mute state after enabling
          // This ensures the mute state is preserved even if user muted before call was accepted
          return localParticipant.setMicrophoneEnabled(!currentMuteState);
        })
        .then(() => {
          console.log(`✅ Microphone ${currentMuteState ? 'muted' : 'enabled'} successfully after initialization`);
          // Update previous state to match
          previousMuteState.current = currentMuteState;
          
          // Wait a bit and check if track was actually published
          setTimeout(() => {
            let micPub: any = null;
            try {
              micPub = localParticipant.getTrackPublication('microphone');
            } catch (e) {
              localParticipant.audioTrackPublications.forEach((pub: any) => {
                if (pub.source === 'microphone' || pub.trackName === 'microphone') {
                  micPub = pub;
                }
              });
            }
            
            if (micPub) {
              console.log('✅ Microphone track found after initialization:', {
                trackSid: micPub.trackSid,
                isMuted: micPub.isMuted,
                isSubscribed: micPub.isSubscribed,
                hasTrack: !!micPub.track,
                expectedMuted: currentMuteState,
              });
            } else {
              console.error('❌ Microphone track NOT FOUND after initialization!');
            }
          }, 1000);
          
          onMicrophoneStateChanged?.(currentMuteState);
          console.log('🔍 ===========================================');
        })
        .catch((error) => {
          console.error('❌ Failed to initialize microphone on mount:', error);
          console.error('Error details:', {
            message: error.message,
            stack: error.stack,
            name: error.name,
          });
          console.log('🔍 ===========================================');
        });
    }
  }, [localParticipant, enableOnMount, onMicrophoneStateChanged, isMuted]);

  // Sync external mute state with LiveKit
  useEffect(() => {
    if (!localParticipant) {
      console.warn('⚠️ No local participant available for microphone control');
      return;
    }

    // Skip if we haven't initialized on mount yet (let the enableOnMount effect handle initial state)
    if (!hasEnabledOnMount.current) {
      console.log('⏳ Skipping sync - microphone not yet initialized on mount');
      return;
    }

    // Only update if state has changed
    if (previousMuteState.current === isMuted) {
      return;
    }

    previousMuteState.current = isMuted;

    console.log('🎤 Syncing microphone state with LiveKit:', { isMuted });

    localParticipant
      .setMicrophoneEnabled(!isMuted)
      .then(() => {
        console.log(`✅ Microphone ${isMuted ? 'muted' : 'unmuted'} successfully`);
        onMicrophoneStateChanged?.(isMuted);
      })
      .catch((error) => {
        console.error(`❌ Failed to ${isMuted ? 'mute' : 'unmute'} microphone:`, error);
        // Revert state on error
        previousMuteState.current = !isMuted;
      });
  }, [isMuted, localParticipant, onMicrophoneStateChanged]);

  // Listen to LiveKit microphone state changes
  useEffect(() => {
    if (!localParticipant) return;

    const handleTrackPublished = (publication: any) => {
      console.log('📤 Track Published Event:', {
        kind: publication.kind,
        source: publication.source,
        trackName: publication.trackName,
        trackSid: publication.trackSid,
        isMuted: publication.isMuted,
        isSubscribed: publication.isSubscribed,
      });
      
      if (publication.kind === 'audio' && (publication.source === 'microphone' || publication.trackName === 'microphone')) {
        console.log('✅ MICROPHONE TRACK PUBLISHED EVENT RECEIVED!');
        console.log('🎤 Microphone track details:', {
          trackSid: publication.trackSid,
          trackName: publication.trackName,
          source: publication.source,
          isMuted: publication.isMuted,
          isSubscribed: publication.isSubscribed,
          hasTrack: !!publication.track,
          trackState: publication.track?.state,
        });
        
        // Don't override our intended mute state - use the external isMuted prop instead
        // This ensures that if user muted before call was accepted, the mute state is preserved
        const intendedMuteState = isMuted;
        const isCurrentlyMuted = publication.isMuted;
        
        // If LiveKit's state doesn't match our intended state, sync it
        if (isCurrentlyMuted !== intendedMuteState) {
          console.log(`🔄 Syncing microphone state: LiveKit says ${isCurrentlyMuted ? 'muted' : 'unmuted'}, but we want ${intendedMuteState ? 'muted' : 'unmuted'}`);
          localParticipant.setMicrophoneEnabled(!intendedMuteState).catch((error) => {
            console.error('❌ Failed to sync microphone state after track published:', error);
          });
        }
        
        // Update previous state to match intended state
        if (previousMuteState.current !== intendedMuteState) {
          previousMuteState.current = intendedMuteState;
        }
      }
    };

    const handleTrackUnpublished = (publication: any) => {
      if (publication.kind === 'audio' && publication.source === 'microphone') {
        console.log('🔇 Microphone track unpublished');
      }
    };

    // Check current state - try different methods to get microphone track
    let micPublication: any = null;
    try {
      // Try string method first
      micPublication = localParticipant.getTrackPublication('microphone');
    } catch (e) {
      // If that fails, try to find it in audioTrackPublications
      localParticipant.audioTrackPublications.forEach((pub: any) => {
        if (pub.source === 'microphone' || pub.trackName === 'microphone') {
          micPublication = pub;
        }
      });
    }
    
    if (micPublication) {
      const currentMuted = micPublication.isMuted || false;
      const intendedMuteState = isMuted;
      
      // If LiveKit's state doesn't match our intended state, sync it
      if (currentMuted !== intendedMuteState) {
        console.log(`🔄 Initial check: LiveKit says ${currentMuted ? 'muted' : 'unmuted'}, but we want ${intendedMuteState ? 'muted' : 'unmuted'}`);
        localParticipant.setMicrophoneEnabled(!intendedMuteState).catch((error) => {
          console.error('❌ Failed to sync microphone state on initial check:', error);
        });
      }
      
      // Update previous state to match intended state
      if (previousMuteState.current !== intendedMuteState) {
        previousMuteState.current = intendedMuteState;
      }
    }

    // Listen to track events
    localParticipant.on('trackPublished', handleTrackPublished);
    localParticipant.on('trackUnpublished', handleTrackUnpublished);

    return () => {
      localParticipant.off('trackPublished', handleTrackPublished);
      localParticipant.off('trackUnpublished', handleTrackUnpublished);
    };
  }, [localParticipant, onMicrophoneStateChanged, isMuted]);

  // This component doesn't render anything
  return null;
};


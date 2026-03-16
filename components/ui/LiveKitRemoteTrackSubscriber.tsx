/**
 * LiveKitRemoteTrackSubscriber Component
 * 
 * Ensures remote participant audio tracks are automatically subscribed
 * when participants join or publish tracks.
 */
import { useParticipants } from '@livekit/react-native';
import { useEffect, useRef } from 'react';

export const LiveKitRemoteTrackSubscriber = () => {
  const participants = useParticipants();
  const subscribedTracks = useRef<Set<string>>(new Set());

  useEffect(() => {
    const cleanupFunctions: Array<() => void> = [];

    participants.forEach((participant) => {
      console.log('🔍 Checking participant for tracks:', participant.identity);
      console.log('📊 Participant track counts:', {
        audio: participant.audioTrackPublications.size,
        video: participant.videoTrackPublications.size,
      });

      // Subscribe to all audio tracks from remote participants
      participant.audioTrackPublications.forEach((publication: any) => {
        const trackKey = `${participant.identity}-${publication.trackSid}`;
        
        // Skip if already subscribed
        if (subscribedTracks.current.has(trackKey)) {
          return;
        }

        // Check if it's a microphone track
        const isMicrophone = publication.source === 'microphone' || 
                            publication.trackName === 'microphone' ||
                            publication.trackName?.includes('microphone');

        if (isMicrophone) {
          console.log('🔍 ========== SUBSCRIBING TO REMOTE MICROPHONE ==========');
          console.log('👤 Remote Participant:', participant.identity);
          console.log('🎤 Track Details:', {
            trackSid: publication.trackSid,
            trackName: publication.trackName,
            source: publication.source,
            isSubscribed: publication.isSubscribed,
            hasTrack: !!publication.track,
          });

          // Subscribe to the track if not already subscribed
          if (!publication.isSubscribed) {
            try {
              console.log('🔄 Attempting to subscribe to remote microphone track...');
              publication.setSubscribed(true);
              subscribedTracks.current.add(trackKey);
              console.log('✅ Subscription request sent for remote microphone track');
              
              // Check after a short delay if subscription succeeded
              setTimeout(() => {
                if (publication.isSubscribed && publication.track) {
                  console.log('✅ Remote microphone track successfully subscribed!');
                  console.log('🎧 Track state:', {
                    trackSid: publication.track.sid,
                    isMuted: publication.track.isMuted,
                    isEnabled: publication.track.isEnabled,
                    state: publication.track.state,
                  });
                } else {
                  console.warn('⚠️ Remote microphone track subscription may have failed', {
                    isSubscribed: publication.isSubscribed,
                    hasTrack: !!publication.track,
                  });
                }
              }, 500);
            } catch (error) {
              console.error('❌ Failed to subscribe to remote microphone track:', error);
            }
          } else {
            console.log('✅ Remote microphone track already subscribed');
            subscribedTracks.current.add(trackKey);
          }
          
          console.log('🔍 ===========================================');
        }
      });

      // Listen for new track publications
      const handleTrackPublished = (publication: any) => {
        console.log('📥 Track Published Event:', {
          participant: participant.identity,
          kind: publication.kind,
          source: publication.source,
          trackName: publication.trackName,
          trackSid: publication.trackSid,
        });

        if (publication.kind === 'audio') {
          const isMicrophone = publication.source === 'microphone' || 
                              publication.trackName === 'microphone' ||
                              publication.trackName?.includes('microphone');
          
          if (isMicrophone) {
            const trackKey = `${participant.identity}-${publication.trackSid}`;
            
            if (!subscribedTracks.current.has(trackKey)) {
              console.log('📥 New remote microphone track published, subscribing...');
              try {
                publication.setSubscribed(true);
                subscribedTracks.current.add(trackKey);
                console.log('✅ Subscribed to newly published remote microphone track');
                
                // Verify subscription after delay
                setTimeout(() => {
                  if (publication.isSubscribed && publication.track) {
                    console.log('✅ Verified: Remote microphone track is subscribed and has track');
                  } else {
                    console.warn('⚠️ Subscription verification failed', {
                      isSubscribed: publication.isSubscribed,
                      hasTrack: !!publication.track,
                    });
                  }
                }, 500);
              } catch (error) {
                console.error('❌ Failed to subscribe to newly published track:', error);
              }
            } else {
              console.log('ℹ️ Track already in subscribed list');
            }
          }
        }
      };

      // Also listen for participant connection to check existing tracks
      const handleParticipantConnected = () => {
        console.log('👤 Participant connected, checking for existing tracks:', participant.identity);
        // Re-check all tracks when participant connects
        participant.audioTrackPublications.forEach((publication: any) => {
          const isMicrophone = publication.source === 'microphone' || 
                              publication.trackName === 'microphone' ||
                              publication.trackName?.includes('microphone');
          
          if (isMicrophone && !publication.isSubscribed) {
            const trackKey = `${participant.identity}-${publication.trackSid}`;
            if (!subscribedTracks.current.has(trackKey)) {
              console.log('🔄 Found existing unsubscribed microphone track, subscribing...');
              try {
                publication.setSubscribed(true);
                subscribedTracks.current.add(trackKey);
                console.log('✅ Subscribed to existing remote microphone track');
              } catch (error) {
                console.error('❌ Failed to subscribe to existing track:', error);
              }
            }
          }
        });
      };

      participant.on('trackPublished', handleTrackPublished);
      participant.on('trackSubscribed', (track: any, publication: any) => {
        if (track.kind === 'audio' && (publication.source === 'microphone' || publication.trackName === 'microphone')) {
          console.log('✅ Remote microphone track subscription confirmed:', {
            participant: participant.identity,
            trackSid: track.sid,
          });
        }
      });

      cleanupFunctions.push(() => {
        participant.off('trackPublished', handleTrackPublished);
      });
    });

    // Periodic check for any missed tracks (every 2 seconds)
    const intervalId = setInterval(() => {
      participants.forEach((participant) => {
        participant.audioTrackPublications.forEach((publication: any) => {
          const isMicrophone = publication.source === 'microphone' || 
                              publication.trackName === 'microphone' ||
                              publication.trackName?.includes('microphone');
          
          if (isMicrophone && !publication.isSubscribed) {
            const trackKey = `${participant.identity}-${publication.trackSid}`;
            if (!subscribedTracks.current.has(trackKey)) {
              console.log('🔄 Periodic check: Found unsubscribed microphone track, subscribing...');
              try {
                publication.setSubscribed(true);
                subscribedTracks.current.add(trackKey);
                console.log('✅ Periodic subscription successful');
              } catch (error) {
                console.error('❌ Periodic subscription failed:', error);
              }
            }
          }
        });
      });
    }, 2000);

    return () => {
      cleanupFunctions.forEach(cleanup => cleanup());
      clearInterval(intervalId);
    };
  }, [participants]);

  return null;
};


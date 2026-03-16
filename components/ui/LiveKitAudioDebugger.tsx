/**
 * LiveKitAudioDebugger Component
 * 
 * Comprehensive audio debugging component that logs all audio-related events
 * for both local and remote participants.
 */
import { useLocalParticipant, useParticipants } from '@livekit/react-native';
import { useEffect, useRef } from 'react';

export const LiveKitAudioDebugger = () => {
  const { localParticipant } = useLocalParticipant();
  const participants = useParticipants();
  const loggedParticipants = useRef<Set<string>>(new Set());

  // Log room connection state
  useEffect(() => {
    if (localParticipant) {
      console.log('🔍 ========== ROOM CONNECTION DEBUG ==========');
      console.log('📡 Connection Info:', {
        localParticipantIdentity: localParticipant.identity,
        localParticipantSid: localParticipant.sid,
        remoteParticipantsCount: participants.length,
      });
      console.log('🔍 ===========================================');
    }
  }, [localParticipant, participants.length]);

  // Log local participant microphone state
  useEffect(() => {
    if (!localParticipant) {
      console.log('⚠️ No local participant available');
      return;
    }

    console.log('🔍 ========== LOCAL PARTICIPANT DEBUG ==========');
    console.log('👤 Local Participant:', {
      identity: localParticipant.identity,
      sid: localParticipant.sid,
      isSpeaking: localParticipant.isSpeaking,
      connectionQuality: localParticipant.connectionQuality,
    });

    // Log all audio track publications
    console.log('🎤 Audio Track Publications:', {
      count: localParticipant.audioTrackPublications.size,
      tracks: Array.from(localParticipant.audioTrackPublications.values() as any).map((pub: any) => ({
        trackSid: pub.trackSid,
        trackName: pub.trackName,
        source: pub.source,
        kind: pub.kind,
        isMuted: pub.isMuted,
        isSubscribed: pub.isSubscribed,
        isEnabled: pub.track?.isMuted === false,
      })),
    });

    // Check for microphone track specifically
    let micPublication: any = null;
    // Try to find microphone track in audioTrackPublications
    localParticipant.audioTrackPublications.forEach((pub: any) => {
      if (pub.source === 'microphone' || pub.trackName === 'microphone' || pub.trackName?.includes('microphone')) {
        micPublication = pub;
      }
    });

    if (micPublication) {
      console.log('🎤 MICROPHONE TRACK DETAILS:', {
        trackSid: micPublication.trackSid,
        trackName: micPublication.trackName,
        source: micPublication.source,
        isMuted: micPublication.isMuted,
        isSubscribed: micPublication.isSubscribed,
        hasTrack: !!micPublication.track,
        trackState: micPublication.track?.state,
        trackKind: micPublication.track?.kind,
        trackMuted: micPublication.track?.isMuted,
        trackEnabled: micPublication.track?.isEnabled,
      });
    } else {
      // console.error('❌ NO MICROPHONE TRACK FOUND!');
      console.log('Available audio tracks:', Array.from(localParticipant.audioTrackPublications.keys()));
    }

    console.log('🔍 ===========================================');

    // Listen to track publication events
    const handleTrackPublished = (publication: any) => {
      console.log('📤 LOCAL TRACK PUBLISHED:', {
        trackSid: publication.trackSid,
        trackName: publication.trackName,
        source: publication.source,
        kind: publication.kind,
        isMuted: publication.isMuted,
        isSubscribed: publication.isSubscribed,
      });

      if (publication.kind === 'audio' && (publication.source === 'microphone' || publication.trackName === 'microphone')) {
        console.log('✅ MICROPHONE TRACK PUBLISHED SUCCESSFULLY!');
        console.log('🎤 Microphone track details:', {
          trackSid: publication.trackSid,
          isMuted: publication.isMuted,
          isSubscribed: publication.isSubscribed,
          hasTrack: !!publication.track,
        });
      }
    };

    const handleTrackUnpublished = (publication: any) => {
      console.log('📤 LOCAL TRACK UNPUBLISHED:', {
        trackSid: publication.trackSid,
        trackName: publication.trackName,
        source: publication.source,
        kind: publication.kind,
      });
    };

    localParticipant.on('trackPublished', handleTrackPublished);
    localParticipant.on('trackUnpublished', handleTrackUnpublished);

    return () => {
      localParticipant.off('trackPublished', handleTrackPublished);
      localParticipant.off('trackUnpublished', handleTrackUnpublished);
    };
  }, [localParticipant]);

  // Log remote participants and their audio tracks
  useEffect(() => {
    if (!localParticipant) return;

    participants.forEach((participant) => {
      const participantId = participant.identity || participant.sid;
      
      // Only log each participant once unless they're new
      if (loggedParticipants.current.has(participantId)) {
        return;
      }

      console.log('🔍 ========== REMOTE PARTICIPANT DEBUG ==========');
      console.log('👤 Remote Participant:', {
        identity: participant.identity,
        sid: participant.sid,
        isSpeaking: participant.isSpeaking,
        connectionQuality: participant.connectionQuality,
      });

      // Log all audio track publications from remote participant
      console.log('🎧 Remote Audio Track Publications:', {
        count: participant.audioTrackPublications.size,
        tracks: Array.from(participant.audioTrackPublications.values() as any).map((pub: any) => ({
          trackSid: pub.trackSid,
          trackName: pub.trackName,
          source: pub.source,
          kind: pub.kind,
          isMuted: pub.isMuted,
          isSubscribed: pub.isSubscribed,
          hasTrack: !!pub.track,
        })),
      });

      // Check for microphone track from remote participant
      let remoteMicPublication: any = null;
      participant.audioTrackPublications.forEach((pub: any) => {
        if (pub.source === 'microphone' || pub.trackName === 'microphone' || pub.trackName?.includes('microphone')) {
          remoteMicPublication = pub;
        }
      });

      if (remoteMicPublication) {
        // console.log('🎧 REMOTE MICROPHONE TRACK DETAILS:', {
        //   trackSid: remoteMicPublication.trackSid,
        //   trackName: remoteMicPublication.trackName,
        //   source: remoteMicPublication.source,
        //   isMuted: remoteMicPublication.isMuted,
        //   isSubscribed: remoteMicPublication.isSubscribed,
        //   hasTrack: !!remoteMicPublication.track,
        //   trackState: remoteMicPublication.track?.state,
        //   trackKind: remoteMicPublication.track?.kind,
        // });

        if (remoteMicPublication.isSubscribed && remoteMicPublication.track) {
          console.log('✅ REMOTE MICROPHONE TRACK IS SUBSCRIBED AND AVAILABLE!');
        } else {
          console.warn('⚠️ REMOTE MICROPHONE TRACK NOT SUBSCRIBED OR NO TRACK!', {
            isSubscribed: remoteMicPublication.isSubscribed,
            hasTrack: !!remoteMicPublication.track,
          });
          
          // Try to subscribe if not subscribed
          if (!remoteMicPublication.isSubscribed) {
            console.log('🔄 Attempting to subscribe to remote microphone track...');
            try {
              remoteMicPublication.setSubscribed(true);
              console.log('✅ Subscription request sent');
            } catch (error) {
              console.error('❌ Failed to subscribe to remote microphone:', error);
            }
          }
        }
      } else {
        console.warn('⚠️ NO REMOTE MICROPHONE TRACK FOUND!');
        console.log('🔍 Available remote tracks:', Array.from(participant.audioTrackPublications.keys()));
        
        // Check if participant has any tracks at all
        console.log('🔍 All remote track publications:', {
          audio: participant.audioTrackPublications.size,
          video: participant.videoTrackPublications.size,
        });
      }

      console.log('🔍 ===========================================');

      loggedParticipants.current.add(participantId);
    });
  }, [participants, localParticipant]);

  // Periodic status check
  useEffect(() => {
    if (!localParticipant) return;

    const interval = setInterval(() => {
      // console.log('🔍 ========== PERIODIC AUDIO STATUS CHECK ==========');
      
      // Local microphone status
      let micPub: any = null;
      localParticipant.audioTrackPublications.forEach((pub: any) => {
        if (pub.source === 'microphone' || pub.trackName === 'microphone' || pub.trackName?.includes('microphone')) {
          micPub = pub;
        }
      });

      if (micPub) {
        // console.log('🎤 Local Microphone:', {
        //   published: true,
        //   isMuted: micPub.isMuted,
        //   isSubscribed: micPub.isSubscribed,
        //   hasTrack: !!micPub.track,
        //   trackState: micPub.track?.state,
        // });
      } else {
        // console.error('❌ Local Microphone: NOT PUBLISHED');
      }

      // Remote participants microphone status
      participants.forEach((participant) => {
        let remoteMicPub: any = null;
        participant.audioTrackPublications.forEach((pub: any) => {
          if (pub.source === 'microphone' || pub.trackName === 'microphone' || pub.trackName?.includes('microphone')) {
            remoteMicPub = pub;
          }
        });

        if (remoteMicPub) {
          console.log(`🎧 Remote Microphone (${participant.identity}):`, {
            published: true,
            isMuted: remoteMicPub.isMuted,
            isSubscribed: remoteMicPub.isSubscribed,
            hasTrack: !!remoteMicPub.track,
            trackState: remoteMicPub.track?.state,
          });
        } else {
          console.warn(`⚠️ Remote Microphone (${participant.identity}): NOT PUBLISHED`);
        }
      });

      console.log('🔍 ===========================================');
    }, 5000); // Check every 5 seconds

    return () => clearInterval(interval);
  }, [localParticipant, participants]);

  return null;
};


/**
 * CallEventHandler Component
 * 
 * Global event handler for WebSocket call events
 * Handles navigation between call screens based on call status
 * Must be rendered at the root level (in _layout.tsx) to listen to all events
 */
import { useCall } from '@/contexts/CallContext';
import EventBus from '@/helpers/utils/eventBus';
import { RootState } from '@/redux/store';
import { callLogsDB } from '@/services/database/callLogsDatabase';
import { setCallData } from '@/redux/reducers/callSlice';
import { usePathname, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

interface IncomingCallPayload {
  type?: string;
  caller_id: string;
  call_type: 'audio' | 'video';
  channel_id: string;
  status?: string; // "ringing", "accepted", etc.
  token?: string | null;
  caller_name?: string;
  caller_full_name?: string;
  caller_profile_image_url?: string | null;
  call_request?: string | null;
  store_id?: string | null;
}

interface CallStartedPayload {
  channel_id: string;
  token?: string;
  status?: string;
  store_id?: string;
  callee_profiles?: {
    user_id: string;
    name: string;
    full_name: string;
    profile_image_url?: string;
    store_id?: string;
  }[];
}

const CallEventHandler = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { callActive, endCall, setCallStartTime } = useCall();
  const callReduxState = useSelector((state: RootState) => state.call); // Get call state from Redux
  const userInfo = useSelector((state: RootState) => state.user.userInfo);
  const dispatch = useDispatch();

  useEffect(() => {
    // Log when component mounts to verify it's listening
    // console.log('📲 [CallEventHandler] Component mounted, listening for incoming_call events');
    // console.log('📲 [CallEventHandler] Current user ID:', userInfo?.id);
    
    /**
     * Handle incoming_call event
     * This is received by the CALLEE (person being called)
     * Server sends: { type: 'incoming_call', data: { caller_id, call_type, channel_id, token? } }
     * Note: token may not be present initially when status is "ringing"
     */
    const handleIncomingCall = (callData: IncomingCallPayload | any) => {
      // console.log('📲 [CallEventHandler] Incoming call event received:', JSON.stringify(callData, null, 2));
      // console.log('📲 [CallEventHandler] Current user ID:', userInfo?.id);

      // Extract data - server sends data at root level with type field
      // Format: { type: "IncomingCall", caller_id, caller_name, channel_id, status, ... }
      // If nested in data property, use that; otherwise use the object directly
      const callInfo = callData?.data || callData;

      // console.log('📲 [CallEventHandler] Extracted call info:', JSON.stringify(callInfo, null, 2));
      // console.log('📲 [CallEventHandler] Caller ID:', callInfo.caller_id);
      // console.log('📲 [CallEventHandler] Current user ID:', userInfo?.id);
      // console.log('📲 [CallEventHandler] Is current user the caller?', callInfo.caller_id === userInfo?.id);

      // CRITICAL: Only handle incoming_call if current user is NOT the caller
      // If caller_id matches current user, this is a mistake - caller should receive call_started, not incoming_call
      if (callInfo.caller_id && userInfo?.id && callInfo.caller_id === userInfo.id) {
        // console.error('❌ [CallEventHandler] BLOCKED: incoming_call event received by CALLER instead of RECEIVER!');
        // console.error('❌ [CallEventHandler] This is a backend bug - IncomingCall should only be sent to the receiver, not the caller.');
        // console.error('❌ [CallEventHandler] Caller should receive CallStarted, receiver should receive IncomingCall.');
        return;
      }

      // Prevent handling if already in a call
      if (callActive || pathname.includes('/CallInProgress')) {
        // console.warn('⚠️ Already in call. Ignoring incoming_call event.');
        return;
      }

      // Only require channel_id - token is optional and may come later
      if (!callInfo.channel_id) {
        // console.error('❌ Invalid incoming_call data: missing channel_id', callInfo);
        return;
      }

      // Note: Ringtone will be started by useSystemRingtone hook in IncomingCall screen
      // We don't start it here to avoid conflicts - let the hook handle it
      // console.log('📲 Incoming call - ringtone will start in IncomingCall screen');

      // Store caller info in Redux for later use (e.g., saving call logs)
      // According to call.md, IncomingCall includes store_id for store calls
      if (callInfo.caller_id) {
        dispatch(setCallData({
          otherParticipant: {
            user_id: callInfo.caller_id,
            name: callInfo.caller_name,
            full_name: callInfo.caller_full_name,
            profile_image_url: callInfo.caller_profile_image_url,
          },
          displayParticipantName: callInfo.caller_full_name || callInfo.caller_name || 'Unknown',
          channel_id: callInfo.channel_id,
          callStatus: 'ringing', // Set status to ringing for incoming call
          ...(callInfo.store_id && { store_id: callInfo.store_id }), // Store store_id from IncomingCall message
        }));
      } else {
        // Even without caller info, set call status to ringing
        dispatch(setCallData({
          channel_id: callInfo.channel_id,
          callStatus: 'ringing',
          ...(callInfo.store_id && { store_id: callInfo.store_id }), // Store store_id even without caller info
        }));
      }
      // Get call_ui_type from Redux (stored when call was initiated)
      const callUiType = callReduxState.call_ui_type || 'store'; // Default to 'store' if not set

      router.push({
        pathname: "/(call)/IncomingCall",
        params: {
          channel_id: callInfo.channel_id,
          ...(callInfo.token && { token: callInfo.token }),
          caller_id: callInfo.caller_id || '',
          call_type: callInfo.call_type || 'audio',
          call_ui_type: callUiType, // Pass UI type for rendering
          ...(callInfo.caller_name && { caller_name: callInfo.caller_name }),
          ...(callInfo.call_request && { call_request: callInfo.call_request }),
          ...(callInfo.caller_full_name && { caller_full_name: callInfo.caller_full_name }),
          ...(callInfo.caller_profile_image_url && { caller_profile_image_url: callInfo.caller_profile_image_url }),
          ...(callInfo.store_id && { store_id: callInfo.store_id }),
          ...(callInfo.status && { status: callInfo.status }),
        },
      });
    };

    /**
     * Handle call_started event
     * This is received by the CALLER (person who initiated the call)
     * Server sends: { type: 'call_started', data: { channel_id, token?, status? } }
     * Note: token may not be present initially when status is "ringing"
     */
    const handleCallStarted = async (callData: CallStartedPayload | any) => {
      // console.log('📞 [CallEventHandler] Call started event received:', JSON.stringify(callData, null, 2));
      // console.log('📞 [CallEventHandler] Current user ID:', userInfo?.id);

      // Extract data - handle both new format (data.data) and old format
      const callInfo = callData?.data || callData;
      
      // CRITICAL: Only handle call_started if current user is the CALLER
      // Check if any callee_profile matches current user - if so, this user is the RECEIVER, not the caller
      const calleeProfiles = callInfo?.callee_profiles || [];
      const isReceiver = calleeProfiles.some((profile: any) => profile.user_id === userInfo?.id);
      
      // DIAGNOSTIC: Log callee profiles to help debug missing IncomingCall events
      if (calleeProfiles.length > 0) {
        // console.log('📞 [CallEventHandler] ⚠️ DIAGNOSTIC: CallStarted received with callee_profiles:', calleeProfiles);
        // console.log('📞 [CallEventHandler] ⚠️ DIAGNOSTIC: Backend should send IncomingCall to these user_ids:', calleeProfiles.map((p: any) => p.user_id));
        // console.log('📞 [CallEventHandler] ⚠️ DIAGNOSTIC: If callees are not receiving IncomingCall, this is a BACKEND BUG');
      }
      
      if (isReceiver) {
        // console.error('❌ [CallEventHandler] BLOCKED: call_started event received by RECEIVER instead of CALLER!');
        // console.error('❌ [CallEventHandler] Receiver should receive IncomingCall, not CallStarted.');
        // console.error('❌ [CallEventHandler] This is a backend bug - CallStarted should only be sent to the caller.');
        return;
      }

      // Prevent handling if already in a call
      // Allow navigation from BeforeYouCall or if not on CallInProgress
      if (callActive || (pathname.includes('/CallInProgress') && !pathname.includes('/BeforeYouCall') && !pathname.includes('/CallRequest'))) {
        // console.warn('⚠️ Already in call. Ignoring call_started event.');
        return;
      }
      
      // If we're already on CallRequest (navigated optimistically from BeforeYouCall),
      // just update Redux state - CallRequest component will handle the channel_id update
      if (pathname.includes('/CallRequest')) {
        // console.log('📞 Already on CallRequest, CallRequest component will handle channel_id update');
        const calleeProfiles = callInfo?.callee_profiles || [];
        const calleeProfile = calleeProfiles.length > 0 ? calleeProfiles[0] : null;
        if (calleeProfile && callInfo?.channel_id) {
          const calleeStoreId = (calleeProfile as any).store_id ?? callInfo.store_id;
          dispatch(setCallData({
            otherParticipant: {
              user_id: calleeProfile.user_id,
              name: calleeProfile.name,
              full_name: calleeProfile.full_name,
              profile_image_url: calleeProfile.profile_image_url,
              ...(calleeStoreId && { store_id: calleeStoreId }),
            },
            displayParticipantName: calleeProfile.full_name || calleeProfile.name || 'Unknown',
            channel_id: callInfo.channel_id,
            callStatus: 'ringing',
            originalCalleeInfo: {
              user_id: calleeProfile.user_id,
              name: calleeProfile.name,
              full_name: calleeProfile.full_name,
              profile_image_url: calleeProfile.profile_image_url,
              ...(calleeStoreId && { store_id: calleeStoreId }),
            },
            ...(calleeStoreId && { store_id: calleeStoreId }),
          }));
        } else if (callInfo?.channel_id) {
          dispatch(setCallData({
            channel_id: callInfo.channel_id,
            callStatus: 'ringing',
          }));
        }
        return; // Don't navigate, CallRequest will update itself via its listener
      }

      // Only require channel_id - token is optional and may come later
      if (!callInfo.channel_id) {
        console.error('❌ Invalid call_started data: missing channel_id', callInfo);
        return;
      }

      // Extract callee profile from callee_profiles array (first callee if multiple)
      // Note: calleeProfiles was already declared above for the receiver check
      const calleeProfile = calleeProfiles.length > 0 ? calleeProfiles[0] : null;

      // console.log('📸 Callee profiles in call_started:', calleeProfiles);
      // console.log('👤 Callee profile to display:', calleeProfile);

      // Store callee info in Redux for later use (e.g., saving call logs, CallRatings)
      // IMPORTANT: Store original callee info and store_id so CallRatings can show store review (callee = store owner)
      if (calleeProfile) {
        const calleeStoreId = (calleeProfile as any).store_id ?? callInfo.store_id;
        dispatch(setCallData({
          otherParticipant: {
            user_id: calleeProfile.user_id,
            name: calleeProfile.name,
            full_name: calleeProfile.full_name,
            profile_image_url: calleeProfile.profile_image_url,
            ...(calleeStoreId && { store_id: calleeStoreId }),
          },
          displayParticipantName: calleeProfile.full_name || calleeProfile.name || 'Unknown',
          channel_id: callInfo.channel_id,
          callStatus: 'ringing', // Set status to ringing when call is initiated
          // Store original callee info (store name/logo for store calls) - preserve for call logs
          originalCalleeInfo: {
            user_id: calleeProfile.user_id,
            name: calleeProfile.name,
            full_name: calleeProfile.full_name,
            profile_image_url: calleeProfile.profile_image_url,
            ...(calleeStoreId && { store_id: calleeStoreId }),
          },
          ...(calleeStoreId && { store_id: calleeStoreId }), // For CallRatings (caller called a store)
        }));
      } else {
        // Even without callee profile, set call status to ringing
        dispatch(setCallData({
          channel_id: callInfo.channel_id,
          callStatus: 'ringing',
        }));
      }

      // Navigate to call request screen (shows "Ringing..." to caller)
      // Token is optional - it may be provided later when call is accepted
      router.replace({
        pathname: "/(buy)/CallRequest",
        params: {
          channel_id: callInfo.channel_id,
          ...(callInfo.token && { token: callInfo.token }), // Only include token if present
          // Pass callee profile information
          ...(calleeProfile?.name && { callee_name: calleeProfile.name }),
          ...(callInfo?.call_request && { call_request: callInfo.call_request }),
          ...(calleeProfile?.full_name && { callee_full_name: calleeProfile.full_name }),
          ...(calleeProfile?.profile_image_url && { callee_profile_image_url: calleeProfile.profile_image_url }),
        },
      });
    };

    /**
     * Handle call_ended event
     * Server sends: { type: 'call_ended', data: { channel_id, ended_by } }
     * This is triggered when the other participant ends the call or when call times out
     */
    const handleCallEnded = async (callData: any) => {
      console.log('📴 Call ended event received:', callData);

      // Extract data - handle both new format (data.data) and old format
      const endedData = callData?.data || callData;
      const channelId = endedData?.channel_id || callData?.channel_id;
      const endedBy = endedData?.ended_by || callData?.ended_by;
      
      // Clear call status when call ends
      dispatch(setCallData({
        callStatus: null,
      }));

      // Save call log for unanswered/timeout calls
      // Only save if call was in ringing state (not already in CallInProgress)
      if (userInfo?.id && channelId && !pathname.includes('/CallInProgress')) {
        try {
          // Get participant info from Redux state (stored when call_started or incoming_call was received)
          // IMPORTANT: Use originalCalleeInfo (store info) for outgoing calls, not otherParticipant (owner info)
          const { otherParticipant, displayParticipantName, originalCalleeInfo } = callReduxState;
          
          let participantId: string | null = null;
          let participantName: string = 'Unknown';
          let participantFullName: string | undefined;
          let participantImage: string | undefined;
          let callType: 'incoming' | 'outgoing' = 'outgoing';

          // Check if we're on CallRequest screen (caller) or IncomingCall screen (callee)
          if (pathname.includes('/CallRequest')) {
            // Caller side - use originalCalleeInfo (store info) if available, otherwise otherParticipant
            callType = 'outgoing';
            const logParticipant = originalCalleeInfo || otherParticipant;
            if (logParticipant?.user_id) {
              participantId = logParticipant.user_id;
              participantName = logParticipant.name || displayParticipantName || 'Unknown';
              participantFullName = logParticipant.full_name;
              participantImage = logParticipant.profile_image_url;
            }
          } else if (pathname.includes('/IncomingCall')) {
            // Callee side - use caller info from Redux (should be stored from incoming_call)
            callType = 'incoming';
            if (otherParticipant?.user_id) {
              participantId = otherParticipant.user_id;
              participantName = otherParticipant.name || displayParticipantName || 'Unknown';
              participantFullName = otherParticipant.full_name;
              participantImage = otherParticipant.profile_image_url;
            }
          }

          // If we have participant info, save the call log
          // Determine call status: 'timeout' if ended_by is 'system', otherwise 'missed'
          const callStatus: 'missed' | 'timeout' = endedBy === 'system' ? 'timeout' : 'missed';
          
          if (participantId) {
            await callLogsDB.saveCallLog({
              user_id: userInfo.id,
              participant_id: participantId,
              participant_name: participantName,
              participant_full_name: participantFullName,
              participant_image_url: participantImage,
              call_type: callType,
              call_duration: 0, // Unanswered/timeout call has 0 duration
              call_status: callStatus, // 'missed' or 'timeout'
              channel_id: channelId,
              timestamp: Date.now(),
            });
            console.log(`✅ ${callStatus === 'timeout' ? 'Timeout' : 'Missed'} call log saved (${callType}) with ${originalCalleeInfo ? 'store info' : 'participant info'}`);
          } else {
            // Expected when call is rejected before connection (e.g. user offline) - no participant info yet
            if (__DEV__) {
              console.log('ℹ️ Call ended before connection, skipping call log (expected when call is rejected)');
            }
          }
        } catch (error) {
          console.error('❌ Failed to save call log for ended call:', error);
        }
      }

      // Clear call status when call ends
      dispatch(setCallData({
        callStatus: null,
      }));

      // End LiveKit connection if active
      if (callActive) {
        console.log('📴 Ending LiveKit call due to call_ended event');
        endCall();
      }

      // Navigate away from any call screen - use replace to prevent back navigation
      if (pathname.includes('/CallInProgress') || pathname.includes('/CallRequest') || pathname.includes('/IncomingCall')) {
        console.log('📴 Navigating away from call screen (call_ended)');
        // Use replace instead of back to ensure screen is removed
        router.replace('/(tabs)/Home');
      }
    };

    /**
     * Handle call_status_updated event
     * Server sends: { type: 'call_status_updated', data: { channel_id, status, token?, participant_profiles? } }
     * Status can be: 'ringing', 'accepted', 'declined', 'ended'
     */
    const handleCallStatusUpdated = async (callData: any) => {
      console.log('📊 Call status updated:', callData);

      // Extract data - handle both new format (data.data) and old format (direct)
      const statusData = callData?.data || callData;
      const status = statusData?.status || callData?.status;
      const channelId = statusData?.channel_id || callData?.channel_id;
      const token = statusData?.token || callData?.token;

      if (!channelId) {
        console.error('❌ Invalid call_status_updated data: missing channel_id', statusData);
        return;
      }

      if (status === 'declined') {
        // Call was declined by the other participant (callee)
        // According to websocket.md: backend sends call_status_updated with status 'declined' to all participants
        // console.log('❌ Call declined by callee via call_status_updated');

        // Save call log for declined call (0 duration) for both caller and callee
        if (userInfo?.id && channelId) {
          try {
            // Extract caller and callee info from statusData
            const callerId = statusData?.caller_id || statusData?.participant_profiles?.[0]?.user_id;
            const callerName = statusData?.caller_name || statusData?.participant_profiles?.[0]?.name || 'Unknown';
            const callerFullName = statusData?.caller_full_name || statusData?.participant_profiles?.[0]?.full_name;
            const callerImage = statusData?.caller_profile_image_url || statusData?.participant_profiles?.[0]?.profile_image_url;
            
            // Extract callee info from participant_profiles (the one that's not the caller)
            const participantProfiles = statusData?.participant_profiles || [];
            const calleeProfile = participantProfiles.find((p: any) => p.user_id !== callerId) || participantProfiles[0];
            const calleeId = calleeProfile?.user_id;
            const calleeName = calleeProfile?.name || statusData?.callee_name || 'Unknown';
            const calleeFullName = calleeProfile?.full_name || statusData?.callee_full_name;
            const calleeImage = calleeProfile?.profile_image_url || statusData?.callee_profile_image_url;
            
            // Determine if current user is the caller or callee
            const isCaller = userInfo.id === callerId;
            
            if (isCaller && calleeId) {
              // Current user is the caller - save outgoing call log (missed call - declined by callee)
              await callLogsDB.saveCallLog({
                user_id: userInfo.id,
                participant_id: calleeId,
                participant_name: calleeName,
                participant_full_name: calleeFullName,
                participant_image_url: calleeImage,
                call_type: 'outgoing',
                call_duration: 0, // Declined call has 0 duration
                call_status: 'missed', // Declined by callee = missed for caller
                channel_id: channelId,
                timestamp: Date.now(),
              });
              console.log('✅ Missed call log saved (outgoing - declined by callee)');
            } else if (!isCaller && callerId) {
              // Current user is the callee - save incoming call log (missed call - they refused to pick)
              await callLogsDB.saveCallLog({
                user_id: userInfo.id,
                participant_id: callerId,
                participant_name: callerName,
                participant_full_name: callerFullName,
                participant_image_url: callerImage,
                call_type: 'incoming',
                call_duration: 0, // Declined call has 0 duration
                call_status: 'missed', // They refused to pick = missed call
                channel_id: channelId,
                timestamp: Date.now(),
              });
              console.log('✅ Missed call log saved (incoming - refused to pick)');
            } else {
              console.warn('⚠️ Could not determine caller/callee for declined call log');
            }
          } catch (error) {
            console.error('❌ Failed to save declined call log:', error);
          }
        }

        // Clear call status when call is declined
        dispatch(setCallData({
          callStatus: null,
        }));

        // End LiveKit connection if active
        if (callActive) {
          console.log('📴 Ending LiveKit call due to decline');
          endCall();
        }

        // Navigate away from call screens - use replace to ensure screen is removed
        if (pathname.includes('/CallInProgress') || pathname.includes('/CallRequest') || pathname.includes('/IncomingCall')) {
          console.log('📴 Navigating away from call screen (declined by callee)');
          router.replace('/(tabs)/Home');
        }
      } else if (status === 'ended') {
        // Call was ended by the other participant
        console.log('📴 Call ended by other participant via call_status_updated');

        // Clear call status when call is ended
        dispatch(setCallData({
          callStatus: null,
        }));

        // End LiveKit connection if active
        if (callActive) {
          console.log('📴 Ending LiveKit call due to remote end');
          endCall();
        }

        // Navigate away from any call screen - use replace to prevent back navigation
        if (pathname.includes('/CallInProgress') || pathname.includes('/CallRequest') || pathname.includes('/IncomingCall')) {
          // console.log('📴 Navigating away from call screen (call_status_updated)');
          // Use replace instead of back to ensure screen is removed
          router.replace('/(tabs)/Home');
        }
      } else if (status === 'accepted') {
        if (!channelId) {
          console.error('❌ Invalid call_status_updated data: missing channel_id', statusData);
          return;
        }

        // Extract server timestamp if available (started_at, accepted_at, or timestamp)
        const serverTimestamp = statusData?.started_at ||
          statusData?.accepted_at ||
          statusData?.timestamp ||
          statusData?.created_at;

        if (serverTimestamp) {
          // Convert to milliseconds if it's in seconds
          const timestampMs = typeof serverTimestamp === 'number'
            ? (serverTimestamp < 10000000000 ? serverTimestamp * 1000 : serverTimestamp)
            : new Date(serverTimestamp).getTime();

          console.log('⏰ Server timestamp received:', new Date(timestampMs).toISOString());
          setCallStartTime(timestampMs);
        } else {
          // Fallback: use current time (will be updated when LiveKit connects)
          console.log('⚠️ No server timestamp in call_status_updated, using client time as fallback');
          setCallStartTime(Date.now());
        }

        // Determine if this is an incoming call (callee) or outgoing call (caller)
        const isIncomingCall = pathname.includes('/IncomingCall');
        const isCallRequest = pathname.includes('/CallRequest');

        // Only auto-navigate if:
        // 1. We're on CallRequest (caller side - call was accepted by callee)
        // Don't navigate if we're on IncomingCall - let the user manually accept first
        // The IncomingCall component will handle navigation after the user clicks Accept
        const shouldNavigate = isCallRequest;

        if (!shouldNavigate) {
          // console.log('⏸️ Skipping auto-navigation - user is on IncomingCall screen, waiting for manual accept');
          // console.log('📊 Navigation check:', {
          //   isIncomingCall,
          //   isCallRequest,
          //   hasToken: !!token,
          //   shouldNavigate,
          // });
          return;
        }

        // Update call status to 'answered' when call is accepted
        dispatch(setCallData({
          callStatus: 'answered',
          ...(token && { token }),
        }));

        // Dismiss all modals/screens and navigate to CallInProgress
        // This removes CallRequest/IncomingCall from the navigation stack
        // console.log('✅ Call accepted, dismissing all and navigating to CallInProgress');
        // console.log('📸 CallAccepted data with participant_profiles:', statusData);

        // router.dismissAll();
        router.replace({
          pathname: "/(buy)/CallInProgress",
          params: {
            callData: JSON.stringify(statusData), // This contains participant_profiles
            channel_id: channelId,
            ...(token && { token }), // Only include token if present
            ...(isIncomingCall && { fromCall: 'incoming' }), // Mark as incoming call if from IncomingCall screen
          },
        });
        // console.log('✅ Call accepted and navigated');
      }
    };

    // Register event listeners
    EventBus.on('incoming_call', handleIncomingCall);
    EventBus.on('call_started', handleCallStarted);
    EventBus.on('call_ended', handleCallEnded);
    EventBus.on('call_status_updated', handleCallStatusUpdated);

    // Cleanup
    return () => {
      EventBus.off('incoming_call', handleIncomingCall);
      EventBus.off('call_started', handleCallStarted);
      EventBus.off('call_ended', handleCallEnded);
      EventBus.off('call_status_updated', handleCallStatusUpdated);
    };
  }, [callActive, pathname, router, endCall, setCallStartTime, callReduxState.call_ui_type, userInfo, dispatch, callReduxState]); // Add dependencies

  return null;
};

export default CallEventHandler;

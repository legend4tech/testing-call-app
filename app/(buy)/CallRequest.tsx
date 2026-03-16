
import BackButton from '@/components/buttons/BackButton';
import Typography from '@/components/formatting/Typography';
import CallActionButtons from '@/components/HomeSearchAnything/CallActionButtons';
import UserOnCallCard from '@/components/HomeSearchAnything/UserOnCallCard';
import VendorCallPDetails from '@/components/HomeSearchAnything/VendorCallPDetails';
import EndCall from '@/components/icons/EndCall';
import { Ionicons } from '@expo/vector-icons';
import { AudioSession } from '@livekit/react-native';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Platform, View , Image} from 'react-native';
// import MicrophoneOffIcon from '@/components/icons/MicrophoneOffIcon';
import { CloseIcon } from '@/components/icons/CloseIcon';
import MicrophoneOffIcon from '@/components/icons/MicroPhoneOffIcon';
import VideoOff from '@/components/icons/VideoOff';
import WarningOrange from '@/components/icons/WarningOrange';
import AppModal from '@/components/modals/AppModal';
import Wrapper from '@/components/ui/Wrapper';
import { Colors } from '@/constants/Colors';
import Icons from '@/constants/Icons';
import images from '@/constants/images';
import { useCall } from '@/contexts/CallContext';
import EventBus from '@/helpers/utils/eventBus';
import showToast from '@/helpers/utils/showToast';
import { useCallLogs } from '@/hooks/useCallLogs';
import { useSystemRingback } from '@/hooks/useSystemRingback';
import { clearCallData } from '@/redux/reducers/callSlice';
import { RootState } from '@/redux/store';
import wsManager from '@/services/websocketManager';
import { useDispatch, useSelector } from 'react-redux';

// const vendorsImg = [
//   images.avatar,
//   images.avatar1,
//   images.avatar2,
//   images.avatar3,
//   images.avatar4,
//   images.avatar5,
//   images.image1,
// ];

const pImages = [
  images.abacha, Icons.rice, images.egusi
];

// Define a placeholder for the microphone-on icon to avoid rendering errors.
// const MicrophoneOnIcon = () => (

//   <View>
//     <Typography color={Colors.white.dark} size={14}>🎤</Typography>
//   </View>
// );

const CallRequest = () => {
  const dispatch = useDispatch();
  const goBack = () => router.back();
  const [toggleView, setToggleView] = useState(true);
  const [visible, setVisible] = useState(false);
  const [isDialing, setIsDialing] = useState(true); // Track if call is still dialing
  const [isSpeakerOn, setIsSpeakerOn] = useState(false); // Track speaker mode
  
  // Use CallContext for mute state persistence across screens
  const { microphoneMuted, setMicrophoneMuted } = useCall();
  const { saveCallLog } = useCallLogs();
  const userInfo = useSelector((state: RootState) => state.user.userInfo);
  const { otherParticipant, displayParticipantName, originalCalleeInfo } = useSelector((state: RootState) => state.call);
  
  // SAFETY CHECK: CallRequest should ONLY be shown to the CALLER, not the receiver
  // If we somehow ended up here as the receiver, redirect to IncomingCall
  useEffect(() => {
    // Check if current user is the callee (receiver) - if so, this is wrong
    // The callee should be in otherParticipant or originalCalleeInfo
    const calleeId = originalCalleeInfo?.user_id || otherParticipant?.user_id;
    if (calleeId && userInfo?.id && calleeId === userInfo.id) {
      console.error('❌ [CallRequest] ERROR: CallRequest screen shown to RECEIVER instead of CALLER!');
      console.error('❌ [CallRequest] Redirecting to IncomingCall screen...');
      router.replace('/(tabs)/Home'); // Navigate away - IncomingCall will be shown by CallEventHandler
      return;
    }
  }, [userInfo?.id, originalCalleeInfo?.user_id, otherParticipant?.user_id, router]);
  const { 
    channel_id, 
    token, 
    callee_name, 
    callee_full_name, 
    callee_profile_image_url,
    _pending
  } = useLocalSearchParams<{
    channel_id?: string;
    token?: string;
    callee_name?: string;
    callee_full_name?: string;
    callee_profile_image_url?: string;
    _pending?: string;
  }>();
  const ws = wsManager;

  // Play system ringback tone while waiting for call to be accepted (caller side)
  useSystemRingback(isDialing);

  // Get callee display name: route params first, then Redux (from call_started), fallback to 'Vendor'
  const displayCalleeName = callee_full_name || callee_name || displayParticipantName || originalCalleeInfo?.full_name || originalCalleeInfo?.name || 'Vendor';

  // Get callee profile image: route params first, then Redux (from call_started), fallback to default
  const getCalleeImage = () => {
    const imageUrl = callee_profile_image_url || originalCalleeInfo?.profile_image_url || otherParticipant?.profile_image_url;
    if (imageUrl) {
      console.log('📸 Using callee profile image:', imageUrl);
      return { uri: imageUrl };
    }
    console.log('📸 No callee profile image, using default avatar');
    return images.avatar5;
  };
  const calleeImage = getCalleeImage();

  // Handle speaker/earpiece toggle (same implementation as CallInProgress)
  const handleToggleSpeaker = async () => {
    const newSpeakerState = !isSpeakerOn;
    console.log('🔊 Toggling speaker mode on CallRequest:', {
      currentState: isSpeakerOn,
      newState: newSpeakerState,
    });

    // Update local state
    setIsSpeakerOn(newSpeakerState);

    // Use LiveKit AudioSession for proper speaker control (same as CallInProgress)
    try {
      await AudioSession.startAudioSession();
      
      if (Platform.OS === 'android') {
        await AudioSession.selectAudioOutput(newSpeakerState ? 'speaker' : 'earpiece');
      } else if (Platform.OS === 'ios') {
        await AudioSession.selectAudioOutput(newSpeakerState ? 'force_speaker' : 'default');
      }

      console.log(`✅ Speaker mode ${newSpeakerState ? 'enabled' : 'disabled'} using AudioSession on CallRequest`);
    } catch (error) {
      console.error('❌ Error setting speaker mode:', error);
      // Fallback to InCallManager on error
      try {
        const InCallManager = require('react-native-incall-manager').default;
        if (InCallManager) {
          InCallManager.setSpeakerphoneOn(newSpeakerState);
          InCallManager.setForceSpeakerphoneOn(newSpeakerState);
        }
      } catch (fallbackError) {
        console.error('❌ Error with fallback audio mode:', fallbackError);
      }
    }
  };

  const handleClick = async (title: string) => {
    // Check which button was clicked based on its title.
    if (title === 'Microphone') {
      // Toggle speaker/earpiece mode (same as CallInProgress audio button)
      await handleToggleSpeaker();
    } else if (title === 'Video') {
      // Logic for video toggle
    } else if (title === 'End Call') {
      setVisible(true)
      // Logic for ending the call
    }
  };
  // useEffect(() => {

  //     router.replace({
  //       pathname: '/(buy)/CallInProgress', params: {
  //         channel_id: channel_id,
  //         token: token,
  //       }
  //     })
 

  //   console.log("You are about to forward this details to: ", token)


  // }, [])
const onEndCall = async () => {
  // Stop ringback tone
  setIsDialing(false);
  
  // Stop InCallManager ringback explicitly
  try {
    const InCallManager = require('react-native-incall-manager').default;
    if (InCallManager && typeof InCallManager.stopRingback === 'function') {
      InCallManager.stopRingback();
      console.log('🔇 Stopped ringback tone on end call');
    }
  } catch (error) {
    console.warn('⚠️ Could not stop ringback:', error);
  }
  
  // Save call log for ended call (caller ended before answer)
  // IMPORTANT: Use originalCalleeInfo (store info from call_started) instead of 
  // otherParticipant (owner info) for store calls
  if (channel_id && userInfo?.id) {
    try {
      // Prefer originalCalleeInfo (store info) over otherParticipant (owner info)
      const logParticipant = originalCalleeInfo || otherParticipant;
      const participantId = logParticipant?.user_id;
      const participantName = logParticipant?.name || displayParticipantName || callee_name || 'Unknown';
      const participantFullName = logParticipant?.full_name || callee_full_name;
      const participantImage = logParticipant?.profile_image_url || callee_profile_image_url;
      
      if (participantId) {
        await saveCallLog({
          participant_id: participantId,
          participant_name: participantName,
          participant_full_name: participantFullName,
          participant_image_url: participantImage,
          call_type: 'outgoing',
          call_duration: 0, // Ended before answer has 0 duration
          call_status: 'missed', // Caller ended before answer = missed
          channel_id: channel_id,
          timestamp: Date.now(),
        });
        console.log('✅ Call log saved for ended call (caller ended) with', originalCalleeInfo ? 'store info' : 'participant info');
      } else {
        console.warn('⚠️ Could not save call log: missing participant info');
      }
    } catch (error) {
      console.error('❌ Failed to save call log when ending call:', error);
    }
  }
  
  if(ws.isConnected()) {
    ws.send({
      type: 'update_call_status',
      channel_id: channel_id,
      status: 'ended',
    })
  }
  router.push("/CancelRequest");
  setVisible(false);
}

// Listen for call_started event to update channel_id if we navigated with temp one
useEffect(() => {
  // Only listen if we have a pending/temp channel_id
  if (!_pending || !channel_id?.startsWith('temp-')) {
    return;
  }

  const handleCallStarted = (callData: any) => {
    console.log('📞 CallRequest: call_started event received (updating channel_id):', callData);
    
    // Extract data - handle both new format (data.data) and old format
    const callInfo = callData?.data || callData;
    
    if (!callInfo?.channel_id) {
      console.error('❌ Invalid call_started data: missing channel_id', callInfo);
      return;
    }

    // Extract callee profile from callee_profiles array
    const calleeProfiles = callInfo.callee_profiles || [];
    const calleeProfile = calleeProfiles.length > 0 ? calleeProfiles[0] : null;

    // Update navigation with real channel_id and callee info
    console.log('✅ CallRequest: Updating with real channel_id:', callInfo.channel_id);
    router.replace({
      pathname: "/(buy)/CallRequest",
      params: {
        channel_id: callInfo.channel_id,
        ...(callInfo.token && { token: callInfo.token }),
        ...(calleeProfile?.name && { callee_name: calleeProfile.name }),
        ...(callInfo?.call_request && { call_request: callInfo.call_request }),
        ...(calleeProfile?.full_name && { callee_full_name: calleeProfile.full_name }),
        ...(calleeProfile?.profile_image_url && { callee_profile_image_url: calleeProfile.profile_image_url }),
      },
    });
  };

  EventBus.on('call_started', handleCallStarted);

  return () => {
    EventBus.off('call_started', handleCallStarted);
  };
}, [_pending, channel_id, router]);

// Stop ringback tone when call is accepted, declined, ended, or component unmounts
useEffect(() => {
  const handleCallStatusUpdated = (statusData: any) => {
    // Extract data - handle both new format (data.data) and old format
    const data = statusData?.data || statusData;
    const status = data?.status || statusData?.status;
    const eventChannelId = data?.channel_id || statusData?.channel_id;
    
    // Stop ringback tone when call is accepted, declined, or ended
    // Match by channel_id (works for both temp and real channel_ids)
    if (eventChannelId === channel_id && (status === 'accepted' || status === 'declined' || status === 'ended')) {
      console.log(`✅ Call ${status}, stopping ringback tone`);
      setIsDialing(false);
    }
  };

  const handleCallEnded = (endedData: any) => {
    const data = endedData?.data || endedData;
    const eventChannelId = data?.channel_id || endedData?.channel_id;
    if (eventChannelId === channel_id) {
      console.log('📴 Call ended event received in CallRequest, stopping ringback tone');
      setIsDialing(false);
    }
  };

  EventBus.on('call_status_updated', handleCallStatusUpdated);
  EventBus.on('call_ended', handleCallEnded);

  return () => {
    EventBus.off('call_status_updated', handleCallStatusUpdated);
    EventBus.off('call_ended', handleCallEnded);
    setIsDialing(false);
  };
}, [channel_id]);

// Transform backend error into user-friendly message
const getUserFriendlyCallError = (rawMsg: string): string => {
  if (!rawMsg) return 'Call request was rejected';
  const lower = rawMsg.toLowerCase();
  if (lower.includes('offline') && lower.includes('not accepting calls')) {
    return 'This user is currently offline and not accepting calls.';
  }
  if (lower.includes('offline')) return 'This user is currently offline.';
  if (lower.includes('busy')) return 'This user is busy on another call.';
  if (lower.includes('declined') || lower.includes('rejected')) return 'Call was declined.';
  if (lower.includes('timeout')) return 'Call timed out. Try again.';
  // Strip UUIDs for user-facing message (e.g. "User xxxx-xxxx is offline" -> "User is offline")
  return rawMsg.replace(/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi, 'user');
};

// Handle backend rejection (e.g. offline, validation errors)
useEffect(() => {
  const handleCallRequestError = (payload: { message?: string }) => {
    try {
      const rawMsg = payload?.message || 'Call request was rejected';
      const userMsg = getUserFriendlyCallError(rawMsg);
      console.warn('❌ [CallRequest] Backend rejected call:', rawMsg);
      setIsDialing(false);
      // Stop ringback immediately - don't rely on state/effect timing (avoids race with useSystemRingback's setTimeout)
      try {
        const InCallManager = require('react-native-incall-manager').default;
        if (InCallManager && typeof InCallManager.stopRingback === 'function') {
          InCallManager.stopRingback();
          console.log('🔇 Stopped ringback on call request error');
        }
      } catch (e) {
        console.warn('⚠️ Could not stop ringback on error:', e);
      }
      dispatch(clearCallData()); // Clear stale call state so next call works
      showToast('error', userMsg, undefined, 6000); // 6 seconds so user has time to read
      // Defer navigation to avoid crash from synchronous state update + navigation in same tick
      setTimeout(() => {
        try {
          router.back();
        } catch (navError) {
          console.warn('⚠️ Navigation error on call request error:', navError);
          router.replace('/(tabs)/Home');
        }
      }, 0);
    } catch (e) {
      console.error('❌ Error in call_request_error handler:', e);
    }
  };
  EventBus.on('call_request_error', handleCallRequestError);
  return () => EventBus.off('call_request_error', handleCallRequestError);
}, [dispatch]);
  
  const actionBtns = [
    {
      title: 'Microphone',
      icon: isSpeakerOn ? (
        <Ionicons name="volume-high" size={24} color={Colors.white.main || '#0B5297'} />
      ) : (
        <MicrophoneOffIcon/>
      ),
    },
    {
      title: 'Video',
      icon: <VideoOff />,
    },
    {
      title: 'End Call',
      icon: <EndCall />,
    },
  ];

  return (
    <Wrapper paddingH={10}>
      <View className="h-full w-full py-[10px] flex-1 bg-primary">
        <BackButton handlePress={goBack} otherStyles="width: 10%" />

        <View>
          <View className='flex-col items-center mb-10'>
           { <Typography color='#F7F7F7' size={20} weight='700'>{displayCalleeName}</Typography>}
            <Typography color={Colors.gray.medium} size={14} weight='500'>Calling</Typography>
          </View>

          {/* Display callee profile image in the middle */}
         

          {!toggleView ? (
            <VendorCallPDetails 
              pImages={pImages} 
              setToggleView={() => setToggleView(true)}
              featuredImage={calleeImage}
              userName={displayCalleeName}
            />
          ) : (
            <UserOnCallCard 
              featuredImage={calleeImage} 
              setToggleView={() => setToggleView(false)}
              toggleLabel="My request"
            />
          )}
        </View>
        <View className='items-center justify-center mt-10'>
            <Image
              source={calleeImage} 
              style={{ width: 180, height: 180, borderRadius: 90 }} 
              resizeMode="cover"
              onError={(error) => {
                console.error('❌ Image load error in CallRequest:', error);
                // Fallback to default avatar on error
              }}
            />
          </View>
      </View>

      <AppModal onAction={() => setVisible(false)} onClose={onEndCall} titleIcon={<CloseIcon width={25} height={25} fill={Colors.gray.medium} stroke={Colors.gray.medium} />} title="Cancel request" rightTitle='Return to call' leftTitle='End call' leftButtonVariant='danger'
        visible={visible} leftButtonHeight={48} rightButtonHeight={48}>

        <View>
          <WarningOrange style={{ margin: "auto", marginBottom: 18 }} />
          <Typography style={{ marginBottom: 16 }} size={16}>By ending this call your request will be cancelled, are you sure you want to cancel this request?</Typography>
        </View>
      </AppModal>
      <CallActionButtons type="callRequest" actionBtns={actionBtns} onClick={handleClick} />
    </Wrapper>
  );
};

export default CallRequest;

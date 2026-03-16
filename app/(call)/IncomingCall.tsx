/**
 * STEP 4: Incoming Call Screen
 * 
 * This screen is shown when the user receives an incoming call (callee)
 * 
 * Flow:
 * 1. CallEventHandler receives incoming_call event from WebSocket
 * 2. Navigates to this screen with params: { channel_id, token, caller_id, call_type }
 * 3. User can Accept or Decline the call
 * 4. If Accept: Send accept_call message → Navigate to CallInProgress → Start LiveKit
 * 5. If Decline: Send decline_call message → Navigate back
 */
import CircularButtons from '@/components/buttons/CircularButtons'
import Typography from '@/components/formatting/Typography'
import UserOnCallCard from '@/components/HomeSearchAnything/UserOnCallCard'
import VendorCallPDetails from '@/components/HomeSearchAnything/VendorCallPDetails'
import CallIconSlim from '@/components/icons/CallIconSlim'
import { ChatSvg } from '@/components/icons/Chat'
import EndCall from '@/components/icons/EndCall'
import ProfileVisualizer from '@/components/ui/ProfileVisualizer'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import Icons from '@/constants/Icons'
import images from '@/constants/images'
import EventBus from '@/helpers/utils/eventBus'
import { apiCall } from '@/helpers/utils/request'
import { useSystemRingtone } from '@/hooks/useSystemRingtone'
import { RootState } from '@/redux/store'
import WebSocketManager from '@/services/websocketManager'
import { Ionicons, MaterialIcons } from '@expo/vector-icons'
import { router, useLocalSearchParams } from 'expo-router'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Animated, Easing, ImageBackground, PanResponder, Pressable, TouchableOpacity, View } from 'react-native'
import { useSelector } from 'react-redux'

const pImages = [images.abacha, Icons.rice, images.egusi]

const IncomingCall = () => {
  const { userInfo } = useSelector((state: RootState) => state.user);
  const ws = WebSocketManager;

  // Get call data from route params (passed by CallEventHandler from incoming_call event or deep link)
  const {
    channel_id,
    token,
    caller_id,
    call_request,
    call_type,
    call_ui_type,
    caller_name,
    caller_full_name,
    caller_profile_image_url,
    callData, // Optional: CallAccepted data if call was already accepted
    autoAccept // Optional: Auto-accept flag from deep link
  } = useLocalSearchParams<{
    channel_id?: string;
    token?: string;
    caller_id?: string;
    call_type?: 'audio' | 'video';
    call_ui_type?: 'store' | 'keyword';
    caller_name?: string;
    call_request?: string;
    caller_full_name?: string;
    caller_profile_image_url?: string;
    callData?: string; // CallAccepted data with participant_profiles
    autoAccept?: string; // 'true' or 'false' - from deep link
  }>();

  // Fetched call details when app opened from push (channel_id only, no caller info)
  const [fetchedCallData, setFetchedCallData] = useState<{
    caller_name?: string;
    caller_full_name?: string;
    caller_profile_image_url?: string;
    call_type?: string;
    call_request?: string;
  } | null>(null);

  // Parse callData if available (from CallAccepted event)
  const callAcceptedData = useMemo(() => {
    if (!callData) return null;
    try {
      return JSON.parse(callData);
    } catch (error) {
      console.error('❌ Failed to parse callData:', error);
      return null;
    }
  }, [callData]);

  // Fetch call details from backend when opened from notification (app was killed)
  // GET /calls/from-notification/{channel_id} - use when we have channel_id but no caller info
  useEffect(() => {
    if (!channel_id || caller_name || caller_full_name) return; // Already have caller info
    const fetchCallDetails = async () => {
      try {
        const res = await apiCall(`/calls/from-notification/${channel_id}`, 'GET');
        if (res?.data) {
          setFetchedCallData({
            caller_name: res.data.caller_name,
            caller_full_name: res.data.caller_full_name,
            caller_profile_image_url: res.data.caller_profile_image_url,
            call_type: res.data.call_type,
            call_request: res.data.call_request,
          });
        }
      } catch (e) {
        console.warn('⚠️ Could not fetch call details from notification:', e);
      }
    };
    fetchCallDetails();
  }, [channel_id, caller_name, caller_full_name]);

  // Extract participant profiles from CallAccepted if available, otherwise use direct params or fetched data
  const callerInfo = useMemo(() => {
    // If we have CallAccepted data with participant_profiles, extract caller from there
    if (callAcceptedData?.participant_profiles && userInfo?.id) {
      const participantProfiles = callAcceptedData.participant_profiles;
      console.log('📸 Participant profiles in IncomingCall:', participantProfiles);
      console.log('🔍 Current user ID:', userInfo.id);

      // Find the participant that is NOT the current user (this is the caller)
      const caller = participantProfiles.find(
        (profile: any) => profile.user_id !== userInfo.id
      );

      if (caller) {
        console.log('✅ Caller found from participant_profiles:', {
          name: caller.name,
          full_name: caller.full_name,
          profile_image_url: caller.profile_image_url,
        });
        return {
          name: caller.name,
          full_name: caller.full_name,
          profile_image_url: caller.profile_image_url,
        };
      }
    }

    // Fallback to direct params from incoming_call event
    if (caller_name || caller_full_name || caller_profile_image_url) {
      console.log('📸 Using caller info from incoming_call params');
      return {
        name: caller_name,
        full_name: caller_full_name,
        profile_image_url: caller_profile_image_url,
      };
    }

    // Fallback to fetched data (from GET /calls/from-notification when app opened from push)
    if (fetchedCallData?.caller_name || fetchedCallData?.caller_full_name || fetchedCallData?.caller_profile_image_url) {
      console.log('📸 Using caller info from from-notification API');
      return {
        name: fetchedCallData.caller_name,
        full_name: fetchedCallData.caller_full_name,
        profile_image_url: fetchedCallData.caller_profile_image_url,
      };
    }

    return null;
  }, [callAcceptedData, userInfo?.id, caller_name, caller_full_name, caller_profile_image_url, fetchedCallData]);

  const [toggleView, setToggleView] = useState(true);
  const [isSelected, setIsSelected] = useState(false);
  const [isRinging, setIsRinging] = useState(true); // Track if call is still ringing

  // Use call_ui_type for UI rendering (store = video-like UI, keyword/undefined = audio-like UI)
  // call_type is still used for actual call type (audio/video)
  // Default to 'store' (same as KitchenCard on home page)
  const callUiType = call_ui_type || 'store';
  const callType = (call_type as 'audio' | 'video') || (fetchedCallData?.call_type as 'audio' | 'video') || 'audio';

  // Get caller name - prefer full name, fallback to first name, then "Caller"
  const displayCallerName = callerInfo?.full_name || callerInfo?.name || caller_full_name || caller_name || fetchedCallData?.caller_full_name || fetchedCallData?.caller_name || 'Caller';

  // Get caller profile image - convert URL string to { uri } format or use local image
  const getCallerImage = () => {
    const imageUrl = callerInfo?.profile_image_url || caller_profile_image_url;
    if (imageUrl) {
      console.log('📸 Using caller profile image:', imageUrl);
      return { uri: imageUrl };
    }
    console.log('📸 No caller profile image, using default avatar');
    return images.avatar5;
  };
  const callerImage = getCallerImage();

  // Play system ringtone when incoming call is received
  // Log when isRinging changes to debug
  useEffect(() => {
    console.log('🔔 isRinging state changed:', isRinging);
  }, [isRinging]);

  useSystemRingtone(isRinging);

  // Auto-accept call if opened from Accept button deep link
  useEffect(() => {
    if (autoAccept === 'true' && channel_id) {
      console.log('✅ Auto-accepting call from deep link');
      // Small delay to ensure component is mounted and WebSocket is ready
      const timer = setTimeout(() => {
        if (ws.isConnected() && channel_id) {
          // Stop ringtone
          setIsRinging(false);
          
          // Send accept message to server
          ws.send({
            type: 'update_call_status',
            channel_id: channel_id,
            status: 'accepted',
          });
          
          console.log('✅ Auto-accept message sent');
          
          // If token is already available, navigate immediately
          if (token) {
            router.push({
              pathname: '/(buy)/CallInProgress',
              params: {
                channel_id: channel_id,
                token: token,
                fromCall: 'incoming',
                ...(callAcceptedData && { callData: JSON.stringify(callAcceptedData) }),
              },
            });
          }
          // Otherwise, CallEventHandler will navigate when call_status_updated is received
        } else {
          console.warn('⚠️ WebSocket not connected, cannot auto-accept');
        }
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [autoAccept, channel_id, token, ws, callAcceptedData]);

  // Log incoming call data for debugging
  useEffect(() => {
    console.log('📞 Incoming call data:', {
      channel_id,
      call_type,
      autoAccept,
      callerInfo: callerInfo ? {
        name: callerInfo.name,
        full_name: callerInfo.full_name,
        hasImage: !!callerInfo.profile_image_url,
      } : null,
      hasImage: !!callerInfo?.profile_image_url,
      imageSource: callerImage,
    });
  }, [channel_id, call_type, autoAccept, callerInfo, callerImage]);

  const translateY = useRef(new Animated.Value(0)).current; // For continuous animation
  const swipeTranslateY = useRef(new Animated.Value(0)).current; // For swipe gesture
  /**
   * Handle accepting the incoming call
   * Sends accept_call message via WebSocket
   * The token will be provided in call_status_updated event when backend responds
   * CallEventHandler will handle navigation to CallInProgress with the token
   */
  const handleAcceptCall = () => {
    if (!channel_id) {
      console.error('❌ Missing channel_id. Cannot accept call.');
      return;
    }

    // Mark that user has accepted
    hasAcceptedRef.current = true;

    // Stop ringtone when accepting
    setIsRinging(false);

    console.log('✅ Accepting call:', { channel_id, hasToken: !!token });

    // Send accept message to server
    // Backend will respond with CallAccepted event containing the token
    if (ws.isConnected()) {
      ws.send({
        type: 'update_call_status',
        channel_id: channel_id,
        status: 'accepted',
      });
    }

    // If token is already available, navigate immediately
    if (token) {
      router.replace({
        pathname: '/(buy)/CallInProgress',
        params: {
          channel_id: channel_id,
          token: token,
          fromCall: 'incoming',
          // Pass CallAccepted data with participant_profiles
          ...(callAcceptedData && { callData: JSON.stringify(callAcceptedData) }),
        },
      });
    }
    // Otherwise, wait for call_status_updated event with token (handled in useEffect above)
  };

  /**
   * Handle declining the incoming call
   * Sends update_call_status message via WebSocket, then navigates to home
   */
  const handleDeclineCall = () => {
    // Stop ringtone when declining
    setIsRinging(false);

    if (!channel_id) {
      console.error('❌ Missing channel_id. Cannot decline call.');
      router.replace('/(tabs)/Home');
      return;
    }
    console.log('❌ Declining call:', { channel_id });

    // Send decline message to server
    if (ws.isConnected()) {
      ws.send({
        type: 'update_call_status',
        channel_id: channel_id,
        status: 'ended',
      });
    }

    // Navigate to home page (use replace to ensure we don't go back to a blank screen)
    router.replace('/(tabs)/Home');
  };

  // Track if user has accepted the call
  const hasAcceptedRef = useRef(false);

  // Listen for call_status_updated, call_accepted, and call_ended to stop ringtone and handle navigation
  useEffect(() => {
    const handleCallStatusUpdated = (statusData: any) => {
      // Extract data - handle both new format (data.data) and old format
      const data = statusData?.data || statusData;
      const status = data?.status || statusData?.status;
      const eventChannelId = data?.channel_id || statusData?.channel_id;
      const eventToken = data?.token || statusData?.token;

      console.log('📊 IncomingCall: call_status_updated received:', { status, eventChannelId, hasToken: !!eventToken });

      // Only handle events for this call
      if (eventChannelId !== channel_id) {
        console.log('⏭️ Ignoring - different channel_id');
        return;
      }

      // Stop ringtone when call is accepted, declined, or ended
      if (status === 'accepted' || status === 'declined' || status === 'ended') {
        console.log('🔇 Stopping ringtone due to call status update:', status);
        setIsRinging(false);
        
        // If call was accepted and user has accepted, navigate to CallInProgress
        if (status === 'accepted' && hasAcceptedRef.current && eventToken) {
          console.log('✅ Call accepted by user, navigating to CallInProgress');
          router.replace({
            pathname: '/(buy)/CallInProgress',
            params: {
              channel_id: channel_id,
              token: eventToken,
              fromCall: 'incoming',
              callData: JSON.stringify(statusData),
            },
          });
          return;
        }
        
        // Navigate away if call was ended or declined by caller
        if (status === 'ended' || status === 'declined') {
          console.log(`📴 Call ${status} by caller, navigating away`);
          router.replace('/(tabs)/Home');
        }
      }
    };

    // Handle call_accepted event directly (server sends CallAccepted with token)
    const handleCallAccepted = (acceptedData: any) => {
      const data = acceptedData?.data || acceptedData;
      const eventChannelId = data?.channel_id || acceptedData?.channel_id;
      const eventToken = data?.token || acceptedData?.token;

      console.log('✅ IncomingCall: call_accepted received:', { eventChannelId, hasToken: !!eventToken, hasAccepted: hasAcceptedRef.current });

      // Only handle events for this call
      if (eventChannelId !== channel_id) {
        console.log('⏭️ Ignoring - different channel_id');
        return;
      }

      // Stop ringtone
      setIsRinging(false);

      // If user has accepted and we have a token, navigate to CallInProgress
      if (hasAcceptedRef.current && eventToken) {
        console.log('✅ Navigating to CallInProgress with token from call_accepted');
        router.replace({
          pathname: '/(buy)/CallInProgress',
          params: {
            channel_id: channel_id,
            token: eventToken,
            fromCall: 'incoming',
            callData: JSON.stringify(acceptedData),
          },
        });
      } else if (!hasAcceptedRef.current) {
        console.log('⏸️ User has not clicked accept yet, waiting...');
      } else if (!eventToken) {
        console.warn('⚠️ call_accepted received but no token provided');
      }
    };

    const handleCallEnded = (callData: any) => {
      // Extract channel_id from callData
      const eventChannelId = callData?.channel_id || callData?.data?.channel_id;
      
      // Only handle events for this call
      if (eventChannelId !== channel_id) {
        return;
      }
      
      console.log('📴 Call ended event received in IncomingCall:', callData);
      setIsRinging(false);
      
      // Navigate away from incoming call screen
      router.replace('/(tabs)/Home');
    };

    EventBus.on('call_status_updated', handleCallStatusUpdated);
    EventBus.on('call_accepted', handleCallAccepted);
    EventBus.on('call_ended', handleCallEnded);

    return () => {
      EventBus.off('call_status_updated', handleCallStatusUpdated);
      EventBus.off('call_accepted', handleCallAccepted);
      EventBus.off('call_ended', handleCallEnded);
      setIsRinging(false);
    };
  }, [channel_id]);

  // Animate accept button for keyword calls (not store calls)
  useEffect(() => {
    if (callUiType === "store") {
      // Reset to initial position
      translateY.setValue(0);

      const animationSequence = Animated.sequence([
        Animated.timing(translateY, {
          toValue: -20,
          duration: 800,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.delay(1000),
        Animated.timing(translateY, {
          toValue: 0,
          duration: 800,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ]);

      const loop = Animated.loop(animationSequence);
      loop.start();

      return () => {
        loop.stop();
        translateY.setValue(0);
      };
    } else {
      // For store calls, ensure button is in normal position (no animation)
      translateY.setValue(0);
    }
  }, [callUiType, translateY]);

  // PanResponder for swipe-up gesture on accept button
  const swipeThreshold = 50; // Minimum swipe distance to accept call
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (evt, gestureState) => {
        // Only capture upward swipes (negative dy)
        return gestureState.dy < -5;
      },
      onPanResponderGrant: () => {
        // Stop the continuous animation when user starts swiping
        translateY.stopAnimation();
        swipeTranslateY.setValue(0);
      },
      onPanResponderMove: (evt, gestureState) => {
        // Only allow upward movement (negative dy)
        if (gestureState.dy < 0) {
          swipeTranslateY.setValue(gestureState.dy);
        }
      },
      onPanResponderRelease: (evt, gestureState) => {
        // If swiped up enough, accept the call
        if (gestureState.dy < -swipeThreshold) {
          // Animate button to final position and accept call
          Animated.timing(swipeTranslateY, {
            toValue: -60,
            duration: 200,
            useNativeDriver: true,
          }).start(() => {
            handleAcceptCall();
          });
        } else {
          // Spring back to original position
          Animated.spring(swipeTranslateY, {
            toValue: 0,
            useNativeDriver: true,
            tension: 50,
            friction: 7,
          }).start();
        }
      },
    })
  ).current;

  const animatedStyle = {
    transform: [{ translateY }],
  };

  const swipeStyle = {
    transform: [{ translateY: swipeTranslateY }],
  };

  // Validate we have required data - only channel_id is required, token is optional
  if (!channel_id) {
    return (
      <Wrapper>
        <View className="flex-1 items-center justify-center">
          <Typography size={16} color={Colors.white.light}>
            Invalid call data. Please try again.
          </Typography>
        </View>
      </Wrapper>
    );
  }

  return (
    <Wrapper useTopSafeArea={callUiType === "store"} paddingH={callUiType === "store" ? 16 : 0}>
      <ImageBackground style={{ flex: 1 }} source={require("../../assets/images/call screen.png")}>
        {callUiType === "store" ? (
          <View className='mt-24'>
            <View className='flex-col items-center justify-center'>
              <Typography size={16} weight='600' color={Colors.white.dark}>{displayCallerName}</Typography>
              <View className='bg-[]'>
                <Typography size={14} weight='400' color={Colors.gray.medium}>Incoming</Typography>
              </View>
            </View>
          </View>
        ) : (
          <></>
        )}

        <View className={`h-full w-full py-[10px] flex-1 ${callUiType !== "store" ? "bg-primary" : ""} `}>
          {callUiType !== "store" && (<Typography size={20} weight="700" style={{ marginLeft: 10, color: Colors.white.dark }}>
            Incoming request
          </Typography>)}

          <View className='mt-6 pb-10 px-4'>
            {!toggleView ? (
              <VendorCallPDetails
                // onImageClick={() => router.push("/(call)/ViewIncomingAttachFile")} 
                userName={displayCallerName}
                featuredImage={callerImage}
                call_request={call_request && call_request.trim() !== '' ? call_request : undefined}
                pImages={pImages}
                setToggleView={() => setToggleView((prev) => !prev)}
              />
            ) : (
              <TouchableOpacity onPress={() => setToggleView(false)} className='flex-col items-center'>
                <UserOnCallCard
                  toggleLabel="Your request"
                  featuredImage={callerImage}
                  call_request={call_request && call_request.trim() !== '' ? call_request : undefined}
                  setToggleView={() => {if(call_request)setToggleView((prev)=>!prev)}}
                />
              </TouchableOpacity>
            )}
          </View>
           <ProfileVisualizer image={callerImage} isActive={false} type='inComingCall' />
          
          <View style={{ flex: 1 }} />

          {callUiType !== "store" && (
            <Typography color='#DC6803' size={16} weight='400'>
              Before you accept this call, ensure you have reviewed this request and can close this order by providing the product or service being requested.
            </Typography>
          )}
        </View>

        {callUiType !== "store" && (
          <View className='flex-row items-center mt-11 w-full'>
            <Pressable
              onPress={() => setIsSelected(!isSelected)}
              className={`h-6 w-6 rounded-[4px] mr-3 items-center justify-center ${isSelected ? 'bg-[#0B5297]' : 'border border-[#ECECEC]'}`}
            >
              {isSelected && <MaterialIcons name="done" size={16} color="white" />}
            </Pressable>
            <Typography size={16} weight='500' color={Colors.white.light} style={{ flex: 1 }}>
              By accepting you agree that you can provide the requested product or service
            </Typography>
          </View>
        )}

        <View className='flex-row justify-center items-center gap-x-8 gap-5 pt-5'>
          {/* Decline Button */}
          <CircularButtons
            onPress={handleDeclineCall}
            title={callUiType === "store" ? "Decline" : "Decline"}
            icon={<EndCall color='#fff' />}
            colors={["#B4231888", "#B4231833"]}
          />

          {/* Accept Button */}
          {/* <View style={{ alignItems: 'center', position: 'relative' }}>
            <CircularButtons
              onPress={handleAcceptCall}
              animatedStyle={callUiType !== "store" ? animatedStyle : undefined}
              title={callUiType === "store" ? "Swipe up to accept" : "Swipe up to accept"}
              icon={<CallIconSlim />}
            />
            
            {/* Animated arrows below the button for keyword calls */}
          {/* {callUiType === "store" && (
              <Animated.View style={[animatedStyle, { position: 'absolute', top: '100%', marginTop: 8, alignItems: 'center' }]}>
                <Ionicons name='chevron-up' color="#373737" size={18} style={{ marginBottom: 4 }} />
                <Ionicons name='chevron-up' size={18} color="#454545" />
              </Animated.View>
            )} */}
          {/* </View> */}

          <View style={{ alignItems: 'center', position: 'relative' }}>
            {/* Animated arrows above the button */}
            {callUiType === "store" && (
              <Animated.View style={[animatedStyle, { position: 'absolute', bottom: '100%', marginBottom: 8 }]}>
                <Ionicons name='chevron-up' color="#9E9E9E" size={18} style={{ marginBottom: 12 }} />
                <Ionicons name='chevron-up' size={18} color="#BDBDBD" style={{ marginBottom: 8 }} />
              </Animated.View>
            )}

            {/* Accept Button with swipe gesture - only button moves, text stays */}
            <View style={{ alignItems: 'center', gap: 8 }}>
              <Animated.View
                style={[swipeStyle]}
                {...panResponder.panHandlers}
              >
                <CircularButtons
                  onPress={handleAcceptCall}
                  animatedStyle={callUiType === "store" ? animatedStyle : undefined}
                  title="" // Remove title from button component
                  icon={<CallIconSlim />}
                />
              </Animated.View>
              {/* Text stays static below the button */}
              <Typography size={16} color={Colors.white.light2}>
                {callUiType === "store" ? "Swipe up to accept" : "Swipe up to accept"}
              </Typography>
            </View>
          </View>
          {/* Chat Button */}
          <CircularButtons
            onPress={() => {
              // Navigate to chat with caller
              // Use caller_id from params, or extract from callAcceptedData if available
              let callerId = caller_id;
              
              if (!callerId && callAcceptedData?.participant_profiles && userInfo?.id) {
                const caller = callAcceptedData.participant_profiles.find(
                  (p: any) => p.user_id !== userInfo.id
                );
                callerId = caller?.user_id;
              }
              
              if (!callerId || typeof callerId !== 'string') {
                console.warn('⚠️ No caller ID available for chat');
                return;
              }
              
              router.push({
                pathname: "/(chats)/ChatBoard",
                params: {
                  chatId: String(callerId),
                  chatType: 'user',
                  recipientId: String(callerId), // User ID of the caller
                },
              });
            }}
            title="Chat"
            icon={<ChatSvg strokeColor="#B5B5B5" fillColor='#B5B5B5' />}
            colors={["#292929", "#292929"]}
          />
        </View>

      </ImageBackground>
    </Wrapper>
  )
}

export default IncomingCall
import Microphone from "@/assets/svgs/microphone.svg"
import CalculatorPage from '@/components/CalculatorPage'
import Typography from "@/components/formatting/Typography"
import MessageInpuField from '@/components/HomeSearchAnything/MessageInpuField'
import UserOnCallCard from '@/components/HomeSearchAnything/UserOnCallCard'
import VendorCallPDetails from '@/components/HomeSearchAnything/VendorCallPDetails'
import { AudioSoundIcon } from '@/components/icons/AudioSoundIcon'
import CalculatorActionIcon from '@/components/icons/CalculatorActionIcon'
import CalculatorIcon from '@/components/icons/CalculatorIcon'
import EndCall from '@/components/icons/EndCall'
import { SendIcon } from '@/components/icons/SendIcon'
import { ShopIconNew } from '@/components/icons/ShopIconNew'
import VideoOff from '@/components/icons/VideoOff'
import { WalletIcon } from '@/components/icons/Wallets'
import CustomToast from '@/components/modals/CustomToast'
import InCallProductOverlay, { InCallProductData } from '@/components/modals/InCallProductOverlay'
import NotificationModal from '@/components/modals/NotificationModal'
import VendorsSendProductModal from '@/components/modals/VendorsSendProductModal'
import { BottomSheetModal } from "@/components/ui/CustomBottomSheet"
import ActiveCallCard from '@/components/ui/homeModules/ActiveCallCard'
import ProfileVisualizer from '@/components/ui/ProfileVisualizer'
import TopHeader from '@/components/ui/TopHeader'
import { Colors } from '@/constants/Colors'
import Icons from '@/constants/Icons'
import images from '@/constants/images'
import { useCall } from '@/contexts/CallContext'
import EventBus from '@/helpers/utils/eventBus'
import timer from '@/helpers/utils/utils'
import { useCallLogs } from '@/hooks/useCallLogs'
import { setCallData } from '@/redux/reducers/callSlice'
import { RootState } from '@/redux/store'
import WebSocketManager from '@/services/websocketManager'
import { Ionicons } from "@expo/vector-icons"
import { AudioSession } from '@livekit/react-native'
import { router, useLocalSearchParams } from 'expo-router'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Animated, AppState, AppStateStatus, Dimensions, Image, ImageBackground, Keyboard, KeyboardAvoidingView, Modal, PanResponder, Platform, Pressable, SafeAreaView, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native'
import { useDispatch, useSelector } from 'react-redux'

const pImages = [
    images.abacha, Icons.rice, images.egusi
]

// Base audio output options (will be filtered based on availability)
const baseAudioData = [
    { id: 1, label: "Bluetooth", icon: Icons.blurtooth, outputValue: 'bluetooth' },
    { id: 2, label: "Earpiece", icon: Icons.earpiece, outputValue: 'earpiece' },
    { id: 3, label: "Speaker", icon: Icons.volumn, outputValue: 'speaker' },
]

// const walletOptions = [
//     { id: 1, label: 'Send money', url: '/(call)/SendMoneyOnCall', params: "onCall" },
//     { id: 2, label: 'Request money', url: '/(user)/RequestMoney', params: "onCall" },
// ]

const CallInProgress = () => {
    const goBack = () => router.back()
    const [toggleView, setToggleView] = useState(true);
    const [showProduct, setShowProduct] = useState(false);
    const [confirmReject, setConfirmReject] = useState(false);
    const [notify, setNotify] = useState(false);
    const { fromCall, channel_id, token, callData } = useLocalSearchParams<{
        fromCall?: string;
        channel_id?: string;
        token?: string;
        callData?: string; // JSON string with participant_profiles
    }>()
    const dispatch = useDispatch()
    const { userInfo, storeInfo } = useSelector((state: RootState) => state.user);
    const { otherParticipant: reduxOtherParticipant, displayParticipantName: reduxDisplayParticipantName, originalCalleeInfo, store_id: callStoreId } = useSelector((state: RootState) => state.call);
    // Sync local state with CallContext microphone state
    const [isMicMuted, setIsMicMuted] = useState(false);
    const [stopAudio, setStopAudio] = useState(false);
    const [audioType, setAudioType] = useState({ id: 2, label: "Earpiece", icon: Icons.earpiece, outputValue: 'earpiece' }); // Default to earpiece
    const [isSpeakerOn, setIsSpeakerOn] = useState(false); // Track speaker mode
    const [availableAudioOutputs, setAvailableAudioOutputs] = useState<string[]>([]); // Available audio outputs from system
    const [audioData, setAudioData] = useState(baseAudioData); // Dynamic audio options based on availability
    const [isCameraOff, setIsCameraOff] = useState(true);
    const [walletShow, setWalletShow] = useState(false)
    const [storeShow, setStoreShow] = useState(false)
    const [showCalculatorModal, setShowCalculatorModal] = useState(false)
    const [incomingProductOverlay, setIncomingProductOverlay] = useState<{
        visible: boolean;
        senderName: string;
        productData: InCallProductData;
        storeName?: string;
    } | null>(null);
    const [isActive, setIsActive] = useState(true);
    const [isActionBarCollapsed, setIsActionBarCollapsed] = useState(false);
    const actionBarTranslateY = useRef(new Animated.Value(0)).current;
    const panStartY = useRef(0);
    const appState = useRef(AppState.currentState);
    const { startCall, endCall, callActive, microphoneMuted, setMicrophoneMuted, audioLevel, isSpeaking, callDuration, isConnected } = useCall()
    const ws = WebSocketManager;
    const { saveCallLog } = useCallLogs();

    // Parse callData to extract participant_profiles
    const callAcceptedData = useMemo(() => {
        if (!callData) return null;
        try {
            return JSON.parse(callData);
        } catch (error) {
            console.error('❌ Failed to parse callData:', error);
            return null;
        }
    }, [callData]);

    // Extract other participant (not current user) from participant_profiles
    const otherParticipant = useMemo(() => {
        if (callAcceptedData?.participant_profiles && userInfo?.id) {
            const participantProfiles = callAcceptedData.participant_profiles;
            // console.log('📸 Participant profiles in CallInProgress:', participantProfiles);
            // console.log('🔍 Current user ID:', userInfo.id);

            // Find the participant that is NOT the current user
            const other = participantProfiles.find(
                (profile: any) => profile.user_id !== userInfo.id
            );

            if (other) {
                const participantData = {
                    user_id: other.user_id,
                    name: other.name,
                    full_name: other.full_name,
                    profile_image_url: other.profile_image_url,
                    ...(other.store_id && { store_id: other.store_id }),
                };
                
                // Store in Redux for reuse across the app
                const displayName = participantData.full_name || participantData.name || 'Caller';
                dispatch(setCallData({
                    otherParticipant: participantData,
                    displayParticipantName: displayName,
                }));
                
                return participantData;
            }
        }
        return null;
    }, [callAcceptedData, userInfo?.id, dispatch]);

    // Use Redux state if available, otherwise fallback to local state
    const displayParticipantName = reduxDisplayParticipantName || otherParticipant?.full_name || otherParticipant?.name || 'Caller';
    const finalOtherParticipant = reduxOtherParticipant || otherParticipant;
    const participantImage = useMemo(() => {
        const imageUrl = finalOtherParticipant?.profile_image_url;
        if (imageUrl) {
            // console.log('📸 Using participant profile image:', imageUrl);
            return { uri: imageUrl };
        }
        // console.log('📸 No participant profile image, using default avatar');
        return images.avatar5;
    }, [finalOtherParticipant?.profile_image_url]);

    useEffect(() => {
        const subscription = AppState.addEventListener('change', (nextState: AppStateStatus) => {
            setIsActive(nextState === 'active');
        });

        return () => subscription.remove();
    }, []);

    /**
     * STEP 6: Handle Call End Events
     * 
     * Listen for call_ended and call_status_updated (with status: 'ended') events from WebSocket
     * This can happen if:
     * - Other participant ends the call
     * - Server ends the call
     * - Network issues cause call to end
     */
    useEffect(() => {
        const handleCallEnded = (callData: any) => {
            // console.log('📴 Call ended event received in CallInProgress:', callData);

            // End LiveKit connection
            endCall();

            // Only navigate to CallRatings if user is the caller (not callee)
            if (fromCall !== 'incoming') {
                const storeIdForRatings = callStoreId || finalOtherParticipant?.store_id;
                router.replace({
                    pathname: "/(call)/CallRatings",
                    params: {
                        ...(callData && { callData }),
                        ...(storeIdForRatings && { store_id: storeIdForRatings }),
                    },
                });
            } else {
                // Callee: just navigate back to home
                router.replace('/(tabs)/Home');
            }
        };

        const handleCallStatusUpdated = (callData: any) => {
            const statusData = callData?.data || callData;
            const status = statusData?.status || callData?.status;
            const channelId = statusData?.channel_id || callData?.channel_id;

            // Only handle if status is 'ended' and it's for this call
            if (status === 'ended' && channelId === channel_id) {
                // console.log('📴 Call status updated to ended in CallInProgress:', callData);

                // End LiveKit connection
                endCall();

                // Only navigate to CallRatings if user is the caller (not callee)
                if (fromCall !== 'incoming') {
                    const storeIdForRatings = callStoreId || finalOtherParticipant?.store_id;
                    router.replace({
                        pathname: "/(call)/CallRatings",
                        params: storeIdForRatings ? { store_id: storeIdForRatings } : undefined,
                    });
                } else {
                    // Callee: just navigate back to home
                    router.dismissAll();
                    router.replace('/(tabs)/Home');
                }
            }
        };

        EventBus.on('call_ended', handleCallEnded);
        EventBus.on('call_status_updated', handleCallStatusUpdated);

        return () => {
            EventBus.off('call_ended', handleCallEnded);
            EventBus.off('call_status_updated', handleCallStatusUpdated);
        };
    }, [endCall, channel_id, router, fromCall, callStoreId, finalOtherParticipant]);

    /**
     * Subscribe to product sent in call events (InstantProductSent, ProductSentInCall)
     * Buyer receives product via WebSocket and can view, add to cart, checkout
     * Store name (e.g. "Step Collections") is shown - seller's store, not sender's personal name
     */
    useEffect(() => {
        const fetchStoreName = async (storeId: string | undefined): Promise<string | undefined> => {
            if (!storeId) return undefined;
            try {
                const { apiCall } = await import('@/helpers/utils/request');
                const res = await apiCall(`/stores/${storeId}`, 'GET');
                return res?.data?.name;
            } catch {
                return undefined;
            }
        };

        const handleInstantProductSent = async (data: any) => {
            if (data.recipient_id && userInfo?.id && data.recipient_id !== userInfo.id) return;
            if (data.sender_id && userInfo?.id && data.sender_id === userInfo.id) return; // Don't show overlay to sender
            const ip = data.instant_product;
            if (!ip) return;
            const storeName =
                ip.store?.name ||
                ip.store_name ||
                (ip.store_id ? await fetchStoreName(ip.store_id) : undefined) ||
                data.sender_full_name ||
                data.sender_name;
            const instantProductImage =
                ip.images?.[0]?.url ||
                ip.images?.[0]?.uri ||
                (typeof ip.images?.[0] === 'string' ? ip.images[0] : null) ||
                ip.image_url ||
                ip.product_image_url;
            setIncomingProductOverlay({
                visible: true,
                senderName: data.sender_full_name || data.sender_name || 'Seller',
                productData: {
                    product_name: ip.product_name,
                    price: ip.price,
                    image_url: instantProductImage,
                    images: ip.images,
                    product_description: ip.product_description,
                    store_id: ip.store_id,
                    id: ip.id,
                    complimentary_groups: ip.complimentary_groups,
                    extras_groups: ip.extras_groups,
                },
                storeName: storeName || undefined,
            });
        };

        const handleProductSentInCall = async (data: any) => {
            if (data.recipient_id && userInfo?.id && data.recipient_id !== userInfo.id) return;
            if (data.sender_id && userInfo?.id && data.sender_id === userInfo.id) return; // Don't show overlay to sender
            const product = data.product;
            if (!product) return;
            const storeName =
                product.store?.name ||
                product.store_name ||
                (product.store_id ? await fetchStoreName(product.store_id) : undefined) ||
                data.sender_full_name ||
                data.sender_name;
            // Backend may not include main product.images - check multiple sources
            let productImage =
                product.images?.[0]?.url ||
                product.images?.[0]?.uri ||
                (typeof product.images?.[0] === 'string' ? product.images[0] : null) ||
                product.image_url ||
                product.product_image_url ||
                product.image;
            // Fallback: use first image from complimentary/extras groups if main product has none
            if (!productImage) {
                const firstGroup = product.complimentary_groups?.[0] || product.extras_groups?.[0];
                const firstNestedProduct = firstGroup?.products?.[0];
                productImage = firstNestedProduct?.images?.[0]?.url || firstNestedProduct?.images?.[0]?.uri || firstNestedProduct?.image_url || null;
            }
            setIncomingProductOverlay({
                visible: true,
                senderName: data.sender_full_name || data.sender_name || 'Seller',
                productData: {
                    product_name: product.product_name,
                    price: product.price,
                    image_url: productImage,
                    images: product.images ?? (productImage ? [{ url: productImage }] : undefined),
                    product_description: product.description,
                    store_id: product.store_id,
                    id: product.id,
                    complimentary_groups: product.complimentary_groups,
                    extras_groups: product.extras_groups,
                },
                storeName: storeName || undefined,
            });
        };

        EventBus.on('instant_product_sent', handleInstantProductSent);
        EventBus.on('product_sent_in_call', handleProductSentInCall);

        return () => {
            EventBus.off('instant_product_sent', handleInstantProductSent);
            EventBus.off('product_sent_in_call', handleProductSentInCall);
        };
    }, [userInfo?.id]);

    // PanResponder for swipe gesture on action bar (up and down)
    const actionBarPanResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => false, // Don't capture on start to allow button presses
            onStartShouldSetPanResponderCapture: () => false, // Don't capture on start
            onMoveShouldSetPanResponder: (evt, gestureState) => {
                // Capture movement from anywhere on the view (both directions)
                return Math.abs(gestureState.dy) > 5; // Very low threshold for responsiveness
            },
            onMoveShouldSetPanResponderCapture: (evt, gestureState) => {
                // Capture vertical swipes early, even over buttons, to enable swipe from anywhere
                return Math.abs(gestureState.dy) > 5;
            },
            onPanResponderGrant: () => {
                actionBarTranslateY.setOffset(0);
                actionBarTranslateY.setValue(0);
            },
            onPanResponderMove: (evt, gestureState) => {
                // Allow both upward (negative) and downward (positive) movement
                actionBarTranslateY.setValue(gestureState.dy);
            },
            onPanResponderRelease: (evt, gestureState) => {
                actionBarTranslateY.flattenOffset();
                const { dy, vy } = gestureState;
                const threshold = 50; // Minimum swipe distance to trigger toggle

                if (dy > threshold || (dy > 20 && vy > 0.5)) {
                    // Swipe down - collapse (show only 5 icons)
                    setIsActionBarCollapsed(true);
                    Animated.spring(actionBarTranslateY, {
                        toValue: 0,
                        useNativeDriver: true,
                        tension: 50,
                        friction: 8,
                    }).start();
                } else if (dy < -threshold || (dy < -20 && vy < -0.5)) {
                    // Swipe up - expand (show all 6 icons)
                    setIsActionBarCollapsed(false);
                    Animated.spring(actionBarTranslateY, {
                        toValue: 0,
                        useNativeDriver: true,
                        tension: 50,
                        friction: 8,
                    }).start();
                } else {
                    // Small movement - snap back to current state
                    Animated.spring(actionBarTranslateY, {
                        toValue: 0,
                        useNativeDriver: true,
                        tension: 50,
                        friction: 8,
                    }).start();
                }
            },
            onPanResponderTerminate: () => {
                // Snap back if gesture is interrupted
                actionBarTranslateY.flattenOffset();
                Animated.spring(actionBarTranslateY, {
                    toValue: 0,
                    useNativeDriver: true,
                    tension: 50,
                    friction: 8,
                }).start();
            },
            onShouldBlockNativeResponder: () => true, // Block native responder to capture gestures over buttons
        })
    ).current;

    const { width: screenWidth } = Dimensions.get('window');
    const isSmallScreen = screenWidth < 400;
    const collapsedIconCount = isSmallScreen ? 4 : 5;

    const actionBtns = [
        { title: "Audio", icon: <AudioSoundIcon stroke={"gray"} /> },
        { title: microphoneMuted ? "Unmute" : "Mute", icon: microphoneMuted ? <Ionicons name="mic-off" size={24} color="white" /> : <Microphone />, },
        { title: "Camera", icon: <VideoOff />, },
        { title: "Store", icon: <ShopIconNew /> },
        { title: "End", icon: <EndCall /> },
        { title: "Wallet", icon: <WalletIcon />, },
        { title: "Calculator", icon: <CalculatorActionIcon /> },
    ]

    /**
     * STEP 5: Start LiveKit Call
     * 
     * This effect runs when the component mounts (user enters CallInProgress screen)
     * It starts the LiveKit connection using the token and channel_id from route params
     * 
     * Flow:
     * 1. User accepts call or call is initiated → Navigate to CallInProgress
     * 2. This effect runs → Calls startCall(token, channel_id)
     * 3. CallContext.startCall() → Sets callActive = true
     * 4. LiveKitRoom component renders and connects to LiveKit server
     * 5. Audio session starts automatically
     */
    useEffect(() => {
        if (!token || !channel_id) {
            console.error('❌ Missing call token or channel_id');
            router.back();
            return;
        }

        // console.log('📞 Starting LiveKit call:', { channel_id, hasToken: !!token });

        // Configure LiveKit AudioSession for proper audio routing
        const configureAudioSession = async () => {
            try {
                // console.log('🔧 Configuring LiveKit AudioSession');
                
                // Configure audio session with defaults (earpiece for calls)
                // CRITICAL: Configure for background audio support
                await AudioSession.configureAudio({
                    android: {
                        preferredOutputList: ['earpiece', 'speaker', 'bluetooth'], // Order: prefer earpiece first
                        audioTypeOptions: {
                            // Use default audio type options
                        },
                    },
                    ios: {
                        defaultOutput: 'earpiece', // Start with earpiece (normal phone call mode)
                    },
                });
                
                // CRITICAL: Configure audio to stay active in background
                // This ensures call audio continues when app goes to background
                try {
                    const { Audio } = require('expo-av');
                    await Audio.setAudioModeAsync({
                        playsInSilentModeIOS: true, // Play audio even in silent mode
                        staysActiveInBackground: true, // CRITICAL: Keep audio active in background
                        shouldDuckAndroid: false, // Don't duck other audio
                    });
                    // console.log('✅ Audio configured to stay active in background');
                } catch (error) {
                    console.error('❌ Error configuring background audio:', error);
                }

                // Start audio session
                await AudioSession.startAudioSession();
                // console.log('✅ AudioSession started');

                // Get available audio outputs
                const outputs = await AudioSession.getAudioOutputs();
                // console.log('📱 Available audio outputs:', outputs);
                setAvailableAudioOutputs(outputs);

                // Filter audio options based on availability
                const filteredOptions = baseAudioData.filter(option => {
                    if (option.outputValue === 'bluetooth') {
                        // Check if any bluetooth device is available
                        return outputs.some(output => 
                            output.toLowerCase().includes('bluetooth') || 
                            output.toLowerCase().includes('headset') ||
                            output.toLowerCase().includes('airpods')
                        );
                    } else if (option.outputValue === 'earpiece') {
                        // Earpiece is always available (or 'default' on iOS)
                        return outputs.includes('earpiece') || outputs.includes('default');
                    } else if (option.outputValue === 'speaker') {
                        // Speaker is usually always available
                        return outputs.includes('speaker') || outputs.includes('force_speaker');
                    }
                    return true;
                });

                setAudioData(filteredOptions);
                // console.log('✅ Filtered audio options:', filteredOptions);

                // Set initial audio output to earpiece
                try {
                    await AudioSession.startAudioSession();
                    if (Platform.OS === 'android') {
                        await AudioSession.selectAudioOutput('earpiece');
                    } else if (Platform.OS === 'ios') {
                        await AudioSession.selectAudioOutput('default');
                    }
                    console.log('✅ Initial audio output set to earpiece');
                } catch (error) {
                    console.error('❌ Error setting initial audio output:', error);
                }
            } catch (error) {
                console.error('❌ Error configuring AudioSession:', error);
            }
        };

        // Start InCallManager for proper audio routing and device management
        try {
            const InCallManager = require('react-native-incall-manager').default;
            if (InCallManager) {
                console.log('🔧 Starting InCallManager for call');
                // Start InCallManager when call is established
                // This enables proper audio routing, proximity sensor, and device management
                // CRITICAL: Use 'audio' mode to keep audio active in background
                InCallManager.start({ media: 'audio' });

                // Configure initial audio settings
                InCallManager.setSpeakerphoneOn(false); // Start with earpiece
                InCallManager.setForceSpeakerphoneOn(false);
                // Apply persisted mute state from CallContext (set in CallRequest if user muted there)
                InCallManager.setMicrophoneMute(microphoneMuted);
                console.log(`🎤 Applied persisted mute state to InCallManager: ${microphoneMuted ? 'muted' : 'unmuted'}`);
                InCallManager.setKeepScreenOn(true);
                
                // CRITICAL: Configure InCallManager to keep audio active in background
                // This ensures call audio continues when user switches to another app
                try {
                    // Enable background audio mode
                    InCallManager.setSpeakerphoneOn(false); // Keep earpiece mode
                    console.log('✅ InCallManager configured for background audio');
                } catch (error) {
                    console.warn('⚠️ Could not configure InCallManager for background:', error);
                }
            }
        } catch (error) {
            console.warn('⚠️ Could not start InCallManager:', error);
        }

        // Configure LiveKit AudioSession
        configureAudioSession();

        // Start LiveKit call via CallContext
        // This will:
        // - Set callActive = true
        // - Render LiveKitRoom component
        // - Connect to LiveKit server
        // - Start audio session
        startCall(token as string, channel_id as string, {
            channelId: channel_id as string,
            token: token as string,
            role: fromCall === 'incoming' ? 'callee' : 'caller',
            direction: fromCall === 'incoming' ? 'incoming' : 'outgoing',
        });

        // Show product after a delay (if not from existing call)
        let timer: ReturnType<typeof setTimeout>;
        if (fromCall !== "onCall") {
            timer = setTimeout(() => {
                // setShowProduct(true);
            }, 1000);
        } else {
            setShowProduct(false);
        }

        // Cleanup: Stop InCallManager and end call when component unmounts
        return () => {
            clearTimeout(timer);
            // Stop InCallManager when call ends
            try {
                const InCallManager = require('react-native-incall-manager').default;
                if (InCallManager) {
                    console.log('🛑 Stopping InCallManager');
                    InCallManager.stop();
                }
            } catch (error) {
                console.warn('⚠️ Could not stop InCallManager:', error);
            }
            // Note: We don't call endCall() here because user might navigate away temporarily
            // Call will be ended explicitly when user clicks "End" button
        };
    }, [token, channel_id, fromCall]);
    /**
     * Handle microphone mute/unmute toggle
     * Uses CallContext's setMicrophoneMuted to control LiveKit microphone
     * LiveKitMicrophoneController will sync this state with LiveKit's localParticipant.setMicrophoneEnabled()
     */
    const handleToggleMicrophone = async () => {
        if (!callActive || !isConnected) {
            console.warn('⚠️ Cannot toggle microphone: call not active or not connected');
            return;
        }

        const newMuteState = !microphoneMuted;
        console.log('🎤 Toggling microphone:', {
            currentState: microphoneMuted,
            newState: newMuteState,
            callActive,
            isConnected,
        });

        try {
            // Update microphone state in CallContext immediately for UI feedback
            // This will trigger LiveKitMicrophoneController to update LiveKit via localParticipant.setMicrophoneEnabled()
            setMicrophoneMuted(newMuteState);

            // Also update local state for UI
            setIsMicMuted(newMuteState);

            // Use InCallManager to mute/unmute microphone at system level (for better compatibility)
            try {
                const InCallManager = require('react-native-incall-manager').default;
                if (InCallManager) {
                    InCallManager.setMicrophoneMute(newMuteState);
                    console.log(`✅ Microphone ${newMuteState ? 'muted' : 'unmuted'} using InCallManager`);
                }
            } catch (incallError) {
                console.warn('⚠️ Could not set microphone mute in InCallManager:', incallError);
            }

            console.log(`✅ Microphone toggle initiated: ${newMuteState ? 'muted' : 'unmuted'}`);
        } catch (error) {
            console.error('❌ Error toggling microphone:', error);
            // Revert state on error
            setMicrophoneMuted(!newMuteState);
            setIsMicMuted(!newMuteState);
        }
    };

    /**
     * Handle speaker toggle
     * Toggles between speaker mode and earpiece mode using LiveKit AudioSession
     * This is now handled through the Audio bottom sheet, but keeping for backward compatibility
     */
    const handleToggleSpeaker = async () => {
        const newSpeakerState = !isSpeakerOn;
        console.log('🔊 Toggling speaker mode:', {
            currentState: isSpeakerOn,
            newState: newSpeakerState,
            callActive,
        });

        // Update local state
        setIsSpeakerOn(newSpeakerState);

        // Use LiveKit AudioSession for proper speaker control
        try {
            await AudioSession.startAudioSession();
            
            if (Platform.OS === 'android') {
                await AudioSession.selectAudioOutput(newSpeakerState ? 'speaker' : 'earpiece');
            } else if (Platform.OS === 'ios') {
                await AudioSession.selectAudioOutput(newSpeakerState ? 'force_speaker' : 'default');
            }

            // Update audioType state to reflect change
            if (newSpeakerState) {
                const speakerOption = audioData.find(item => item.outputValue === 'speaker');
                if (speakerOption) {
                    setAudioType(speakerOption);
                }
            } else {
                const earpieceOption = audioData.find(item => item.outputValue === 'earpiece');
                if (earpieceOption) {
                    setAudioType(earpieceOption);
                }
            }

            console.log(`✅ Speaker mode ${newSpeakerState ? 'enabled' : 'disabled'} using AudioSession`);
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

    // Sync local state with CallContext microphone state
    useEffect(() => {
        console.log('🔄 Syncing microphone state from CallContext:', microphoneMuted);
        setIsMicMuted(microphoneMuted);
    }, [microphoneMuted]);

    /**
     * Debug: Comprehensive audio debugging
     */
  


    const onPressReject = () => {
        setShowProduct(false)
        setTimeout(() => {
            setConfirmReject(true)
        }, 200)
    }

    const onRejected = () => {
        setConfirmReject(false)
        setTimeout(() => {
            setNotify(true)
        }, 100)

        setTimeout(() => {
            setNotify(false)
        }, 2000)
    }

    const onNavigate = () => {
        setConfirmReject(false)
        router.replace({
            pathname: "/(product)/ProductPreview",
            params: { source: "onCall" },
        })
    }

    /**
     * Handle ending the call
     * Sends update_call_status message via WebSocket, ends LiveKit connection, then navigates to ratings
     */
    const handleEndCall = async () => {
        // console.log('📴 Ending call:', { channel_id });

        // Capture final call duration before ending call (endCall() will reset it)
        const finalCallDuration = callDuration;
        // console.log('📊 Final call duration before ending:', finalCallDuration, 'seconds');

        // Stop InCallManager when call ends
        try {
            const InCallManager = require('react-native-incall-manager').default;
            if (InCallManager) {
                console.log('🛑 Stopping InCallManager on call end');
                InCallManager.stop();
            }
        } catch (error) {
            console.warn('⚠️ Could not stop InCallManager:', error);
        }

        // Send update_call_status message to server
        if (ws.isConnected() && channel_id) {
            ws.send({
                type: 'update_call_status',
                channel_id: channel_id,
                status: 'ended',
            });
        }

        // End LiveKit connection (this will reset callDuration in context)
        endCall();
        
        // Save call log
        // For incoming calls (callee), always use finalOtherParticipant (caller) — Redux has caller from incoming_call.
        // For outgoing calls (caller), use originalCalleeInfo (store/callee) when available, else finalOtherParticipant.
        const logParticipant = fromCall === 'incoming' ? finalOtherParticipant : (originalCalleeInfo || finalOtherParticipant);
        
        if (logParticipant && userInfo?.id && channel_id) {
            try {
                await saveCallLog({
                    participant_id: logParticipant.user_id,
                    participant_name: logParticipant.name || 'Unknown',
                    participant_full_name: logParticipant.full_name,
                    participant_image_url: logParticipant.profile_image_url,
                    call_type: fromCall === 'incoming' ? 'incoming' : 'outgoing',
                    call_duration: finalCallDuration || 0,
                    call_status: 'answered', // Call was answered and completed
                    channel_id: channel_id,
                    timestamp: Date.now(),
                });
                // console.log('✅ Call log saved with', originalCalleeInfo ? 'store info (originalCalleeInfo)' : 'participant info');
            } catch (error) {
                console.error('❌ Failed to save call log:', error);
            }
        }
        
        // Note: We keep participant data in Redux for CallRatings screen
        // It will be cleared when a new call starts or when clearCallData is called

        // Only navigate to CallRatings if user is the caller (not callee)
        // Callee should just go back to home
        if (fromCall !== 'incoming') {
            // Navigate to call ratings screen with call duration
            // Prepare callData for navigation - ensure it's a valid JSON string
            let callDataParam: string | undefined = undefined;
            if (callData) {
                if (typeof callData === 'string') {
                    // Already a string - validate it's valid JSON
                    try {
                        JSON.parse(callData); // Validate it's valid JSON
                        callDataParam = callData;
                    } catch (error) {
                        console.warn('⚠️ callData string is not valid JSON, trying to stringify callAcceptedData instead');
                        // If callAcceptedData exists, use that instead
                        if (callAcceptedData) {
                            callDataParam = JSON.stringify(callAcceptedData);
                        }
                    }
                } else if (typeof callData === 'object') {
                    // It's an object, stringify it properly
                    callDataParam = JSON.stringify(callData);
                } else if (callAcceptedData) {
                    // Fallback: use parsed callAcceptedData
                    callDataParam = JSON.stringify(callAcceptedData);
                }
            } else if (callAcceptedData) {
                // No callData param, but we have parsed data - use that
                callDataParam = JSON.stringify(callAcceptedData);
            }
            
            const storeIdForRatings = callStoreId || finalOtherParticipant?.store_id;
            router.replace({
                pathname: "/(call)/CallRatings",
                params: {
                    ...(callDataParam && { callData: callDataParam }),
                    callDuration: finalCallDuration.toString(), // Pass call duration in seconds
                    ...(storeIdForRatings && { store_id: storeIdForRatings }), // So CallRatings shows store review (callee = store owner)
                },
            });
        } else {
            // Callee: just navigate back to home
            router.replace('/(tabs)/Home');
        }
    };

    const handleActionPress = (action: string) => {
        switch (action) {
            case "Audio":
                setStopAudio(true);
                break;
            case "Mute":
            case "Unmute":
                handleToggleMicrophone();
                break;
            case "Camera":
                setIsCameraOff(prev => !prev);
                break;
            case "Wallet":
                setWalletShow(true)
                break;
            case "Store":
                setStoreShow(true)
                break;
            case "Calculator":
                setShowCalculatorModal(true)
                break;
            case "End":
                handleEndCall();
                break;
            default:
                console.log("Unknown action:", action);
        }
    };

    const handleSelectSound = async (item: any) => {
        // console.log('🎵 Selecting audio output:', item);
        
        // Update UI state immediately
        setAudioType(item);
        setStopAudio(false);
        
        // Actually switch the audio output
        try {
            await AudioSession.startAudioSession();
            
            const outputValue = item.outputValue || (item.label.toLowerCase().includes('speaker') ? 'speaker' : item.label.toLowerCase().includes('bluetooth') ? 'bluetooth' : 'earpiece');
            
            if (Platform.OS === 'android') {
                // Android: direct mapping
                if (outputValue === 'earpiece') {
                    await AudioSession.selectAudioOutput('earpiece');
                } else if (outputValue === 'speaker') {
                    await AudioSession.selectAudioOutput('speaker');
                } else if (outputValue === 'bluetooth') {
                    // Find bluetooth device in available outputs
                    const bluetoothOutput = availableAudioOutputs.find(output => 
                        output.toLowerCase().includes('bluetooth') || 
                        output.toLowerCase().includes('headset')
                    );
                    if (bluetoothOutput) {
                        await AudioSession.selectAudioOutput(bluetoothOutput);
                    } else {
                        console.warn('⚠️ Bluetooth device not found in available outputs');
                    }
                }
            } else if (Platform.OS === 'ios') {
                // iOS: limited options
                if (outputValue === 'earpiece') {
                    await AudioSession.selectAudioOutput('default');
                } else if (outputValue === 'speaker') {
                    await AudioSession.selectAudioOutput('force_speaker');
                } else if (outputValue === 'bluetooth') {
                    // On iOS, show native route picker for Bluetooth/AirPods
                    await AudioSession.showAudioRoutePicker();
                }
            }
            
            // console.log(`✅ Audio output switched to: ${outputValue}`);
        } catch (error) {
            console.error(`❌ Error selecting audio output:`, error);
        }
    }

    const handleAddParticipant = () => {
        router.push('/(participant)/AddParticipant')
    }
    const handleOptionPress = (url: string) => {
        setStoreShow(false);
        // UsersProfile expects id=store_id and vendor=store/vendor data
        const otherStoreId = callStoreId || finalOtherParticipant?.store_id;
        const vendorData = {
            id: otherStoreId,
            name: displayParticipantName,
            full_name: displayParticipantName,
            image_url: finalOtherParticipant?.profile_image_url,
            logo_image_url: finalOtherParticipant?.profile_image_url,
        };
        router.push({
            pathname: url as any,
            params: {
                source: 'onCall',
                id: otherStoreId || finalOtherParticipant?.user_id,
                vendor: JSON.stringify(vendorData),
            },
        });
    };


    const instantProductCreate = () => {
        setStoreShow(false);
        // Use store from call context (the store that was called) - ensures we send from the correct store
        const storeIdForProduct = callStoreId || storeInfo?.id || '';
        // console.log('[CallInProgress] Instant product - store_id:', {
        //     callStoreId: callStoreId ?? '(null)',
        //     storeInfoId: storeInfo?.id ?? '(null)',
        //     storeIdForProduct: storeIdForProduct || '(empty)',
        //     fullCallState: { store_id: callStoreId, originalCalleeInfo, otherParticipant: reduxOtherParticipant?.store_id },
        // });
        // Cast route object to any to work around stale Expo Router type generation,
        // while still navigating to the new CallInstantProduct screen.
        router.push({
            pathname: "/(product)/CallInstantProduct",
            params: {
                source: 'onCall',
                channel_id: channel_id || '',
                recipient_id: finalOtherParticipant?.user_id || '',
                store_id: storeIdForProduct,
            },
        } as any);
    };
    return (



        <TouchableWithoutFeedback onPress={() => { Keyboard.dismiss() }} accessible={false} style={{ backgroundColor: Colors.primary.main, flex: 1 }}>
            <KeyboardAvoidingView
                style={{ flex: 1, backgroundColor: Colors.primary.main, }}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <ImageBackground style={{ flex: 1 }} source={require("../../assets/images/call screen.png")}>

                    <View className="h-full mt-16 w-full py-[10px] px-4 flex-1">
                        <ActiveCallCard addUser={handleAddParticipant} onCall={false} goBack={goBack} shopName={displayParticipantName} timer={isConnected ? timer(callDuration) : '00:00'} />
                        <View className='mt-5'>
                            {!toggleView ? (
                                <VendorCallPDetails
                                    pImages={pImages}
                                    setToggleView={() => setToggleView(true)}
                                    featuredImage={participantImage}
                                    userName={displayParticipantName}
                                />
                            ) : (
                                <View className='flex-col items-center'>
                                    <UserOnCallCard
                                        featuredImage={participantImage}
                                        setToggleView={() => setToggleView(false)}
                                        toggleLabel={fromCall === 'incoming' ? 'Your request' : 'My request'}
                                    />
                                    <ProfileVisualizer image={participantImage} isActive={isActive} type='callInProgress' />
                                </View>
                            )}
                        </View>
                    </View>

                    <VendorsSendProductModal pImage={Icons.productImage} onRightBtnClick={onNavigate} visible={showProduct} onClose={onPressReject} />
                    {incomingProductOverlay && (
                        <InCallProductOverlay
                            visible={incomingProductOverlay.visible}
                            onClose={() => setIncomingProductOverlay(null)}
                            senderName={incomingProductOverlay.senderName}
                            productData={incomingProductOverlay.productData}
                            storeName={incomingProductOverlay.storeName}
                        />
                    )}
                    <CustomToast onRightBtnClick={onNavigate} onClose={onRejected} imageStyle={{ width: 138, height: 144, resizeMode: 'cover' }} showBtns={true} centerpics={Icons.confirm} visible={confirmReject} title='Are you sure?' desc='This product card was created on this call, if you reject you may not get the same deal from this vendor' />
                    <NotificationModal onClose={() => setNotify(false)} visible={notify} bgColor={'#7A271A'} desc={'You rejected 10 pieces of Grilled Beef'} />
                    <View className='px-4'>

                    </View>
                    <Animated.View
                        className='mb-6 mx-3 px-4 rounded-[20px]'
                        style={{
                            transform: [{ translateY: actionBarTranslateY }],
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: 8,
                            alignSelf: 'stretch',
                            backgroundColor: '#292929',
                        }}
                        {...actionBarPanResponder.panHandlers}
                    >
                        <View className="bg-[#1F1F1F] mx-auto w-16 mt-2 h-1" />
                        {!isActionBarCollapsed ? (
                            // When expanded: Show first 5 icons centered, then remaining icons below aligned with first row
                            <>
                                <View className="flex-row items-center justify-center flex-wrap">
                                    {actionBtns.slice(0, 5).map((btn, index) => {
                                        const isLast = index === 4;
                                        return (
                                            <TouchableOpacity
                                                key={index}
                                                onPress={() => handleActionPress(btn.title)}
                                                className={`justify-center items-center ${isLast ? '' : 'mr-5'}`}
                                            >
                                                <View className="justify-center items-center gap-y-1">
                                                    <View className="bg-[#1F1F1F] rounded-full w-[53px] h-[53px] flex-row items-center justify-center">
                                                        {btn.icon}
                                                    </View>
                                                    <Typography size={14} color="#6A6A6A" weight='600'>{btn.title}</Typography>
                                                </View>
                                            </TouchableOpacity>
                                        );
                                    })}
                                </View>
                                {actionBtns.length > 5 && (
                                    <View
                                        className="flex-row items-center justify-start flex-wrap mt-2"
                                        style={{
                                            alignSelf: 'stretch',
                                            paddingLeft: Math.max(0, ((screenWidth - 24 - 32) - (5 * 53 + 4 * 20)) / 2 + 8)
                                        }}
                                    >
                                        {actionBtns.slice(5).map((btn, index) => {
                                            const isLast = index === actionBtns.slice(5).length - 1;
                                            return (
                                                <TouchableOpacity
                                                    key={index + 5}
                                                    onPress={() => handleActionPress(btn.title)}
                                                    className={`justify-center items-center ${isLast ? '' : 'mr-5'}`}
                                                >
                                                    <View className="justify-center items-center gap-y-1">
                                                        <View className="bg-[#1F1F1F] rounded-full w-[53px] h-[53px] flex-row items-center justify-center">
                                                            {btn.icon}
                                                        </View>
                                                        <Typography size={14} color="#6A6A6A" weight='600'>{btn.title}</Typography>
                                                    </View>
                                                </TouchableOpacity>
                                            );
                                        })}
                                    </View>
                                )}
                            </>
                        ) : (
                            // When collapsed: Show 4 or 5 icons based on screen size
                            <View className="flex-row items-start flex-wrap">
                                {actionBtns.slice(0, collapsedIconCount).map((btn, index) => {
                                    const isLast = index === collapsedIconCount - 1;
                                    return (
                                        <TouchableOpacity
                                            key={index}
                                            onPress={() => handleActionPress(btn.title)}
                                            className={`justify-center items-center ${isLast ? '' : 'mr-5'}`}
                                        >
                                            <View className="justify-center items-center gap-y-1">
                                                <View className="bg-[#1F1F1F] rounded-full w-[53px] h-[53px] flex-row items-center justify-center">
                                                    {btn.icon}
                                                </View>
                                                <Typography size={14} color="#6A6A6A" weight='600'>{btn.title}</Typography>
                                            </View>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                        )}
                        {!isActionBarCollapsed && (
                            <MessageInpuField
                                secondIcon={<SendIcon height={20} width={20} />}
                                onPress={() => router.push({
                                    pathname: "/(chats)/ChatBoard",
                                    params: {
                                        chatId: channel_id || '',
                                        chatType: 'user'
                                    }
                                })}
                            />
                        )}
                    </Animated.View>

                    {/* <BottomModal data={walletOptions} visible={walletShow} onClose={() => setWalletShow(false)}
                        otherStyles={{ bottom: 170, right: 80 }} /> */}
                    <BottomSheetModal snapPoints={["20%"]} visible={walletShow} onClose={() => setWalletShow(false)}>
                        <View className="">
                            <Pressable onPress={() => { setWalletShow(false), router.push({ pathname: '/(call)/SendMoneyOnCall', params: { source: "onCall" } }) }}>

                                <Typography size={16} style={{ borderBottomWidth: 1, paddingBottom: 8, borderBottomColor: Colors.gray.light }}>Send money</Typography>
                            </Pressable>
                            <Pressable onPress={() => { setWalletShow(false), router.push({ pathname: '/(user)/RequestMoney', params: { source: "onCall" } }) }}>

                                <Typography size={16} style={{ paddingTop: 8 }}>Request money </Typography>
                            </Pressable>
                        </View>
                    </BottomSheetModal>

                    {/* <StoreBottomModal storename={"Omar's kitchen"} url={"/(call)/UsersProfile"} visible={storeShow} onClose={() => setStoreShow(false)}
                        otherStyles={{ bottom: 170, right: 0 }} /> */}
                    <BottomSheetModal snapPoints={["25%"]} visible={storeShow} onClose={() => setStoreShow(false)}>
                        <View className='   '>
                            <Pressable onPress={instantProductCreate} className='flex-row items-center mb-3' style={{ borderBottomWidth: 1, paddingBottom: 12, borderBottomColor: Colors.gray.light }}>
                                <Ionicons name="add-sharp" size={24} color={Colors.white.light} />
                                <Typography size={16} weight='400' color={Colors.white.light}>Instant product</Typography>
                            </Pressable>
                            <Pressable onPress={() => { setStoreShow(false); router.push({ pathname: '/(buy)/SendFromStore', params: { channel_id: channel_id || '', call_id: channel_id || '', recipient_id: finalOtherParticipant?.user_id || '', store_id: storeInfo?.id || '' } }); }} className='flex-row items-center mb-3' style={{ borderBottomWidth: 1, paddingBottom: 12, borderBottomColor: Colors.gray.light }}>
                                <Typography size={16} weight='400' color={Colors.white.light}>My store</Typography>
                            </Pressable>
                            {/* <TouchableOpacity onPress={() => handleOptionPress("/VendorsProfile")} style={{ borderBottomWidth: 1, paddingBottom: 12, borderBottomColor: Colors.gray.light }}>


                                <Typography size={16} weight='400' color={Colors.white.light}>My store</Typography>
                            </TouchableOpacity> */}

                            <Pressable className='mt-3' onPress={() => handleOptionPress("/(call)/UsersProfile")}>
                                <Typography size={16} weight='400' color={Colors.white.light}>{displayParticipantName}</Typography>
                            </Pressable>
                        </View>
                    </BottomSheetModal>
                    <BottomSheetModal visible={stopAudio} onClose={() => setStopAudio(false)} snapPoints={["30%"]} >
                        <View className='   ' >
                            {audioData.map((item: any, index: number) => {
                                const islast = index === audioData.length - 1;
                                const isSelected = audioType.id === item.id;
                                return (
                                    <Pressable
                                        onPress={() => handleSelectSound(item)}
                                        key={item.id}
                                        className={` flex-row items-center py-4 gap-3`}
                                        style={[
                                            !islast ? { borderBottomWidth: 1, borderBottomColor: Colors.gray.light } : null,
                                            isSelected ? { backgroundColor: Colors.primary.darkBlue + '20' } : null
                                        ]}
                                    >
                                        <Image source={item.icon} className="w-5 h-5" style={{ opacity: isSelected ? 1 : 0.7 }} />
                                        <Typography size={16} weight={isSelected ? "600" : "400"} color={isSelected ? Colors.primary.darkBlue : Colors.white.light}>
                                            {item.label}
                                        </Typography>
                                        {isSelected && (
                                            <Ionicons name="checkmark-circle" size={20} color={Colors.primary.darkBlue} style={{ marginLeft: 'auto' }} />
                                        )}
                                    </Pressable>
                                );
                            })}
                        </View>
                    </BottomSheetModal>
                    {/* <AudioModal data={audioData} visible={stopAudio} onSelect={(item) => handleSelectSound(item)} onClose={() => setStopAudio(false)} otherStyles={{ bottom: 170, left: 0 }} /> */}

                    <Modal
                        visible={showCalculatorModal}
                        animationType="fade"
                        onRequestClose={() => setShowCalculatorModal(false)}
                    >
                        <View style={{ flex: 1, backgroundColor: Colors.primary.main }}>
                            <SafeAreaView style={{ flex: 1 }}>
                                <View className="w-full flex-row justify-between items-center px-4">
                                    <TopHeader title="Calculator" routeTo={() => setShowCalculatorModal(false)} otherStyle={{ paddingHorizontal: 0 }} />
                                    <Pressable
                                        style={{
                                            marginLeft: "auto"
                                        }}
                                        onPress={() => setShowCalculatorModal(false)}
                                    >
                                        <CalculatorIcon />
                                    </Pressable>
                                </View>
                                <View
                                    style={{ flex: 1, width: '100%', paddingHorizontal: 16 }}
                                >
                                    <CalculatorPage />
                                </View>
                            </SafeAreaView>
                        </View>
                    </Modal>
                </ImageBackground>
            </KeyboardAvoidingView>
        </TouchableWithoutFeedback>

    )
}

export default CallInProgress
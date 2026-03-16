import AppButton from '@/components/buttons/AppButton';
import Typography from '@/components/formatting/Typography';
import BlockUserModal from '@/components/modals/BlockUserModal';
import GradientText from '@/components/ui/GradientText';
import StarRating from '@/components/ui/StarRating';
import TextDescription from '@/components/ui/TextDescription';
import Wrapper from '@/components/ui/Wrapper';
import { Colors } from '@/constants/Colors';
import Icons from '@/constants/Icons';
import images from '@/constants/images';
import timer from '@/helpers/utils/utils';
import showToast from '@/helpers/utils/showToast';
import { useStore } from '@/hooks/store/useStore';
import { RootState } from '@/redux/store';
import { AntDesign } from '@expo/vector-icons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Image, TouchableOpacity, View } from 'react-native';
import { KeyboardAwareScrollView, useKeyboardHandler } from 'react-native-keyboard-controller';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';

const CallRatings = () => {
    const { control, handleSubmit, watch } = useForm()
    const { userInfo } = useSelector((state: RootState) => state.user);
    const { updateStoreReview, isUpdatingStoreReview } = useStore();
    const [rating, setRating] = useState(0);
    const { callData, callDuration: callDurationParam, store_id: storeIdParam } = useLocalSearchParams<{
        callData?: string; // JSON string with participant_profiles
        callDuration?: string; // Call duration in seconds (passed from CallInProgress)
        store_id?: string; // Store ID for the call (if it was a store call)
    }>();
    const review = watch("ratingText")

    // Get call duration from params (passed from CallInProgress) or default to 0
    const callDurationSeconds = useMemo(() => {
        if (callDurationParam) {
            const duration = parseInt(callDurationParam, 10);
            return isNaN(duration) ? 0 : duration;
        }
        return 0;
    }, [callDurationParam]);

    // Format call duration for display
    const formattedCallDuration = timer(callDurationSeconds);

    // Parse callData to extract participant_profiles
    const callAcceptedData = useMemo(() => {
        if (!callData) return null;
        try {
            // Handle case where callData might already be an object or a JSON string
            if (typeof callData === 'string') {
                // Check if it's the invalid "[object Object]" string
                if (callData === '[object Object]' || callData.trim() === '[object Object]') {
                    console.warn('⚠️ callData is "[object Object]" string - cannot parse, using Redux state instead');
                    return null;
                }
                
                // Try to parse as JSON
                const parsed = JSON.parse(callData);
                // If parsing returns an object with participant_profiles, use it
                // If it's already parsed (double-encoded), parse again
                if (typeof parsed === 'string') {
                    // Check again for [object Object]
                    if (parsed === '[object Object]' || parsed.trim() === '[object Object]') {
                        console.warn('⚠️ Double-encoded callData is "[object Object]" - cannot parse');
                        return null;
                    }
                    return JSON.parse(parsed);
                }
                return parsed;
            } else if (typeof callData === 'object') {
                // Already an object, use it directly
                return callData;
            }
            return null;
        } catch (error) {
            console.error('❌ Failed to parse callData in CallRatings:', error);
            console.error('📊 callData value:', callData);
            console.error('📊 callData type:', typeof callData);
            // Return null instead of crashing - we'll use Redux state as fallback
            return null;
        }
    }, [callData]);

    // Use Redux state for participant info (set in CallInProgress)
    const { otherParticipant: reduxOtherParticipant, displayParticipantName: reduxDisplayParticipantName } = useSelector((state: RootState) => state.call);

    // Fallback to parsing callData if Redux state is not available
    const otherParticipant = useMemo(() => {
        // Prefer Redux state if available
        if (reduxOtherParticipant) {
            return reduxOtherParticipant;
        }

        // Fallback to parsing callData
        if (callAcceptedData?.participant_profiles && userInfo?.id) {
            const participantProfiles = callAcceptedData.participant_profiles;
            // console.log('📸 Participant profiles in CallRatings:', participantProfiles);
            // console.log('🔍 Current user ID:', userInfo.id);

            // Find the participant that is NOT the current user
            const other = participantProfiles.find(
                (profile: any) => profile.user_id !== userInfo.id
            );

            if (other) {
                // console.log('✅ Other participant found in CallRatings:', {
                //     name: other.name,
                //     full_name: other.full_name,
                //     profile_image_url: other.profile_image_url,
                // });
                return {
                    user_id: other.user_id,
                    name: other.name,
                    full_name: other.full_name,
                    profile_image_url: other.profile_image_url,
                };
            }
        }
        return null;
    }, [callAcceptedData, userInfo?.id, reduxOtherParticipant]);

    // Get display name - prefer Redux, then fallback to parsed data, then default
    const displayParticipantName = reduxDisplayParticipantName || otherParticipant?.full_name || otherParticipant?.name || "Oma's kitchen";
    // Get participant image
    const participantImage = useMemo(() => {
        const imageUrl = otherParticipant?.profile_image_url;
        if (imageUrl) {
            return { uri: imageUrl };
        }
        return images.avatar2;
    }, [otherParticipant?.profile_image_url]);
    const [prompt, ] = useState('');
    const [warningBack, setWarningBack] = useState(false)
    const [callFeedback, setCallFeedback] = useState<'like' | 'dislike' | null>(null);
    const insets = useSafeAreaInsets();
    const paddingb = 0

    // Get store_id from Redux (stored when call was initiated or received)
    // According to call.md, store_id is included in IncomingCall message and should be stored
    const { store_id: reduxStoreId } = useSelector((state: RootState) => state.call);
    
    // Get store_id for the review
    // For call reviews, we need the store_id of the store that was called (callee = store owner)
    const reviewStoreId = useMemo(() => {
        // Priority 1: Get from Redux (stored when call was initiated/received)
        if (reduxStoreId) {
            return reduxStoreId;
        }
        
        // Priority 2: Get from route params (if passed from CallInProgress)
        if (storeIdParam) {
            return typeof storeIdParam === 'string' ? storeIdParam : (Array.isArray(storeIdParam) ? storeIdParam[0] : null);
        }
        
        // Priority 3: Check if callData contains store_id (from CallAccepted or call_status_updated)
        if (callAcceptedData?.store_id) {
            return callAcceptedData.store_id;
        }
        
        // Priority 4: Get from other participant in participant_profiles (callee = store owner has store_id)
        if (callAcceptedData?.participant_profiles && userInfo?.id) {
            const other = callAcceptedData.participant_profiles.find((p: any) => p.user_id !== userInfo.id);
            if (other?.store_id) return other.store_id;
        }
        
        return null;
    }, [reduxStoreId, storeIdParam, callAcceptedData, userInfo?.id]);

    // Check if this is a store call (has store_id) or user-to-user call (no store_id)
    const isStoreCall = !!reviewStoreId;
    
    const onSubmit = (data: any) => {
        // For user-to-user calls, we can't submit a store review
        // Only allow reviews for store calls
        if (!isStoreCall) {
            console.warn("⚠️ User-to-user call - store reviews not applicable");
            showToast("error", "Reviews are only available for store calls");
            // Navigate back to home since we can't review
            router.replace('/(tabs)/Home');
            return;
        }
        
        if (!reviewStoreId) {
            console.error("❌ Cannot submit review: store_id is missing");
            showToast("error", "Unable to submit review: Store information is missing");
            return;
        }
        
        if (rating === 0) {
            showToast("error", "Please provide a rating");
            return;
        }
        
        // Submit call review with review_type: "call"
        updateStoreReview({ 
            store_id: reviewStoreId, 
            review_text: data.ratingText || "", 
            rating: rating,
            review_type: "call" // Mark this as a call review
        });
        // console.log("📝 Submitting call review:", {
        //     store_id: reviewStoreId, 
        //     review_text: data.ratingText, 
        //     rating: rating,
        //     review_type: "call"
        // });
    }
    const useGranualAnimation = function () {
        const height = useSharedValue(insets.bottom + paddingb)
        useKeyboardHandler({
            onMove: (e) => {
                "worklet";
                height.value = Math.max(e.height + insets.bottom, insets.bottom + paddingb)
            },
            onEnd: (e) => {
                "worklet";
                height.value = e.height > 0 ? e.height + insets.bottom : insets.bottom + paddingb
            }
        }, [])
        return { height }
    }

    const { height } = useGranualAnimation()
    const buttonAnimatedStyle = useAnimatedStyle(() => {
        return {
            bottom: height.value,
        }
    }, [])
    return (



        <Wrapper paddingH={0} useBottomSafeArea={false}>
            <KeyboardAwareScrollView
                bottomOffset={240}

                keyboardShouldPersistTaps="handled"
                style={{ backgroundColor: Colors.primary.main, paddingHorizontal: 16 }}
                contentContainerStyle={{ paddingBottom: 140 }}
            >
                <View className="h-full w-full py-[10px] flex-1 bg-primary">
                    <View className='flex-row justify-between items-start mb-5'>
                        <View />
                        <Typography size={24} weight='700' color={Colors.white.light} style={{ width: 264, textAlign: 'center' }}>How was your call with {displayParticipantName}?
                        </Typography>
                        <TouchableOpacity onPress={() => router.replace('/(tabs)/Home')} className='absolute right-0 p-[9px] rounded-full' style={{ backgroundColor: "#292929" }}>

                            <AntDesign name="close-circle" size={24} color={Colors.gray.medium} />
                        </TouchableOpacity>
                        {prompt ? <TouchableOpacity onPress={() => router.push("/(tabs)/Home")} className='h-12 w-12 rounded-full flex-row justify-center items-center' style={{ backgroundColor: 'rgba(106, 106, 106, .2)' }}>
                            <MaterialCommunityIcons name="close-circle" size={22} color={Colors.white.dark} />
                        </TouchableOpacity> : <View />}
                    </View>
                    <Typography size={16} weight='400' color={Colors.white.dark} style={{ textAlign: 'center' }}>Your feedback helps us improve the experience for everyone</Typography>
                    <View className='flex-row mb-12 justify-between rounded-xl items-center mt-8 border border-[#141414] bg-[#1C1C1C1A] p-4'>
                        <View>
                            <Typography size={16} weight='400' color={Colors.white.dark}>Rate the quality of your call</Typography>
                            <View className='flex-row items-center mt-2'>
                                <GradientText text='Call ended' size={16} weight='400' colors={["#F97066", "#B42318"]} containerStyle={{ marginRight: 8 }} />
                                {/* <Typography size={16} weight='400' color='#B42318' style={{marginRight: 8}}>Call ended</Typography> */}
                                <Typography size={14} weight='400' color={Colors.gray.medium}>{formattedCallDuration}</Typography>
                            </View>
                        </View>
                        <View className='flex-row gap-x-2 items-center'>
                            <TouchableOpacity onPress={() => setCallFeedback(callFeedback === 'dislike' ? null : 'dislike')} className='h-11 w-11 rounded-full flex-row justify-center items-center' style={{ backgroundColor: 'rgba(180, 35, 24, .1)' }}>
                                <Image source={callFeedback === 'dislike' ? Icons.unlikeCall : Icons.unlikeCall} className='w-6 h-6' />
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => setCallFeedback(callFeedback === 'like' ? null : 'like')} className='h-11 w-11 rounded-full flex-row justify-center items-center mr-4' style={{ backgroundColor: 'rgba(11, 82, 151, .1)' }}>
                                <Image source={callFeedback === 'like' ? Icons.activeCallLike : Icons.callLike} className='w-6 h-6' />
                            </TouchableOpacity>
                        </View>
                    </View>
                    {/* Only show store review section for store calls */}
                    {isStoreCall ? (
                        <>
                            <Typography size={18} weight='600' color={Colors.white.dark}>You booked an order from {displayParticipantName}, rate them!</Typography>
                            <View className='flex-row items-center justify-between my-5'>
                                <View className='flex-row items-center'>
                                    <Image source={participantImage} className='w-8 h-8 rounded-full mr-2' />
                                    <Typography size={16} weight='400' color={Colors.white.light}>{displayParticipantName}</Typography>
                                </View>
                                <StarRating onChange={(val) => setRating(val)} />
                            </View>

                            <TextDescription maxChar={200} name="ratingText" title='Write a review' placeHolder='Enter text here' control={control} />
                        </>
                    ) : (
                        <View className='my-5'>
                            <Typography size={16} weight='400' color={Colors.gray.medium} style={{ textAlign: 'center' }}>
                                Reviews are only available for store calls. Thank you for your feedback!
                            </Typography>
                        </View>
                    )}
                    {/* </View> */}
                </View>
                <BlockUserModal visible={warningBack} onCancel={() => { router.replace("/(tabs)/Home"); setWarningBack(false); }} onClose={() => { router.push("/(tabs)/Home"); setWarningBack(false); }} onBlock={() => { router.push("/(tabs)/Home"); setWarningBack(false); }} title='Thank you for your feedback!'
                    subTitle1='Would you be kind enough to rate our app on your mobile app store?' showClosBtn={true} leftBtnText='Remind me later' rightBtnText='Rate KudiCall 🎊' variant="primary" />


            </KeyboardAwareScrollView>
            <Animated.View style={[
                {
                    position: 'absolute',
                    left: 20,
                    right: 20,
                    paddingTop: 16,
                    paddingBottom: 0,
                },
                buttonAnimatedStyle
            ]}>
                <AppButton title={'Submit'} disabled={!review || isUpdatingStoreReview} isLoading={isUpdatingStoreReview} handlePress={handleSubmit(onSubmit)} />
            </Animated.View>
        </Wrapper>

    )
}

export default CallRatings
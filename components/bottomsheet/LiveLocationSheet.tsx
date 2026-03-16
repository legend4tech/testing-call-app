import Typography from '@/components/formatting/Typography';
import { Colors } from '@/constants/Colors';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import AppButton from '../buttons/AppButton';
import FormField from '../formatting/FormField';
import { LocationFill } from '../icons/LocationFill';
import AppTabs from '../ui/AppTabs';
import { BottomSheetModal } from '../ui/CustomBottomSheet';

interface LiveLocationSheetProps {
    visible: boolean;
    onClose: () => void;
    onDelete?: () => void;
    onShare?: (durationMinutes: number, comment?: string) => void;
    snapPoints?: string[]
}



const LiveLocationSheet: React.FC<LiveLocationSheetProps> = ({ visible, onClose, snapPoints, onDelete, onShare }) => {
    const [active, setActive] = useState(15) // Store the value (15 minutes) instead of index
    const [desc, setDesc] = useState('');
    const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
    const { control } = useForm()
    const textInputRef = useRef<TextInput>(null);
    
    // Reset to 15 minutes (first tab) when sheet opens
    useEffect(() => {
        if (visible) {
            setActive(15); // Always select 15 minutes by default (value, not index)
        }
    }, [visible]);

    // Track keyboard visibility
    useEffect(() => {
        const keyboardWillShow = Keyboard.addListener(
            Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
            () => {
                setIsKeyboardVisible(true);
            }
        );
        const keyboardWillHide = Keyboard.addListener(
            Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
            () => {
                setIsKeyboardVisible(false);
            }
        );

        return () => {
            keyboardWillShow.remove();
            keyboardWillHide.remove();
        };
    }, []);
    
    // Dynamically adjust snapPoints based on keyboard visibility or text input
    const dynamicSnapPoints = useMemo(() => {
        if (isKeyboardVisible || desc.trim().length > 0) {
            return ['90%'];
        }
        return snapPoints || ['70%'];
    }, [isKeyboardVisible, desc, snapPoints]);

    const handleViewPress = () => {
        textInputRef.current?.focus();
    };

    const handleOutsidePress = () => {
        textInputRef.current?.blur();
        Keyboard.dismiss();
    };

    const handleContentPress = () => {
        // Dismiss keyboard when tapping on content areas
        textInputRef.current?.blur();
        Keyboard.dismiss();
    };
    const tabList = [
        { label: "15 minutes", value: 15, },
        { label: " 30 minutes", value: 30, },
        { label: " 1 hour", value: 60, },
        { label: "2 hours", value: 120, },

    ];

    const handleShare = () => {
        const selectedDuration = active || 15; // active now stores the value directly
        const comment = desc.trim() || undefined;
        if (onShare) {
            onShare(selectedDuration, comment);
        }
    };
    //   const tabs = [
    //     { id: 1, label: "All", key: "All" },
    //     { id: 2, label: "Unread", key: "Unread" },
    //     { id: 3, label: "Team", key: "Team" },
    //     { id: 4, label: "Favorite", key: "Favorite" },
    //   ]
    return (
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
            <BottomSheetModal visible={visible} onClose={onClose} backdropOpacity={0.5} snapPoints={dynamicSnapPoints} noPadding={true}>
                <Pressable 
                    onPress={handleContentPress}
                    style={{ flex: 1 }}
                >
                    <View className='flex-row items-center gap-3 mb-6 px-4'>
                        <LocationFill fill={Colors.white.mediumLight} width={24} height={24} />
                        <Typography size={20} weight="500" style={{ color: Colors.white.mediumLight, fontFamily: 'Nunito' }}>Share live location</Typography>
                    </View>

                    <View>
                        <Typography size={16} style={{paddingHorizontal: 16}} weight='400' color={Colors.white.dark}>How long would you like to share your location?</Typography>

                        <View className='mt-6'>
                            {/* <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {minutes.map((time, idx) => {
                    return(
                        <Pressable onPress={()=>setActive(idx)} key={idx} className={`mr-3 py-3 px-6 rounded-full`} style={active === idx ? styles.activeCat:styles.inActiveCat}>
                            <Typography size={14} weight='600' style={{color: '#ECECEC'}}>{time} minutes</Typography>
                        </Pressable>
                    )
                })}
            </ScrollView> */}
                            <Pressable onPress={handleContentPress}>
                                <AppTabs tabList={tabList} contentContainerStyle={{ paddingHorizontal: 16 }} selectedTab={active} setSelectedTab={(value) => {
                                    setActive(value); // value is already the duration (15, 30, 60, 120)
                                    handleContentPress();
                                }} />
                            </Pressable>
                            <Pressable onPress={handleContentPress}>
                                <FormField
                                    control={control}
                                    name="comment"
                                    placeholder="Comment"
                                    label="Optional"
                                    keyboardType="default"
                                    viewStyle={{ marginTop: 20, paddingHorizontal: 16 }}
                                />
                            </Pressable>

                            <View className='mt-6 px-4'>
                                <Pressable onPress={handleContentPress}>
                                    <Typography size={16} weight="500" color={Colors.gray.medium} style={{ marginBottom: 8 }}>Write a review</Typography>
                                </Pressable>
                                <Pressable 
                                    onPress={handleViewPress}
                                    onPressIn={(e) => {
                                        // Stop event propagation to prevent parent Pressable from firing
                                        e.stopPropagation();
                                    }}
                                    className='h-[125px] mb-2 rounded-[20px] px-5 py-2.5 bg-black-800'
                                >
                                    <TextInput
                                        ref={textInputRef}
                                        className="text-white w-full bg-transparent text-base font-semibold text-[16px] h-full"
                                        placeholder="Type here..."
                                        placeholderTextColor={Colors.white.dark}
                                        selectionColor="#ffffff"
                                        value={desc}
                                        onChangeText={setDesc}
                                        multiline
                                        numberOfLines={4}
                                        textAlignVertical="top"
                                        style={{
                                            minHeight: 100,
                                            maxHeight: 100,
                                        }}
                                        onBlur={() => {
                                            // Ensure keyboard is dismissed when input loses focus
                                            Keyboard.dismiss();
                                        }}
                                    />
                                </Pressable>
                                <Pressable onPress={handleContentPress}>
                                    <Typography size={16} weight='500' style={{ color: Colors.gray.medium }}>250 characters</Typography>
                                </Pressable>
                            </View>
                        </View>

                        <View className='flex-row justify-between items-center mt-6'>
                            <AppButton 
                                variant='secondary' 
                                title="Cancel" 
                                height={48} 
                                style={{ width: '48%' }} 
                                handlePress={() => {
                                    handleContentPress();
                                    onClose();
                                }} 
                            />
                            <AppButton 
                                title="Share" 
                                style={{ width: '48%' }} 
                                height={48} 
                                handlePress={() => {
                                    handleContentPress();
                                    handleShare();
                                }} 
                            />
                        </View>
                    </View>
                </Pressable>
            </BottomSheetModal>
        </KeyboardAvoidingView>
    )
}

export default LiveLocationSheet

const styles = StyleSheet.create({
    activeCat: {
        backgroundColor: 'rgba(0, 108, 96, 0.6)',
        borderWidth: 1,
        borderColor: '#00B4A0'
    },
    inActiveCat: {
        backgroundColor: '#292929'
    },
})
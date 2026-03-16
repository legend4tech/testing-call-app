
import Cuate from "@/assets/svgs/cuate.svg"
import AppButton from "@/components/buttons/AppButton"
import RadioBtn from "@/components/buttons/RadioBtn"
import Typography from "@/components/formatting/Typography"
import Wrapper from "@/components/ui/Wrapper"
import { Colors } from '@/constants/Colors'
import { router } from 'expo-router'
import React, { useEffect, useState } from 'react'
import { Pressable, StyleSheet, TextInput, View } from 'react-native'
import { KeyboardAwareScrollView, useKeyboardHandler } from "react-native-keyboard-controller"
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated"
import { useSafeAreaInsets } from 'react-native-safe-area-context'

const reasons = [
    { id: 1, label: "I changed my mind." },
    { id: 2, label: "I had network or technical issues" },
    { id: 3, label: "I wanted to chat instead" },
    { id: 4, label: "The vendor was too slow to respond" },
    { id: 5, label: "Other" },
]

const CancelRequest = () => {
    const [selectedReason, setSelectedReason] = useState<string>('')
    const [showInput, setShowInput] = useState(false)
    const [showFeedback, setShowFeedback] = useState(false)
    const insets = useSafeAreaInsets();
    const paddingb = 0
    
    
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
    
    useEffect(() => {
        if (selectedReason === "Other") {
            setShowInput(true)
        } else {
            setShowInput(false);
        }
    }, [selectedReason])

    const handleSubmit = () => {
        setShowFeedback(true)
        router.push("/(tabs)/Home")
        const timeout = setTimeout(() => {
            setShowFeedback(false)
        }, 500);

        return () => clearTimeout(timeout)
    }

    return (
        <Wrapper paddingH={0} useTopSafeArea={false} useBottomSafeArea={false}>
            <KeyboardAwareScrollView 
                bottomOffset={240}
                
                keyboardShouldPersistTaps="handled" 
                style={{ backgroundColor: Colors.primary.main, paddingHorizontal: 16 }}
                contentContainerStyle={{ paddingBottom: 140 }}
            >
                <View style={{ flex: 1, }}>
                    <View className="my-8 justify-center items-center">
                        <Cuate />
                    </View>
                    <Typography size={16} weight="400" color={Colors.white.light}>
                        We would like to know why you didn&apos;t continue with your call? This would help us improve your experience on KudiCall.
                    </Typography>

                    {reasons.map((reason) => {
                        const isSelected = selectedReason === reason.label;
                        return (
                            <Pressable
                                onPress={() => setSelectedReason(reason.label)}
                                key={reason.id}
                                className="flex-row items-center mt-8 gap-2"
                            >
                                <RadioBtn
                                    active={isSelected}
                                    handlePress={() => setSelectedReason(reason.label)}
                                />
                                <Typography size={16} weight="400" color={Colors.white.light}>
                                    {reason.label}
                                </Typography>
                            </Pressable>
                        );
                    })}

                    {selectedReason === "Other" && (
                        <View className="mt-3 ">
                            <Typography size={16} weight="500" color={Colors.gray.medium}>
                                Why did you decline this request?
                            </Typography>
                            <View className="h-[125px] my-2 rounded-[20px] px-5 py-2.5 bg-gray-100">
                                <TextInput
                                    style={styles.textStye}
                                    className="text-white w-full bg-transparent text-base font-semibold text-[16px]"
                                    placeholder="I had an emergency, I will continue later"
                                    placeholderTextColor={Colors.white.dark}
                                    selectionColor="#ffffff"
                                    multiline
                                    numberOfLines={4}
                                />
                            </View>
                        </View>
                    )}
                </View>
            </KeyboardAwareScrollView>

            {/* Animated button that moves with keyboard */}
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
                <AppButton title="Submit" handlePress={handleSubmit} />
            </Animated.View>
        </Wrapper>
    )
}

export default CancelRequest

const styles = StyleSheet.create({
    textStye: {
        fontFamily: "Nunito-SemiBold",
        fontWeight: "500",
        fontSize: 16
    }
})
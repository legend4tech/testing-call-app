import WifiOff from "@/assets/svgs/wifi-off-02.svg"
import AppButton from '@/components/buttons/AppButton'
import FormField from '@/components/formatting/FormField'
import Typography from '@/components/formatting/Typography'
import CallRoutingIcon from '@/components/icons/CallRoutingIcon'
import InfoCircleIcon from '@/components/icons/InfoCircleIcon'
import KudiLineIcon from "@/components/icons/KudiLineIcon"
import PhoneCallIcon from "@/components/icons/PhoneCallIcon"
import UsersIcon from '@/components/icons/UsersIcon'
import { BottomSheetModal } from '@/components/ui/CustomBottomSheet'
import TopHeader from '@/components/ui/TopHeader'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Keyboard, KeyboardAvoidingView, Platform, StyleSheet, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import PhoneMockup from '../../assets/svgs/phoneMockup.svg'

const ConnectKudiLine = () => {
    const { control } = useForm()
    const [showInfoSheet, setShowInfoSheet] = useState(false)
    const [otp, ] = useState(false)
    const insets = useSafeAreaInsets()
    return (
        <Wrapper useBottomSafeArea={false}>
            <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
                <KeyboardAvoidingView
                    style={{ flex: 1 }}
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                >
                    <View className="w-full h-full">
                        <View className='flex-row justify-between items-center '>

                            <TopHeader
                                title='Connect KudiLine'
                                otherStyle={{ paddingHorizontal: 0 }}

                            />
                            <View className=' gap-x-6 rounded-full  flex-row justify-center items-center'>
                                <KudiLineIcon/>
                                <TouchableOpacity onPress={() => setShowInfoSheet(true)}>

                                    <InfoCircleIcon />
                                </TouchableOpacity>
                            </View>
                        </View>
                        <View style={{ flex: 1, }} className="gap-y-4">
                            <FormField rules={{ required: 'this field is required' }} control={control} name='kudi_line_number' placeholder='What is your KudiLine?' label='Enter KudiLine' />
{   otp&&             <FormField rules={{ required: 'this field is required' }} control={control} name='kudi_line_otp' placeholder='What is your KudiLine?' label='Enter OTP' />
}          
                        </View>
                        <View style={{ position: "absolute", right: 20, left: 20, bottom: insets.bottom }}>
                            <AppButton title='Send OTP to my KuiLine' handlePress={() => { }} />
                        </View>
                    </View>
                </KeyboardAvoidingView>
            </TouchableWithoutFeedback>
            <BottomSheetModal scrollable snapPoints={['80%']} header={<Typography color="#B5B5B5" size={20} weight='700' >About KudiLine</Typography>} visible={showInfoSheet} onClose={() => setShowInfoSheet(false)}>
            <View className='items-center rounded-[20px] px-[36px] bg-[#141414]' style={{ paddingTop: 36, marginTop: 10 }}>

                <PhoneMockup />
            </View>
                <Typography size={16} weight='400' color={Colors.white.light} style={{ marginTop: 20 }}>KudiLine is a virtual number that gives your business an edge over competitions. With smart call routing, offline calls and more.  Connect your KudiLine to your store to enjoy the benefits:</Typography>

                <View className="flex-row items-center gap-x-4 mt-4">
                    <PhoneCallIcon/>
                    <Typography size={16} weight='400' color={Colors.white.light}  style={{ flexShrink: 1 }}>Virtual business number: Run your business from anywhere</Typography>
                </View>
              
               
                <View className="flex-row items-center gap-x-4 mt-4">
                    <UsersIcon/>
                    <Typography size={16} weight='400' color={Colors.white.light} style={{ flexShrink: 1 }}>Team calling: Everyone stays connected, no more missed calls</Typography>
                </View>
                <View className="flex-row items-center gap-x-4 mt-4">
                    <WifiOff/>
                    <Typography size={16} weight='400' color={Colors.white.light}  style={{ flexShrink: 1 }}>Offline Calls: Even when offline, you still get calls</Typography>
                </View>
                <View className="flex-row items-center gap-x-4 mt-4">
                    <CallRoutingIcon/>
                    <Typography size={16} weight='400' color={Colors.white.light}  style={{ flexShrink: 1 }}>Smart Call Routing: Calls are routed to the right team member</Typography>
                </View>
            </BottomSheetModal>
        </Wrapper>
    )
}

export default ConnectKudiLine

const styles = StyleSheet.create({})

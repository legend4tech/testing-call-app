import AppButton from '@/components/buttons/AppButton';
import BackButton from '@/components/buttons/BackButton';
import Typography from '@/components/formatting/Typography';
import { Naira } from '@/components/icons/Naira';
import ActiveCallCard from '@/components/ui/homeModules/ActiveCallCard';
import Wrapper from '@/components/ui/Wrapper';
import AmountCard from '@/components/wallets/AmountCard';
import { Colors } from '@/constants/Colors';
import images from '@/constants/images';
import { router, useLocalSearchParams } from 'expo-router';
import { goBack } from 'expo-router/build/global-state/routing';
import React, { useState } from 'react';
import { Image, ImageBackground, View } from 'react-native';

const RequestMoneyConfirm = () => {
    const [showPinModal, setShowpinModal] = useState(false)
    const { label } = useLocalSearchParams<{ label: string }>();

    const sendFunds = () => {
        if (label === 'onCall') {
            router.replace({
                pathname: "/(call)/PaymentSuccess",
                params: { label: "Your transaction was completed successfully", nextRoute: "/(buy)/CallInProgress", btnLabel: "Go back to chat", source: "onCall" },
            })
        } else {
            setShowpinModal(false)
            router.replace({
                pathname: "/(call)/PaymentSuccess",
                params: { label: "Your transaction was completed successfully", nextRoute: "/(wallet)/Wallet", btnLabel: "Return to call", source: "chat" },
            });
        }
    };

    return (
        <Wrapper useTopSafeArea={!label} paddingH={label === "onCall" ? 0 : 16} >
            <ImageBackground source={label === 'onCall' ? require("../../assets/images/call bg.png") : ""} className="h-full w-full" style={{ flex: 1 }} >
           

            {label === 'onCall' ? (
                <View className='mt-16'>

                <ActiveCallCard shopName={'Omar`s Kitchen'} timer={'00:01'} />
                </View>
            ) : (
                <></>
            )}
            <View className="h-full w-full py-[10px] flex-1 bg-primary px-4" style={{ borderTopRightRadius: label === 'onCall' ? 20 : 0, borderTopLeftRadius: label === 'onCall' ? 20 : 0,  }}>
                <View className="flex-row justify-between items-center px-0.5 mb-4">
                    <View className="flex-row items-center">
                        <BackButton handlePress={goBack} otherStyles="width: 10%" />
                        <Typography size={20} weight="700" style={{ marginLeft: 10, color: Colors.white.dark }}>Request money</Typography>
                    </View>
                    <AmountCard amount='200' />
                </View>

                <View className='flex-1'>
                    <Typography size={16} weight='400' color={Colors.white.dark} style={{ marginVertical: 16 }}>Confirm the transaction details</Typography>

                    <View className="flex-row justify-between items-center mb-4">
                        <Typography size={16} weight="400" color={Colors.white.main}>From</Typography>
                        <View className="flex-row items-center">
                            <Image source={images.avatar2} className="w-6 h-6 mr-2" />
                            <Typography size={16} weight="400" color={Colors.white.main}>Stephanie Sunday</Typography>
                        </View>
                    </View>
                    <View className="flex-row justify-between items-center mb-4">
                        <Typography size={16} weight="400" color={Colors.white.main}>To</Typography>
                        <View className="flex-row items-start justify-end w-2/5">
                            <Image source={images.avatar4} className="w-6 h-6 mr-2" />
                            <Typography size={16} weight="400" color={Colors.white.main}>Aaron Jewel</Typography>
                        </View>
                    </View>
                    <View className="flex-row justify-between items-center mb-4">
                        <Typography size={16} weight="400" color={Colors.white.main}>Amount</Typography>
                        <Typography size={16} weight="400" color={Colors.white.main}><Naira /> 200</Typography>
                    </View>
                </View>

            </View>
             </ImageBackground>
            <View className='px-4 absolute bottom-0 right-3 left-3'>

            <AppButton disabled={false} title="Send request" handlePress={sendFunds} style={{ marginVertical: 24, width: "100%" }} />
            </View>
        </Wrapper>
    );
}

export default RequestMoneyConfirm
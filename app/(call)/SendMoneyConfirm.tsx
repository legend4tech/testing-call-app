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
import React, { useEffect, useState } from 'react';
import { Image, ImageBackground, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const SendMoneyConfirm = () => {
    const [showPinModal, setShowpinModal] = useState(false)
    const insets=useSafeAreaInsets()
    const [code, setCode] = useState<string>('');
    const [isOtpValid, setIsOtpValid] = useState<boolean>(false);
    const { label, title, buttonTxt, action } = useLocalSearchParams<{ label: string, title: string, buttonTxt: string, action: string }>();

    useEffect(() => {
        if(label === 'onCall'){
            if (isOtpValid && code.length === 6) {
            setShowpinModal(false)
            router.replace({
                pathname: "/(call)/PaymentSuccess",
                params: { label: "Your transaction was completed successfully", nextRoute: "/(wallet)/Wallet", btnLabel: "Go back to chat" },
            });}
        }else{
            if (isOtpValid && code.length === 6) {
                setShowpinModal(false)
                router.replace({
                    pathname: "/(call)/PaymentSuccess",
                    params: { label: "Your transaction was completed successfully", nextRoute: "/(wallet)/Wallet", btnLabel: "Return to call" },
                });
            }
        }
    }, [isOtpValid, code, label]); 

    const handleConfirmNavigation = () => {
        if(action === 'fast-send'){
            router.replace({
                pathname: "/(call)/PaymentSuccess",
                params: { label: "Your transaction was completed successfully", nextRoute: "/(chats)/ChatBoard", btnLabel: "Go back to chat" },
            });
        }else{
            router.replace({
                pathname: "/(call)/ControlConfirm",
                params: { source: label },
            });
        }
    }

    return (
    <Wrapper useBottomSafeArea={false} useTopSafeArea={!label ||label === "chat"} paddingH={label === "onCall" ? 0 : 16} >
                    <ImageBackground source={label === 'onCall' ? require("../../assets/images/call bg.png") : ""} className="h-full w-full" style={{ flex: 1 }} >
                  
        
        {label === 'onCall' ? (
            <View className='mt-14'>

            <ActiveCallCard shopName={'Omar`s Kitchen'} timer={'00:01'} />
            </View>
        ) : (
            <></> 
        )}
        <View className={`h-full w-full py-[10px] ${label === 'onCall' ?"px-4":""} flex-1 bg-primary`} style={{ borderTopLeftRadius: label === 'onCall' ? 20 : 0, borderTopRightRadius: label === 'onCall' ? 20 : 0, paddingHorizontal: label === 'onCall' ? 10 : 0 }}>
            <View className="flex-row justify-between items-center mb-4" >
                <View className="flex-row items-center" >
                    <BackButton handlePress={goBack} otherStyles="width: 10%" />
                    <Typography size={20} weight="700" style={{ marginLeft: 10, color: Colors.white.dark }}>{title ??"Transfer "}</Typography>
                </View>
                <AmountCard amount='200'/>
            </View> 

            <View className='flex-1'>
                <Typography size={16} weight='400' color={Colors.white.dark} style={{marginVertical: 16}}>Confirm the transaction details</Typography>

                <View className="flex-row justify-between items-center mb-4">
				<Typography size={16} weight="400" color={Colors.white.dark}>From</Typography>
				<View className="flex-row items-center">
					<Image source={images.avatar2} className="w-6 h-6 mr-2"/>
					<Typography size={16} weight="400" color={Colors.white.dark}>Stephanie Sunday</Typography>
				</View>
			</View>
			<View className="flex-row justify-between items-center mb-4">
				<Typography size={16} weight="400" color={Colors.white.dark}>To</Typography>
				<View className="flex-row items-start justify-end w-2/5">
					<Image source={images.avatar4} className="w-6 h-6 mr-2"/>
					<Typography size={16} weight="400" color={Colors.white.dark}>Aaron Jewel</Typography>
				</View>
			</View>
			<View className="flex-row justify-between items-center mb-4">
				<Typography size={16} weight="400" color={Colors.white.dark}>Amount</Typography>
				<Typography size={16} weight="400" color={Colors.white.dark}><Naira/> 200</Typography>
			</View>
            </View>

        </View>
        {/* <PaymentConfirmModal isValid={isOtpValid} setCode={setCode} onValidityChange={setIsOtpValid} visible={showPinModal} onClose={()=>setShowpinModal(false)}/> */}
          </ImageBackground>
        <View className='absolute right-3 left-3 ' style={{ position: "absolute", right: 20, left: 20, bottom: insets.bottom }}>

        <AppButton disabled={false} title={buttonTxt ?? "Transfer"} handlePress={handleConfirmNavigation} style={{  width: "100%" }} />
        </View>
    </Wrapper>
  );
}

export default SendMoneyConfirm
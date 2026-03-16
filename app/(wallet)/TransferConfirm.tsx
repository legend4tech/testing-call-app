import AppButton from '@/components/buttons/AppButton';
import BackButton from '@/components/buttons/BackButton';
import Typography from '@/components/formatting/Typography';
import { Naira } from '@/components/icons/Naira';
import PaymentConfirmModal from '@/components/modals/PaymentConfirmModal';
import Wrapper from '@/components/ui/Wrapper';
import { Colors } from '@/constants/Colors';
import images from '@/constants/images';
import { router } from 'expo-router';
import { goBack } from 'expo-router/build/global-state/routing';
import React, { useEffect, useState } from 'react';
import { Image, View } from 'react-native';

const TransferConfirm = () => {
    const [showPinModal, setShowpinModal] = useState(false)
    const [code, setCode] = useState<string>('');
    const [isOtpValid, setIsOtpValid] = useState<boolean>(false);

    useEffect(() => {
        if (isOtpValid && code.length === 6) {
            setShowpinModal(false)
            router.replace({
                pathname: "/(wallet)/PaymentSuccess",
                params: { label: "Your transaction was completed successfully", nextRoute: "/(wallet)/Wallet" },
            });
        }
    }, [isOtpValid, code]);
    
    return (
    <Wrapper>
        <View className="h-full w-full py-[10px] flex-1 bg-primary">
            <View className="flex-row items-center">
                <BackButton handlePress={goBack} otherStyles="width: 10%" />
                <Typography size={20} weight="700" style={{ marginLeft: 10, color: Colors.white.dark }}>Transfer</Typography>
            </View>

            <View className='flex-1'>
                <Typography size={16} weight='400' color={Colors.gray.medium} style={{marginVertical: 16}}>Confirm the transaction details</Typography>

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
				<Typography size={16} weight="400" color={Colors.white.dark}><Naira /> 200</Typography>
			</View>
            </View>

        </View>
        <AppButton disabled={false} title="Transfer" handlePress={() => setShowpinModal(true)} style={{ marginVertical: 24, width: "100%" }} />
        <PaymentConfirmModal isValid={isOtpValid} setCode={setCode} onValidityChange={setIsOtpValid} visible={showPinModal} onClose={()=>setShowpinModal(false)}/>
    </Wrapper>
  );
}

export default TransferConfirm
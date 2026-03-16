import ConfirmTransaction from '@/components/bottomsheet/ConfirmTransaction'
import ConfirmWithdrawal from '@/components/bottomsheet/ConfirmWithdrawal'
import BackButton from '@/components/buttons/BackButton'
import GradientBtn from '@/components/buttons/GradientBtn'
import FormField from '@/components/formatting/FormField'
import Typography from '@/components/formatting/Typography'
import { Naira } from '@/components/icons/Naira'
import PaymentConfirmModal from '@/components/modals/PaymentConfirmModal'
import Wrapper from '@/components/ui/Wrapper'
import AmountCard from '@/components/wallets/AmountCard'
import { Colors } from '@/constants/Colors'
import Icons from '@/constants/Icons'
import { router } from 'expo-router'
import React, { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Image, Text, View } from 'react-native'

const SendMoney = () => {
    const goBack = () => router.back()
    const { control } = useForm();
    const [confirmTxn, setConfirmTxn] = useState(false)
    const [confirmWth, setConfirmWth] = useState(false)
    const [isEnabled, setIsEnabled] = useState(false);
    const [showPinModal, setShowpinModal] = useState(false)
    const [code, setCode] = useState<string>('');
    const [isOtpValid, setIsOtpValid] = useState<boolean>(false);

    const handleConfirm = () => {
        setConfirmTxn(false)

        setTimeout(()=>{
            setConfirmWth(true)
        }, 100)
    }

    useEffect(() => {
        if (isOtpValid && code.length === 6) {
            setShowpinModal(false)
            setConfirmTxn(false)
            router.replace({
                pathname: "/(wallet)/PaymentSuccess",
                params: { label: "Your transaction was completed successfully", nextRoute: "/(wallet)/Wallet" },
            });
        }
    }, [isOtpValid, code]);
    
  return (
    <Wrapper>
        <View className="h-full w-full py-[10px] flex-1 bg-primary">
            <View className="flex-row justify-between items-center px-0.5">
                <View className="flex-row items-center">
                    <BackButton handlePress={goBack} otherStyles="width: 10%" />
                    <Typography size={20} weight="700" style={{ marginLeft: 10, color: Colors.white.dark }}>Send money</Typography>
                </View>
                <AmountCard amount='200'/>
            </View> 

            <View className='bg-[#141414] mt-6 py-3 px-4 rounded-xl'>
				<View className="flex-row items-center mb-3">
					<Image source={Icons.mastercardIcon} className="h-6 w-6 mr-3"/>
					<Typography style={{ fontSize: 16, fontWeight: "500", color: Colors.white.light }}>Adegoke Williams Mitchel</Typography>
				</View>

				<Typography size={16} weight="400" color={Colors.gray.medium}>United Bank for Africa <Text style={{color: '#292929'}}>•</Text> 4567923458</Typography>
			</View>

            <FormField prefixText={<Naira/>} control={control} name="acc_number" placeholder="Enter amount" label="Enter amount" viewStyle={{ marginTop: 20 }} keyboardType="numeric"/>
        </View>
        <GradientBtn isLoading={false} disabled={false} title="Confirm" handlePress={()=>setConfirmTxn(true)} size={16} weight="600" color="#fff" />
        
        <ConfirmTransaction desc='Are you sure you want to proceed with this withdrawal from your wallet balance? This action cannot be undone.' visible={confirmTxn} title={'Confirm transaction'} snapPoints={['50%']} data={undefined} onConfirm={handleConfirm} onClose={()=>setConfirmTxn(false)}/>
        <ConfirmWithdrawal snapPoints={['45%']} value={isEnabled} onValueChange={setIsEnabled} height={408} visible={confirmWth} title={'2,000'} onClose={()=>setConfirmWth(false)}/>
        <PaymentConfirmModal isValid={isOtpValid} setCode={setCode} onValidityChange={setIsOtpValid} visible={showPinModal} onClose={()=>setShowpinModal(false)}/>
    </Wrapper>
  )
}

export default SendMoney
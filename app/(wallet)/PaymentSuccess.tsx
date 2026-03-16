import Typography from '@/components/formatting/Typography'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import images from '@/constants/images'
import { router, useLocalSearchParams } from 'expo-router'
import React, { useEffect } from 'react'
import { Image, View } from 'react-native'

const PaymentSuccess = () => {
    const { label, nextRoute } = useLocalSearchParams<{ label: string; nextRoute: any }>();

  useEffect(() => {
    const timeout = setTimeout(() => {
      router.replace(nextRoute || "/(wallet)/Wallet");
    }, 2500);

    return () => clearTimeout(timeout);
  }, [nextRoute]);
        
  return (
    <Wrapper>
        <View className="h-full w-full justify-center items-center flex-col py-[10px] flex-1 bg-primary">
            <View className='w-full items-center'>
                <Image source={images.paymentSuccssImg} className='w-[271px] h-[200px]'/>
                <Typography size={24} weight='800' color={Colors.white.dark} style={{marginTop: 59}}>Successful</Typography>
                <View className='w-[80%] mt-2'>
                    <Typography size={16} weight='500' color={Colors.white.dark} style={{textAlign: 'center'}}>{label || 'Your transaction was completed successfully'}</Typography>
                </View>
            </View>
        </View>
    </Wrapper>
  )
}

export default PaymentSuccess
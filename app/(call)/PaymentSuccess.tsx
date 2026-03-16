import GradientBtn from '@/components/buttons/GradientBtn'
import Typography from '@/components/formatting/Typography'
import ActiveCallCard from '@/components/ui/homeModules/ActiveCallCard'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import images from '@/constants/images'
import { useCart } from '@/hooks/useCart'
import { router, useLocalSearchParams } from 'expo-router'
import React, { useEffect } from 'react'
import { Image, View } from 'react-native'

const PaymentSuccess = () => {
    const { label, nextRoute, btnLabel, source } = useLocalSearchParams<{ label: string; nextRoute: any, btnLabel: string, source: string }>();
    const { clearCart } = useCart();

    // Always clear cart when payment success page loads (safety measure)
    useEffect(() => {
        const clearCartOnSuccess = async () => {
            try {
                await clearCart();
                console.log('✅ Cart cleared from PaymentSuccess page');
            } catch (error) {
                console.error('⚠️ Error clearing cart in PaymentSuccess:', error);
                // Don't show error to user - cart might already be cleared
            }
        };
        clearCartOnSuccess();
    }, [clearCart]);

    const handleNavigation = () => {
        if(source === 'onCall'){
            router.replace({
            pathname: nextRoute || "/(tabs)/Home",
            params: {fromCall: 'onCall'}
        })
        }else{
            router.replace({
            pathname: nextRoute || "/(tabs)/Home",
            params: {chatType: 'user', chatI: 76}
        })
        } 
    }

  return (
    <Wrapper useTopSafeArea={!source} paddingH={source === "onCall" ? 0 : 16} >
                    {/* <ImageBackground source={source === 'onCall' ? require("../../assets/images/call bg.png") : ""} className="h-full w-full" style={{ flex: 1 }} > */}
                   
        
        {source === 'onCall' ? (
            <View className='mt-16'>

            <ActiveCallCard shopName={'Omar`s Kitchen'} timer={'00:01'} />
            </View>
        ) : (
            <></> 
        )}
        <View className="h-full w-full justify-center items-center flex-col py-[10px] flex-1 bg-primary" style={{ borderTopLeftRadius: source === 'onCall' ? 20 : 0, borderTopRightRadius: source === 'onCall' ? 20 : 0, paddingHorizontal: source === 'onCall' ? 10 : 0 }}>
            <View className='w-full items-center'>
                <Image source={images.paymentSuccssImg} className='w-[271px] h-[200px] mb-10'/>
                <Typography size={24} weight='800' color={Colors.white.dark}>Successful</Typography>
                <View className='w-[100%] mt-2'>
                    <Typography size={16} weight='500' color={Colors.white.dark} style={{textAlign: 'center'}}>{label || 'You have successfully paid for this order, track your order in the accounts page.'}</Typography>
                </View>
            </View>
        </View>
         {/* </ImageBackground> */}
        <View className='px-4 absolute bottom-6 right-3 left-3 '>
            <GradientBtn disabled={false} title={btnLabel||"Return to home"} handlePress={handleNavigation} size={16} weight="600" color="#fff" />
        </View>
    </Wrapper>
  )
}

export default PaymentSuccess
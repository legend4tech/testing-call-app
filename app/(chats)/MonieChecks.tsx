import Typography from '@/components/formatting/Typography'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import { appData } from '@/data/dummyData'
import { router } from 'expo-router'
import React, { useEffect } from 'react'
import { Image, View } from 'react-native'

const MonieChecks = () => {

    useEffect(() => {
        const timer = setTimeout(() => {
            router.replace({
                pathname: "/(call)/ControlConfirm",
                params: { source: "chat" },
            });
        }, 3000); 

        return () => clearTimeout(timer); 
    }, []);

  return (
    <Wrapper>
        <View className="h-full w-full py-[10px] flex-col justify-center items-center flex-1 bg-primary">
            <View className='w-[118px] h-[118px] rounded-full bg-[#141414] justify-center items-center'>
                <Image source={{uri: appData.appLogo}} style={{ width: 41, height: 33, resizeMode: 'cover'}}/>
            </View>
            <Typography size={24} weight='800' color={Colors.white.mediumLight} style={{marginVertical: 16}}>Hold on</Typography>
            <Typography size={16} weight='500' color={Colors.white.dark}>We’re confirming your payment</Typography>
        </View>
    </Wrapper>
  )
}

export default MonieChecks
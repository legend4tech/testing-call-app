import BackButton from '@/components/buttons/BackButton'
import Typography from '@/components/formatting/Typography'
import Wrapper from '@/components/ui/Wrapper'
import { router } from 'expo-router'
import React from 'react'
import { View } from 'react-native'

const PrivacyPolicy = () => {
    const goBack = () => {
        router.back()
    }
    
  return (
    <Wrapper>
        <View className="h-full w-full py-[10px] flex-1 bg-primary">
            <View className="flex-row items-center px-3">
                <BackButton handlePress={goBack} otherStyles="width: 10%" />
                <Typography size={20} weight="700" style={{ marginLeft: 10, color: '#B5B5B5' }}> Privacy Policy </Typography>
            </View>
        </View>
    </Wrapper>
  )
}

export default PrivacyPolicy
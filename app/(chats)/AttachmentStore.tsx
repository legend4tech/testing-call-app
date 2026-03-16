import BackButton from '@/components/buttons/BackButton'
import Typography from '@/components/formatting/Typography'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import { router } from 'expo-router'
import { goBack } from 'expo-router/build/global-state/routing'
import React from 'react'
import { Pressable, View } from 'react-native'

const AttachmentStore = () => {
  return (
    <Wrapper>
        <View className="h-full w-full py-[10px] flex-1 bg-primary">
            <BackButton handlePress={goBack} otherStyles="width: 10%" />

            <View className='mt-6'>
                <Typography size={16} weight='400' color={Colors.white.dark}>What would you like to do?</Typography>

                <Pressable className='mt-4' onPress={()=>router.push({pathname:"/(product)/InstantProduct", params:{title: "Add product", source: 'chat'}})}>
                    <Typography size={18} weight='400' color={Colors.white.mediumLight}>Create product </Typography>
                </Pressable>

                <Pressable className='mt-4' onPress={()=>{}}>
                    <Typography size={18} weight='400' color={Colors.white.mediumLight}>Go to store</Typography>
                </Pressable>
            </View>
        </View>
    </Wrapper>
  )
}

export default AttachmentStore
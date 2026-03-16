import BackButton from '@/components/buttons/BackButton'
import Typography from '@/components/formatting/Typography'
import { CheckedAvatar } from '@/components/icons/CheckedAvatar'
import { GlobIcon } from '@/components/icons/GlobIcon'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import Icons from '@/constants/Icons'
import { goBack } from 'expo-router/build/global-state/routing'
import React from 'react'
import { Image, View } from 'react-native'

const OfficialProfile = () => {
  return (
    <Wrapper>
      <View className="h-full w-full py-4 flex-1 bg-primary">
        <BackButton handlePress={goBack} otherStyles="width: 10%" />

        <Image source={{uri: 'https://res.cloudinary.com/dlmrfu7uw/image/upload/v1756483306/logi_ntnks1.png'}} style={{width: 120, height: 120}} className='rounded-full self-center mt-4'/>
        <View className='flex-row items-center justify-center my-3'>
          <Typography size={20} weight="700" style={{color: Colors.white.mediumLight }}>OfficialKudiCall </Typography>
          <Image source={Icons.verified} className='h-[18px] w-[18px] rounded-full ml-2'/>
        </View>
        <Typography size={16} weight='400' color={Colors.white.dark} style={{textAlign: 'center'}}>This is the official KudiCall account</Typography>

        <View className='mt-9'>
            <View className='flex-row items-center gap-2 mb-4'>
                <CheckedAvatar/>
                <Typography size={18} weight='500'>About</Typography>
            </View>

            <Typography size={16} weight='400'>This is the official account of KudiCall , Where we send you feature updates, tips, updates to our terms of service, and general announcements. Our official account will have a blue verification badge, any message without the blue badge is not from us.</Typography>

            <View className='my-5 h-0.5 bg-[#292929]' />

            <View className='flex-row items-center mb-1 gap-2'>
                <GlobIcon/>
                <Typography size={18} weight='500'>Website</Typography>
            </View>

            <Typography size={16} weight='400' color={Colors.gray.medium}>Visit our website to learn more about our services</Typography>
            <Typography size={16} weight='400' color={Colors.primary.darkBlue} style={{textDecorationLine: 'underline', marginTop: 12}}>https://KudiCall.com</Typography>
        </View>
      </View>
    </Wrapper>
  )
}

export default OfficialProfile
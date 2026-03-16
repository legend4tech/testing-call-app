import Typography from '@/components/formatting/Typography'
import Wrapper from '@/components/ui/Wrapper'
import images from '@/constants/images'
import { RootState } from '@/redux/store'
import { useRouter } from 'expo-router'
import React, { useEffect } from 'react'
import { Image } from 'react-native'
import { View } from 'react-native'
import { useSelector } from 'react-redux'

const ProfileSuccessful = () => {
  const router = useRouter()
    const { userInfo  } = useSelector((state: RootState) => state.user)

  useEffect(() => {
    const timer  = setTimeout(() => {
      router.replace('/Home')
    }, 4000)

    return () => clearTimeout(timer)
  }, [router])
  return (
    <Wrapper>
      <View className='w-full h-full items-center justify-center flex-1'>
        {/* <Image   className='w-[180px] h-[180px] rounded-full mb-[100px]' resizeMode='contain' source={{ uri: userInfo.profile_image_url }}  /> */}
                  {userInfo?.profile_image_url ? (
          <Image source={{ uri: userInfo?.profile_image_url }} className='w-[180px] h-[180px] rounded-full mb-[100px]' resizeMode='cover'/>
        ) : (
          <Image source={images.avatar2} className="w-[36px] h-[36px] rounded-full" />
        )}
        <View>
          <Typography align='center' color='#858585' weight='800' size={24}>
          Successful
          </Typography>
          <Typography align='center' weight='500' size={16} color='#b5b5b5'>
            Your profile picture was set successfully
          </Typography>
          <Typography align='center' weight='500' size={16} color='#b5b5b5'>
          Happy calling!
          </Typography>
        </View>
      </View>
    </Wrapper>
  )
}

export default ProfileSuccessful
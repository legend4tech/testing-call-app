import { Colors } from '@/constants/Colors'
import images from '@/constants/images'
import React from 'react'
import { Image, View } from 'react-native'
import Typography from '@/components/formatting/Typography'

const UserQrCode = () => {
  return (
    <View className='mt-16 flex-col items-center justify-center'>
      <View className="bg-[#141414] py-7 px-14 rounded-[20px]">
        <Image
          source={images.qrCode}
          className="h-[165px] w-[189px] mx-auto bg-[#fff] rounded-xl"
          resizeMode="cover"
        />

        <View className='flex-row items-center gap-3 mt-10'>
          <Image source={images.avatar3} className="rounded-full w-12 h-12"/>
          <View>
             <Typography weight="400" size={16} color={Colors.white.mediumLight}>Stephanie Sunday</Typography>
             <Typography weight="400" size={14} color={Colors.white.dark}>1008925678</Typography>
             <Typography weight="400" size={14} color={Colors.gray.medium2}>KudiCall user</Typography>
          </View>
        </View>
      </View>

      <Typography color="#DC6803" style={{ marginTop: 79, textAlign: 'center', paddingHorizontal: 20 }} size={16}>Only share your QR code with people you want to contact you on KudiCall</Typography>
    </View>
  )
}

export default UserQrCode
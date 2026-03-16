import { Colors } from '@/constants/Colors'
import images from '@/constants/images'
import React from 'react'
import { Image, View } from 'react-native'
import Typography from '@/components/formatting/Typography'

const RecentCard = ({val, islast}: {val: any, islast: boolean}) => {
  return (
    <View className='flex-row items-center mb-3'>
        <View className={`w-10 h-10 relative mr-3 mb-4`}>
            <Image source={images.callerImg} className='w-10 h-10 rounded-full'/>
            <View className='bg-[#006C60] h-2.5 w-2.5 border border-white rounded-full absolute right-1'/>
        </View>
      <View className={`${islast ? 'mb-4':'border-b-[0.5px] border-b-gray-900 pb-4'} flex-1`}>
        <Typography size={18} color={Colors.white.light} weight='400'>{val.name}</Typography>
      </View>
    </View>
  )
}

export default RecentCard
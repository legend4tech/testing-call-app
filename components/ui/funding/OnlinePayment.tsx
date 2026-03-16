import Typography from '@/components/formatting/Typography'
import { Colors } from '@/constants/Colors'
import { paymentMethod } from '@/data/dummyData'
import React from 'react'
import { TouchableOpacity, View } from 'react-native'

const OnlinePayment = () => {
  return (
    <View  style={{paddingHorizontal:16}}>
      <Typography size={16} weight='400' color={Colors.gray.medium} style={{marginVertical: 16}}>Select your preferred payment gateway</Typography>

      {paymentMethod.map(item => (
        <TouchableOpacity key={item.id} className='flex-row items-start bg-black-800 mb-4 py-2 px-3 rounded'>
          <View className='w-12 h-12 rounded-full bg-gray-900 flex-row justify-center items-center'>
            <item.icon/>
          </View>
          <View className='ml-4 flex-1'>
            <Typography size={16} weight='600' color={Colors.white.light}>{item.name}</Typography>
            <Typography size={14} weight='400' color={Colors.gray.medium}>{item.desc}</Typography>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  )
}

export default OnlinePayment
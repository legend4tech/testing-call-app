import { Colors } from '@/constants/Colors'
import images from '@/constants/images'
import { Ionicons } from '@expo/vector-icons'
import React from 'react'
import { Image, View } from 'react-native'
import AppButton from '../buttons/AppButton'
import Typography from '@/components/formatting/Typography'
import { Naira } from '../icons/Naira'

interface OrderCardProps{
  data: any
}

const OrderCard:React.FC<OrderCardProps> = ({data}) => {

  const isUser = data.sender === 'user';
  const orderComplete = data.data.status === 'paid'
  const btnLabel = orderComplete ? 'Track order' : 'View cart'

  return (
    <View className={`mb-6 ${isUser ? 'items-end' : 'items-start'}`}>
      <View className={`${!isUser?'flex-row-reverse':'flex-row'} justify-between bg-black-800 px-3 py-2 rounded-lg w-fit max-w-[85%]`}>
        <View className={`${!isUser?'flex-row-reverse':'flex-row'} items-start`}>
          <Image source={images.exampleProduct} className={`w-[101px] h-[90px] rounded-lg ${isUser?'mr-2':'ml-2'}`}/>
          <Typography size={16} weight='400' color={'#F7F7F7'}>{!orderComplete ? `${data.data.itemCount} products`:data.data.orderId}</Typography>
        </View>
        <View className={`flex-1 ${isUser?'items-end':'items-start'}`}>
          <Typography size={16} weight='500' color={'#F7F7F7'}><Naira/> {data.data.price}</Typography>
          <View className='flex-row items-center mt-1 w-fit my-2'>
            <Typography size={14} weight='500' color={Colors.gray.medium}>{new Date(data.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Typography>
            <Ionicons name="checkmark-done" size={24} color="#0B5297" className='ml-2.5'/>
          </View>
          <AppButton disabled={!orderComplete} title={btnLabel} style={{width: 114,}} height={40}/>
        </View>
      </View>
    </View>
  )
}

export default OrderCard
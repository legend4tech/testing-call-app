import { Colors } from '@/constants/Colors'
import images from '@/constants/images'
import { Ionicons } from '@expo/vector-icons'
import React from 'react'
import { Image, View } from 'react-native'
import AppButton from '../buttons/AppButton'
import Typography from '@/components/formatting/Typography'

interface MapPreviewProps {
  msg: any
}

const MapPreview: React.FC<MapPreviewProps> = ({ msg }) => {

  const isUser = msg.sender === 'user';
  return (
    <View className={`${isUser ? 'items-end' : 'items-start'} mb-6`}>
      <View className={`bg-black-800 rounded-lg w-fit max-w-[85%] overflow-hidden`}>
        <Image source={images.map} className='h-[112px]' />
        <View className={`${isUser ? 'items-end' : 'items-start'} py-2 px-3`}>
          <View className={`${!isUser ? 'items-end' : 'items-start'} w-full`}>
            {msg.endBy && <Typography size={16} weight='600' color={'#DC6803'}>Ended{msg.endBy}</Typography>}
            {msg.text && <Typography size={18} weight='400' color='#F7F7F7'>{msg.text}</Typography>}
          </View>
          <View className='flex-row items-center mt-2 w-fit'>
            <Typography size={14} weight='500' color={Colors.gray.medium}>
              {msg?.createdAt
                ? new Date(msg.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
                : 'Invalid Date'}
            </Typography>
            {msg.sender != 'ai' && <Ionicons name="checkmark-done" size={24} color="#0B5297" className='ml-2.5' />}
          </View>
          {msg.stilActive && <AppButton title={'Stop'} variant='danger' style={{ width: 114, marginTop: 8 }} height={40} />}
        </View>
      </View>
    </View>
  )
}

export default MapPreview
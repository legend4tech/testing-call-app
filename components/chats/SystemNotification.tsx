import React from 'react'
import { View } from 'react-native'
import Typography from '@/components/formatting/Typography'

interface SystemNotificationProps{
  text: any
}

const SystemNotification:React.FC<SystemNotificationProps> = ({text}) => {

  return (
    <View className="items-center mb-4">
      <Typography size={16} weight='600' color={'#DC6803'}>{text?.text}</Typography>
    </View>
  )
}

export default SystemNotification
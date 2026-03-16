import { Colors } from '@/constants/Colors'
import React from 'react'
import { View } from 'react-native'
import Typography from '@/components/formatting/Typography'

interface DateSeparatorProps{
  date: Date
}

const DateSeparator:React.FC<DateSeparatorProps> = ({date}) => {
  return (
    <View className="items-center mb-4">
      <Typography size={16} weight='600' color={Colors.white.dark}>{date.toDateString() === new Date().toDateString() ? 'Today' : date.toDateString()}</Typography>
    </View>
  )
}

export default DateSeparator
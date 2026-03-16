import Typography from '@/components/formatting/Typography'
import { Colors } from '@/constants/Colors'
import { Ionicons } from '@expo/vector-icons'
import React from 'react'
import { View } from 'react-native'

interface StatusItemProps {
  title: string
  value: string | number
  color?: string
  icon?: React.ReactNode
}

const StatusItem = ({ title, value, color = Colors.white.dark, icon }: StatusItemProps) => {
  return (
    <View className="mt-6 px-3">
      <Typography size={18} weight='400'>{title}</Typography>
      <View className='flex-row items-center gap-2'>
        <Typography size={14} weight='500' color={Colors.gray.medium}>Sept 14, 2024</Typography>
        <Typography size={14} weight='500' color={Colors.gray.medium2}>•</Typography>
        <Typography size={14} weight='500' color={Colors.gray.medium}>11:15 AM</Typography>
        <Ionicons name="checkmark-done" size={24} color={title === "Seen" ? Colors.primary.darkBlue : Colors.gray.medium} />
      </View>
    </View>
  )
}

export default StatusItem
import { Colors } from '@/constants/Colors'
import { Message } from '@/helpers/types/types'
import React from 'react'
import { View } from 'react-native'
import Typography from '@/components/formatting/Typography'
import SuggestionBlockCard from './SuggestionBlockCard'

interface SuggestionBlockProps{
  data: Message
}

const SuggestionBlock:React.FC<SuggestionBlockProps> = ({data}) => {
  return (
    <View className='w-fit max-w-[85%]'>
      <Typography size={18} weight='400' color='#F7F7F7'>{data.text}</Typography>
      <View>
        <SuggestionBlockCard data={data.data}/>
      </View>
      <Typography size={14} weight='500' color={Colors.gray.medium}>{new Date(data.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Typography>
    </View>
  )
}

export default SuggestionBlock
import Typography from '@/components/formatting/Typography'
import { Colors } from '@/constants/Colors'
import React from 'react'
import { Image, Pressable } from 'react-native'

interface OptionsCardProps{
    val: any
    onPress?:()=>void
}

const OptionsCard = ({val,onPress}:OptionsCardProps) => {
  return (
    <Pressable     onPress={(e) => {
        e.stopPropagation(); // Prevent event from bubbling up
       
        onPress?.();
      }} 
      className='w-[193px] bg-[#141414] px-3 rounded-xl h-[120px] mr-3 flex-col justify-center'>
        {val.logo != null &&<Image source={val.logo} className='w-10 h-10 rounded-lg mb-3'/>}
        <Typography size={14} weight='400' color={Colors.gray.medium}>{val.name}</Typography>
    </Pressable>
  )
}

export default OptionsCard
import Typography from '@/components/formatting/Typography'
import { LinkIcon } from '@/components/icons/LinkIcon'
import React from 'react'
import { TouchableOpacity, View } from 'react-native'
import { Colors } from '@/constants/Colors'

interface Props{
    file?: any
    onPress?: ()=>void
}

const LinkComponent = ({ file, onPress }: Props) => {
  return (
    <TouchableOpacity onPress={onPress} className='h-[127px] w-full bg-black-800 mt-3 rounded-md overflow-hidden'>
      <View className='flex-row h-16 justify-center items-center bg-[#292929]'>
        <LinkIcon />
      </View>
      <View className='flex-col flex-1 px-1 justify-center gap-1'>
        <Typography size={12} weight='500' color={Colors.white.dark} numberOfLines={1}>Comment appear here</Typography>
        <Typography size={10} weight='500' color={Colors.white.dark} numberOfLines={1}>https://music.youtube.com/watch</Typography>
      </View>
    </TouchableOpacity>
  )
}

export default LinkComponent
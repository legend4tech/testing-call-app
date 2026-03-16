import { RootState } from '@/redux/store'
import { router } from 'expo-router'
import React from 'react'
import { TouchableOpacity } from 'react-native'
import { useSelector } from 'react-redux'
import Typography from '@/components/formatting/Typography'
import { LocationIcon } from '../icons/Location'

interface LocationBtnProps{
  height?: number;
  onClose?: ()=>void
}

export const LocationBtn = ({ height = 32, onClose }: LocationBtnProps) => {

  const {userInfo,userCity}=useSelector((state:RootState)=>state.user)

  return (
    <TouchableOpacity
      onPress={() => {router.push('/FilterLocation'); onClose?.()}}
      className="flex-row items-center border-[0.4px] border-white/20 w-[70px] px-2 justify-between rounded-[300px] bg-[#8F8F8F0D]"
      style={{ height }}
    >
      <LocationIcon />
      <Typography style={{ color: '#8F8F8F', marginLeft: 2 }} size={12} weight="600" numberOfLines={1}>{userCity?.slice(0, 5)||userInfo?.city?.slice(0, 5) }..</Typography>
    </TouchableOpacity>
  )
}

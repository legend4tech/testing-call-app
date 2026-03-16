import Typography from '@/components/formatting/Typography';
import { Colors } from '@/constants/Colors';
import { Octicons } from '@expo/vector-icons';
import React from 'react';
import { Image, Pressable, View } from 'react-native';

interface UserOnCallCardProps{
    featuredImage: any;
    call_request?: string;
    setToggleView: ()=>void;
    userName?: string;
    /** Label for the toggle - "Your request" (callee viewing) or "My request" (caller viewing) */
    toggleLabel?: string;
}

const UserOnCallCard:React.FC<UserOnCallCardProps> = ({featuredImage, setToggleView, userName, toggleLabel, call_request}) => {
  const hasCallRequest = call_request && typeof call_request === 'string' && call_request.trim() !== '';
  const label = toggleLabel ?? userName ?? 'My request';

  return (
    <Pressable onPress={setToggleView} className='bg-[#141414] w-full rounded-[20px] p-5 flex-row justify-between items-center'>
        <View className='flex-row items-center'>
            <Image source={featuredImage} className='w-6 h-6 rounded-full mr-3'/>
            <Typography color={Colors.white.light2} size={18} weight='500'>{label}</Typography>
        </View>
        {hasCallRequest && (
          <Octicons onPress={setToggleView} name="chevron-down" size={24} color={Colors.gray.medium} />
        )}
   </Pressable>
  )
}

export default UserOnCallCard
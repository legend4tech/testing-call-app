import { Colors } from '@/constants/Colors';
import React from 'react';
import { Image, TouchableOpacity, View } from 'react-native';
import Typography from '@/components/formatting/Typography';

interface EmptyProduct{
    image?: any;
    text?: string;
    actionText?: string;
    onActionBtnClick?: ()=>void
}

const EmptyProduct:React.FC<EmptyProduct> = ({image, text, actionText}) => {
  return (
    <View className='flex-col justify-center items-center my-5'>
      <Image source={image} className='h-16 w-16 mb-6'/>
      <Typography size={18} weight='500' color={Colors.gray.medium}>{text}</Typography>
      <TouchableOpacity>
         <Typography size={18} weight='500' color={Colors.primary.darkBlue}>{actionText}</Typography>
      </TouchableOpacity>
    </View>
  )
}

export default EmptyProduct
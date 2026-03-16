import Typography from '@/components/formatting/Typography';
import { Colors } from '@/constants/Colors';
import React from 'react';
import { Image, Pressable } from 'react-native';

interface ProductOverlayProps{
    val: any;
    onPress?:(name:string)=>void
}

const ProductOverlay = ({val,onPress}:ProductOverlayProps) => {

  return (
    <>
   { val?.keywords?.map((item:any)=> <Pressable key={item.id} onPress={() => onPress?.(item.name)} className='flex-row items-center p-2 bg-[#292929] rounded-[12px] mr-3'>
        {val.logo && <Image source={val.logo} className='w-8 h-8 rounded-[6px] mr-2'/>}
        <Typography size={14} weight='500' color={Colors.gray.medium}>
          {item.name} ({item.total_stores || 0})
        </Typography>
    </Pressable>)}
    
    </>
  )
}

export default ProductOverlay
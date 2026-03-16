import Typography from '@/components/formatting/Typography';
import { Naira } from '@/components/icons/Naira';
import { Colors } from '@/constants/Colors';
import React from 'react';
import { Image, View } from 'react-native';

interface ReviewCartCardProps{
    data: any;
    lastItem: boolean;
    quantity: number;
    onIncrement: () => void;
    onDecrement: () => void;
}

export default function ReviewCartCard({data, lastItem, quantity, onIncrement, onDecrement}: ReviewCartCardProps) {
  // Get product image from multiple possible fields
  const productImage = data?.product_image_url
    || data?.product_image_id
    || data?.images?.[0]?.url
    || data?.images?.[0]?.uri
    || data?.image_url
    || data?.image
    || '';

  return (
    <View className='flex-row items-center mb-3'>
      {productImage ? (
        <Image 
          source={{uri: productImage}} 
          className='h-16 w-16 rounded-xl mr-3 mb-3'
          resizeMode="cover"
        />
      ) : (
        <View className='h-16 w-16 rounded-xl mr-3 mb-3 bg-gray-800 items-center justify-center'>
          <Typography size={12} color={Colors.gray.medium}>No Image</Typography>
        </View>
      )}
      <View className={`flex-1 ${!lastItem?'border-b-[0.5px] border-b-gray-900':''} pb-3`} style={{ minWidth: 0 }}>
        <View className='flex-row justify-between items-center'>
            <View style={{ flex: 1, marginRight: 8, minWidth: 0, flexShrink: 1 }}>
                <Typography size={18} weight='700' style={{color: Colors.white.light}} numberOfLines={1} ellipsizeMode="tail">{data.name}</Typography>
                {data.desc && (
                  <Typography 
                    size={14} 
                    weight='400' 
                    style={{color:Colors.white.dark, marginTop: 3}} 
                    numberOfLines={1} 
                    ellipsizeMode="tail"
                  >
                    {data.desc}
                  </Typography>
                )}
                <Typography size={18} weight='700' style={{color: Colors.gray.medium, marginTop: 4}}>{quantity}</Typography>
            </View>
            <View className='flex-row items-center gap-0.5' style={{ flexShrink: 0 }}>
              <Naira width={11} height={11}/>
              <Typography style={{color: Colors.white.light}} size={16} weight='600'>{data.price}</Typography>
            </View>
        </View>
      </View>
    </View>
  )
}


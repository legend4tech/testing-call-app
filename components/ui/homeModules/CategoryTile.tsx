import Typography from '@/components/formatting/Typography';

import { Colors } from '@/constants/Colors';

import images from '@/constants/images';

import { LinearGradient } from 'expo-linear-gradient';

import React, { useRef } from 'react';

import { ImageBackground, TouchableOpacity, View } from 'react-native';



type CategoryTileProps = {

  image: any;

  title: string;

  available: number;

  isLast: boolean;

  onPress: () => void;

};



// Only use uri for remote URLs - relative paths like ./assets/icons cause Metro ENOENT errors
const isValidImageUri = (uri: any): uri is string =>
  !!uri && typeof uri === 'string' && (uri.startsWith('http://') || uri.startsWith('https://'));

export default function CategoryTile({ image, title, available, onPress, isLast }: CategoryTileProps) {

  const isProcessingRef = useRef(false);



  const handlePress = () => {

    if (isProcessingRef.current) return;

    

    isProcessingRef.current = true;

    onPress();

    

    setTimeout(() => {

      isProcessingRef.current = false;

    }, 500);

  };

  const imageSource = isValidImageUri(image) ? { uri: image } : images.storeImg;



  return (

    <TouchableOpacity className={`w-[110px] h-[110px] rounded-xl overflow-hidden ${isLast ? '' : 'mr-3'}`} onPress={handlePress}>

      <ImageBackground source={imageSource} className="flex-1 justify-end" imageStyle={{ borderRadius: 12 }}>

        <LinearGradient

          colors={['transparent', 'rgba(0,0,0,0.5)', 'rgba(0,0,0,0.9)']}

          style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '50%' }}

        />

        <View className="flex-col pb-1 items-center">

          <Typography numberOfLines={1} style={{fontSize: 14, fontWeight: "600", textTransform: "capitalize", color: Colors.white.medium, fontFamily: "Nunito" }} size={14} weight="600" color={Colors.white.medium} >{title}</Typography>

          <View className="flex-row items-center">     

            <View className="w-[6px] h-[6px] rounded-full bg-[#00A98E] border border-white mr-1" />

            <Typography numberOfLines={1} size={12} weight="400" color={Colors.gray.medium} style={{ fontFamily: 'Nunito' ,textTransform: 'capitalize'}} > {available} available </Typography>

          </View>

        </View>

      </ImageBackground>

    </TouchableOpacity>

  );

}


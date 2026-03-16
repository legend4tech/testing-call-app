import Icons from '@/constants/Icons';
import React from 'react';
import { Image } from 'react-native';

interface StoreIconProps{
  width?: number;
  height?: number;
  color?: string;
  strokeWidth?: number;
}

export const StoreIcon = ({
  width = 24,
  height = 24,
  color = "#8F8F8F",
  strokeWidth = 1.5,
}: StoreIconProps) => {
  return (
    <Image
      source={Icons.shop_outlined}
      style={{ width, height, tintColor: color }}
    />
  );
};

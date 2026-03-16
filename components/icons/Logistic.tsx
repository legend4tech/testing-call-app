import React from 'react';
import { Image } from 'react-native';

export const Logistic = ({color}:{color: string}) => {
  return (
    <Image
      source={{uri:'https://res.cloudinary.com/dlmrfu7uw/image/upload/v1756809754/truck_hdekn5.png'}}
      style={{ width:24, height:24, tintColor: color }}
    />
  );
};
import React from 'react';
import { Image } from 'react-native';

export const SchoolIcon = ({color}:{color: string}) => {
  return (
    <Image
      source={{uri:'https://res.cloudinary.com/dlmrfu7uw/image/upload/v1756809753/book-saved_o73d46.png'}}
      style={{ width:24, height:24, tintColor: color }}
    />
  );
};

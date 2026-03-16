import React from 'react';
import { Image } from 'react-native';

export const GasStationIcon = ({color}:{color: string}) => {
  return (
    <Image
      source={{uri:'https://res.cloudinary.com/dlmrfu7uw/image/upload/v1756809406/gas-station_nr5zgd.png'}}
      style={{ width:24, height:24, tintColor: color }}
    />
  );
};

import React from 'react';
import type { SvgProps } from 'react-native-svg';
import Svg, { Path } from 'react-native-svg';

export const CheckedAvatar = (props: SvgProps) => {
  return (
    <Svg width="20" height="20" viewBox="0 0 20 20" fill="none" {...props}>
        <Path d="M10.0007 10.0013C12.3018 10.0013 14.1673 8.13582 14.1673 5.83464C14.1673 3.53345 12.3018 1.66797 10.0007 1.66797C7.69946 1.66797 5.83398 3.53345 5.83398 5.83464C5.83398 8.13582 7.69946 10.0013 10.0007 10.0013Z" stroke="#F7F7F7" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        <Path d="M2.8418 18.3333C2.8418 15.1083 6.05013 12.5 10.0001 12.5C10.8001 12.5 11.5751 12.6083 12.3001 12.8083" stroke="#F7F7F7" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        <Path d="M18.3327 15.0013C18.3327 15.6263 18.1577 16.218 17.8494 16.718C17.6744 17.018 17.4494 17.2846 17.191 17.5013C16.6077 18.0263 15.841 18.3346 14.9993 18.3346C13.7827 18.3346 12.7243 17.6846 12.1493 16.718C11.841 16.218 11.666 15.6263 11.666 15.0013C11.666 13.9513 12.1493 13.0096 12.916 12.4013C13.491 11.943 14.216 11.668 14.9993 11.668C16.841 11.668 18.3327 13.1596 18.3327 15.0013Z" stroke="#F7F7F7" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"/>
        <Path d="M13.6992 15.0002L14.5242 15.8252L16.2992 14.1836" stroke="#F7F7F7" strokeWidth="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </Svg>
  );
};

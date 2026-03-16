import React from 'react';
import type { SvgProps } from 'react-native-svg';
import Svg, { Path } from 'react-native-svg';

interface AvatarProps extends SvgProps {
  strokeColor?: string;
  strokeWidth?: string | number;
}

export const Avatar = ({ strokeColor = "#8F8F8F", strokeWidth = "1.5", ...props }: AvatarProps) => {
  return (
    <Svg width="20" height="21" viewBox="0 0 20 21" fill="none" {...props}>
        <Path 
          d="M10.1331 9.55817C10.0498 9.54984 9.9498 9.54984 9.85814 9.55817C7.8748 9.4915 6.2998 7.8665 6.2998 5.8665C6.2998 3.82484 7.9498 2.1665 9.9998 2.1665C12.0415 2.1665 13.6998 3.82484 13.6998 5.8665C13.6915 7.8665 12.1165 9.4915 10.1331 9.55817Z" 
          stroke={strokeColor} 
          strokeWidth={strokeWidth} 
          strokeLinecap="round" 
          strokeLinejoin="round"
        />
        <Path 
          d="M5.9666 12.6335C3.94993 13.9835 3.94993 16.1835 5.9666 17.5252C8.25827 19.0585 12.0166 19.0585 14.3083 17.5252C16.3249 16.1752 16.3249 13.9752 14.3083 12.6335C12.0249 11.1085 8.2666 11.1085 5.9666 12.6335Z" 
          stroke={strokeColor} 
          strokeWidth={strokeWidth} 
          strokeLinecap="round" 
          strokeLinejoin="round"
        />
    </Svg>
  );
};

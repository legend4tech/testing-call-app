import React from 'react';
import type { SvgProps } from 'react-native-svg';
import Svg, { Path } from 'react-native-svg';

interface ShareIconProps extends SvgProps {
  width?: number;
  height?: number;
  color?: string;
  strokeWidth?: number;
}

export const ShareIcon = ({
  width = 24,
  height = 24,
  color = "#8F8F8F",
  strokeWidth = 1.5,
  ...props
}: ShareIconProps) => {
  return (
    <Svg 
      width={width} 
      height={height} 
      viewBox="0 0 24 24" 
      fill="none"
      {...props}
    >
      <Path d="M11.9902 8.98595V3.31543V8.98595Z" fill={color}/>
      <Path 
        d="M11.9902 8.98595V3.31543" 
        stroke={color} 
        strokeWidth={strokeWidth} 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
      <Path d="M11.9902 20.6705V15V20.6705Z" fill={color}/>
      <Path 
        d="M11.9902 20.6705V15" 
        stroke={color} 
        strokeWidth={strokeWidth} 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
      <Path d="M20.6703 12.0001L15 11.9482L20.6703 12.0001Z" fill={color}/>
      <Path 
        d="M20.6703 12.0001L15 11.9482" 
        stroke={color} 
        strokeWidth={strokeWidth} 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
      <Path 
        d="M9.00037 12.0001L3.33008 11.9482" 
        stroke={color} 
        strokeWidth={strokeWidth} 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
      <Path 
        d="M14.9999 5.99998C14.9999 5.99998 12.7904 3.00001 11.9999 3C11.2093 2.99999 9 6 9 6" 
        stroke={color} 
        strokeWidth={strokeWidth} 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
      <Path 
        d="M5.99998 15C5.99998 15 3.00001 12.7905 3 12C2.99999 11.2094 6 9 6 9" 
        stroke={color} 
        strokeWidth={strokeWidth} 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
      <Path 
        d="M18 9C18 9 21 11.2095 21 12C21 12.7906 18 15 18 15" 
        stroke={color} 
        strokeWidth={strokeWidth} 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
      <Path 
        d="M9 18C9 18 11.2094 21 11.9999 21C12.7905 21 14.9999 18 14.9999 18" 
        stroke={color} 
        strokeWidth={strokeWidth} 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
    </Svg>
  );
};

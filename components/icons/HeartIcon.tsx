import React from 'react';
import Svg, { Path, SvgProps } from 'react-native-svg';

interface HeartIconProps extends SvgProps {
  width?: number;
  height?: number;
  strokeColor?: string;
  strokeWidth?: number;
}

export const HeartIcon = ({
  width = 22,
  height = 20,
  strokeColor = "#DADADA",
  strokeWidth = 1.5,
  ...props
}: HeartIconProps) => {
  return (
    <Svg width={width} height={height} viewBox="0 0 24 24" fill="none" {...props}>
      <Path d="M12.62 20.8101C12.28 20.9301 11.72 20.9301 11.38 20.8101C8.48 19.8201 2 15.6901 2 8.6901C2 5.6001 4.49 3.1001 7.56 3.1001C9.38 3.1001 10.99 3.9801 12 5.3401C13.01 3.9801 14.63 3.1001 16.44 3.1001C19.51 3.1001 22 5.6001 22 8.6901C22 15.6901 15.52 19.8201 12.62 20.8101Z" 
      stroke={strokeColor} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
  );
};
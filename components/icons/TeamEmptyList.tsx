import React from 'react';
import type { SvgProps } from 'react-native-svg';
import Svg, { Defs, G, LinearGradient, Path, Stop } from 'react-native-svg';

interface TeamEmptyListProps extends SvgProps {
  width?: number;
  height?: number;
}

export const TeamEmptyList = ({
  width = 64,
  height = 64,
  ...props
}: TeamEmptyListProps) => {
  return (
    <Svg 
      width={width} 
      height={height} 
      viewBox="0 0 64 64" 
      fill="none"
      {...props}
    >
      <G opacity="0.218771">
        <Path 
          d="M32 0C49.6608 0 64 14.3392 64 32C64 49.6608 49.6608 64 32 64C14.3392 64 0 49.6608 0 32C0 14.3392 14.3392 0 32 0Z" 
          fill="url(#paint0_linear_984_18729)"
        />
      </G>

      <Defs>
        <LinearGradient 
          id="paint0_linear_984_18729" 
          x1="25.8462" 
          y1="6.85714" 
          x2="21.1087" 
          y2="56.1755" 
          gradientUnits="userSpaceOnUse"
        >
          <Stop stopColor="#FDB022" />
          <Stop offset={1} stopColor="#B54708" />
        </LinearGradient>
      </Defs>
    </Svg>
  );
};

export default TeamEmptyList;


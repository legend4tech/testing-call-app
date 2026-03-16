import React from 'react';
import type { SvgProps } from 'react-native-svg';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

const GRADIENT_COORDS = {
  first: {
    x1: 12.9341,
    y1: 3.52023,
    x2: 12.1154,
    y2: 12.0522,
  },
  second: {
    x1: 12.4203,
    y1: 16.0365,
    x2: 11.8934,
    y2: 24.3915,
  },
} as const;

interface AccountFillIconProps extends SvgProps {
  width?: number;
  height?: number;
  startColor?: string;
  endColor?: string;
}

export const AccountFillIcon = ({
  width = 28,
  height = 28,
  startColor = '#1288FC',
  endColor = '#0B5297',
  ...props
}: AccountFillIconProps) => {
  return (
    <Svg 
      width={width} 
      height={height} 
      viewBox="0 0 28 28" 
      fill="none" 
      {...props}
    >
      <Path 
        d="M13.9998 2.33398C10.9431 2.33398 8.45813 4.81898 8.45813 7.87565C8.45813 10.874 10.8031 13.3007 13.8598 13.4057C13.9531 13.394 14.0465 13.394 14.1165 13.4057C14.1398 13.4057 14.1515 13.4057 14.1748 13.4057C14.1865 13.4057 14.1865 13.4057 14.1981 13.4057C17.1848 13.3007 19.5298 10.874 19.5415 7.87565C19.5415 4.81898 17.0565 2.33398 13.9998 2.33398Z" 
        fill="url(#paint0_linear_21138_370049)"
      />
      <Path 
        d="M19.9265 16.5084C16.6715 14.3384 11.3632 14.3384 8.08483 16.5084C6.60317 17.5 5.7865 18.8417 5.7865 20.2767C5.7865 21.7117 6.60317 23.0417 8.07317 24.0217C9.7065 25.1184 11.8532 25.6667 13.9998 25.6667C16.1465 25.6667 18.2932 25.1184 19.9265 24.0217C21.3965 23.03 22.2132 21.7 22.2132 20.2534C22.2015 18.8184 21.3965 17.4884 19.9265 16.5084Z" 
        fill="url(#paint1_linear_21138_370049)"
      />
      <Defs>
        <LinearGradient
          id="paint0_linear_21138_370049"
          x1={GRADIENT_COORDS.first.x1}
          y1={GRADIENT_COORDS.first.y1}
          x2={GRADIENT_COORDS.first.x2}
          y2={GRADIENT_COORDS.first.y2}
          gradientUnits="userSpaceOnUse"
        >
          <Stop stopColor={startColor} />
          <Stop offset={1} stopColor={endColor} />
        </LinearGradient>
        <LinearGradient
          id="paint1_linear_21138_370049"
          x1={GRADIENT_COORDS.second.x1}
          y1={GRADIENT_COORDS.second.y1}
          x2={GRADIENT_COORDS.second.x2}
          y2={GRADIENT_COORDS.second.y2}
          gradientUnits="userSpaceOnUse"
        >
          <Stop stopColor={startColor} />
          <Stop offset={1} stopColor={endColor} />
        </LinearGradient>
      </Defs>
    </Svg>
  );
};
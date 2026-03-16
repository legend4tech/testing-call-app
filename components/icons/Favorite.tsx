import React from 'react';
import type { SvgProps } from 'react-native-svg';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

interface FavoriteIconProps extends SvgProps {
  width?: number;
  height?: number;
  startColor?: string;
  endColor?: string;
  strokeWidth?: number;
}

const GRADIENT_COORDS = {
  x1: 12,
  y1: 3.57688,
  x2: 12,
  y2: 18.1983,
} as const;

export const FavoriteIcon = ({
  width = 24,
  height = 24,
  startColor = '#F97066',
  endColor = '#B42318',
  strokeWidth = 1.5,
  ...props
}: FavoriteIconProps) => {
  return (
    <Svg 
      width={width} 
      height={height} 
      viewBox="0 0 24 24" 
      fill="none"
      {...props}
    >
      <Path 
        d="M16.4404 3.8501C19.0925 3.85033 21.2499 6.01086 21.25 8.68994C21.25 9.79828 21.0734 10.8206 20.7666 11.769L20.7646 11.7739C20.0283 14.104 18.5162 15.9908 16.8721 17.4038C15.2247 18.8195 13.4876 19.7225 12.3779 20.1001L12.3701 20.103C12.3052 20.1259 12.1711 20.1499 12 20.1499C11.8289 20.1499 11.6948 20.1259 11.6299 20.103L11.6221 20.1001L11.1777 19.9341C10.0794 19.489 8.56949 18.6427 7.12793 17.4038C5.48382 15.9908 3.97165 14.104 3.23535 11.7739L3.2334 11.769C2.92657 10.8206 2.75 9.79828 2.75 8.68994C2.75008 6.01086 4.90753 3.85033 7.55957 3.8501C9.12221 3.8501 10.5243 4.61009 11.3994 5.77979L12 6.58252L12.6006 5.77979C13.4757 4.61009 14.8778 3.8501 16.4404 3.8501Z" 
        fill="url(#paint0_linear_21138_239253)"
      />
      <Path 
        d="M16.4404 3.8501C19.0925 3.85033 21.2499 6.01086 21.25 8.68994C21.25 9.79828 21.0734 10.8206 20.7666 11.769L20.7646 11.7739C20.0283 14.104 18.5162 15.9908 16.8721 17.4038C15.2247 18.8195 13.4876 19.7225 12.3779 20.1001L12.3701 20.103C12.3052 20.1259 12.1711 20.1499 12 20.1499C11.8289 20.1499 11.6948 20.1259 11.6299 20.103L11.6221 20.1001L11.1777 19.9341C10.0794 19.489 8.56949 18.6427 7.12793 17.4038C5.48382 15.9908 3.97165 14.104 3.23535 11.7739L3.2334 11.769C2.92657 10.8206 2.75 9.79828 2.75 8.68994C2.75008 6.01086 4.90753 3.85033 7.55957 3.8501C9.12221 3.8501 10.5243 4.61009 11.3994 5.77979L12 6.58252L12.6006 5.77979C13.4757 4.61009 14.8778 3.8501 16.4404 3.8501Z" 
        fill="black" 
        fillOpacity="0.2"
      />
      <Defs>
        <LinearGradient
          id="paint0_linear_21138_239253"
          x1={GRADIENT_COORDS.x1}
          y1={GRADIENT_COORDS.y1}
          x2={GRADIENT_COORDS.x2}
          y2={GRADIENT_COORDS.y2}
          gradientUnits="userSpaceOnUse"
        >
          <Stop stopColor={startColor} />
          <Stop offset={1} stopColor={endColor} />
        </LinearGradient>
        <LinearGradient
          id="paint1_linear_21138_239253"
          x1={GRADIENT_COORDS.x1}
          y1={GRADIENT_COORDS.y1}
          x2={GRADIENT_COORDS.x2}
          y2={GRADIENT_COORDS.y2}
          gradientUnits="userSpaceOnUse"
        >
          <Stop stopColor={startColor} />
          <Stop offset={1} stopColor={endColor} />
        </LinearGradient>
      </Defs>
    </Svg>
  );
};

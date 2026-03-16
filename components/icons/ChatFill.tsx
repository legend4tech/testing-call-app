import React from 'react';
import type { SvgProps } from 'react-native-svg';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

const GRADIENT_COORDS = {
  x1: 11.7561,
  y1: 4.83078,
  x2: 10.0306,
  y2: 22.8026,
} as const;

interface ChatFillIconProps extends SvgProps {
  width?: number;
  height?: number;
  startColor?: string;
  endColor?: string;
  strokeWidth?: number;
}

export const ChatFillIcon = ({
  width = 28,
  height = 28,
  startColor = '#1288FC',
  endColor = '#0B5297',
  strokeWidth = 0.992188,
  ...props
}: ChatFillIconProps) => {
  return (
    <Svg 
      width={width} 
      height={height} 
      viewBox="0 0 28 28" 
      fill="none" 
      {...props}
    >
      <Path 
        d="M8.16602 2.82812H19.833C22.7808 2.82812 25.1697 5.20939 25.1699 8.1416V16.2852C25.1699 19.2176 22.781 21.5996 19.833 21.5996H18.083C17.564 21.5996 17.0689 21.8486 16.7549 22.2617L16.7539 22.2637L15.0039 24.585L15.0029 24.5859C14.698 24.9926 14.3297 25.1571 14 25.1572C13.6702 25.1572 13.3012 24.9927 12.9961 24.5859V24.585L11.2461 22.2637L11.2422 22.2588L11.1143 22.1152C10.9759 21.9798 10.8107 21.8702 10.6484 21.7891C10.4331 21.6814 10.1724 21.5996 9.91602 21.5996H8.16602C5.21821 21.5994 2.8291 19.2175 2.8291 16.2852V8.1416C2.82934 5.2095 5.21835 2.8283 8.16602 2.82812ZM8.16602 13.7939C7.41395 13.7941 6.7951 14.413 6.79492 15.165C6.79492 15.9172 7.41384 16.536 8.16602 16.5361H15.166C15.9183 16.5361 16.5371 15.9174 16.5371 15.165C16.5369 14.4129 15.9182 13.7939 15.166 13.7939H8.16602ZM8.16602 7.96094C7.41384 7.96112 6.79492 8.57982 6.79492 9.33203C6.79492 10.0842 7.41384 10.7029 8.16602 10.7031H19.833C20.5853 10.7031 21.2041 10.0844 21.2041 9.33203C21.2041 8.57971 20.5853 7.96094 19.833 7.96094H8.16602Z"
        fill="url(#paint0_linear_21138_113688)"
        stroke="url(#paint1_linear_21138_113688)"
        strokeWidth={strokeWidth}
      />
      <Defs>
        <LinearGradient
          id="paint0_linear_21138_113688"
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
          id="paint1_linear_21138_113688"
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

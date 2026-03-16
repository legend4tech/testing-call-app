import React from 'react';
import type { SvgProps } from 'react-native-svg';
import Svg, { Path } from 'react-native-svg';

interface NairaProps extends SvgProps {
  width?: number;
  height?: number;
  color?: string;       // default stroke color
  fillColor?: string;   // custom fill
  strokeWidth?: number;
}

export const Naira = ({
  width = 12,
  height = 12,
  color = "#F7F7F7",
  fillColor = "none",
  strokeWidth = 1.3,
  ...props
}: NairaProps) => {
  return (
    <Svg
      width={width}
      height={height}
      viewBox="0 0 11 12"
      fill="none"
      {...props}
    >
      <Path
        d="M1.73234 11.3332V0.999837H2.06567L8.73234 10.9998H9.06567V0.666504M0.0656738 4.33317H10.7323M0.0656738 7.6665H10.7323"
        stroke={color}
        fill={fillColor}
        strokeWidth={strokeWidth}
      />
    </Svg>
  );
};

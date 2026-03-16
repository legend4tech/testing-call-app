import React from 'react';
import Svg, { Path, SvgProps } from 'react-native-svg';

interface CloseCircleIconProps extends SvgProps {
  width?: string | number;
  height?: string | number;
  fill?: string;
  stroke?: string;
  onPress?: () => void;
}

export const CloseCircleIcon = ({
  width = "16",
  height = "16",
  fill = "#ECECEC",
  stroke = "#ECECEC",
  onPress,
  ...props
}: CloseCircleIconProps) => {
  const SvgComponent = (
    <Svg width={width} height={height} viewBox="0 0 16 16" fill="none" {...props}>
      <Path
        d="M8 1.83398C11.397 1.83416 14.166 4.6039 14.166 8.00098C14.1658 11.3979 11.3969 14.1668 8 14.167C4.60292 14.167 1.83319 11.398 1.83301 8.00098C1.83301 4.60379 4.60281 1.83398 8 1.83398ZM10.5176 5.33887C10.1521 5.04127 9.62035 5.0412 9.25488 5.33887L9.17969 5.40723L8 6.58691L6.82031 5.40723L6.74414 5.33887C6.37862 5.04131 5.84689 5.04117 5.48145 5.33887L5.40625 5.40723C5.01765 5.79582 5.01765 6.43269 5.40625 6.82129L6.58594 8.00098L5.40625 9.18066C5.01776 9.56921 5.01783 10.2052 5.40625 10.5938C5.60496 10.7925 5.86116 10.8877 6.11328 10.8877C6.36531 10.8876 6.62168 10.7924 6.82031 10.5938L8 9.41406L9.17969 10.5938C9.3784 10.7925 9.6346 10.8877 9.88672 10.8877C10.1387 10.8876 10.3942 10.7924 10.5928 10.5938C10.9814 10.2052 10.9814 9.56926 10.5928 9.18066L9.41309 8.00098L10.5928 6.82129C10.9572 6.45686 10.9802 5.87398 10.6611 5.48242L10.5928 5.40723L10.5176 5.33887Z"
        fill={fill}
        stroke={stroke}
      />
    </Svg>
  );

  if (onPress) {
    const { Pressable } = require('react-native');
    return (
      <Pressable onPress={onPress}>
        {SvgComponent}
      </Pressable>
    );
  }

  return SvgComponent;
};














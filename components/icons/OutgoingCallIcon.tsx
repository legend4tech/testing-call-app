import * as React from 'react';
import Svg, { Path } from 'react-native-svg';

interface OutgoingCallIconProps {
  width?: number;
  height?: number;
  color?: string;
}

export const OutgoingCallIcon: React.FC<OutgoingCallIconProps> = ({
  width = 11,
  height = 11,
  color = '#039855',
}) => {
  return (
    <Svg width={width} height={height} viewBox="0 0 11 11" fill="none">
      <Path
        d="M1 9.33333L9.33333 1M9.33333 1H1M9.33333 1V9.33333"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

export default OutgoingCallIcon;


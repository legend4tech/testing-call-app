import * as React from 'react';
import Svg, { Path } from 'react-native-svg';

interface IncomingCallIconProps {
  width?: number;
  height?: number;
  color?: string;
}

export const IncomingCallIcon: React.FC<IncomingCallIconProps> = ({
  width = 11,
  height = 11,
  color = '#039855',
}) => {
  return (
    <Svg width={width} height={height} viewBox="0 0 11 11" fill="none">
      <Path
        d="M9.33333 1L1 9.33333M1 9.33333H9.33333M1 9.33333V1"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

export default IncomingCallIcon;


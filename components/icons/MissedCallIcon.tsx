import * as React from 'react';
import Svg, { Path } from 'react-native-svg';

interface MissedCallIconProps {
  width?: number;
  height?: number;
  color?: string;
}

export const MissedCallIcon: React.FC<MissedCallIconProps> = ({
  width = 11,
  height = 11,
  color = '#D92D20',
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

export default MissedCallIcon;


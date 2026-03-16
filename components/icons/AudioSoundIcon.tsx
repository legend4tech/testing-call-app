import * as React from 'react';
import type { SvgProps } from 'react-native-svg';
import Svg, { Path } from 'react-native-svg';

export const AudioSoundIcon = ({ stroke = '#DADADA', ...props }: SvgProps) => {
  return (
    <Svg width={25} height={24} viewBox="0 0 25 24" fill="none" {...props}>
      <Path
        d="M2.5 9.99979V13.9998C2.5 15.9998 3.5 16.9998 5.5 16.9998H6.93C7.3 16.9998 7.67 17.1098 7.99 17.2998L10.91 19.1298C13.43 20.7098 15.5 19.5598 15.5 16.5898V7.40979C15.5 4.42979 13.43 3.28979 10.91 4.86979L7.99 6.69979C7.67 6.88979 7.3 6.99979 6.93 6.99979H5.5C3.5 6.99979 2.5 7.99979 2.5 9.99979Z"
        stroke={stroke}
        strokeWidth="1.5"
      />
      <Path
        d="M18.5 8C20.28 10.37 20.28 13.63 18.5 16"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M20.3301 5.5C23.2201 9.35 23.2201 14.65 20.3301 18.5"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};
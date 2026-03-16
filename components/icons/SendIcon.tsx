import React from 'react';
import type { SvgProps } from 'react-native-svg';
import Svg, { Path } from 'react-native-svg';

export const SendIcon = ({height="24",width="24",...props}: SvgProps) => {
  return (
    <Svg width={width} height={height} viewBox="0 0 24 24" fill="none" {...props}>
      <Path d="M9.51026 4.22867L18.0703 8.50867C21.9103 10.4287 21.9103 13.5687 18.0703 15.4887L9.51026 19.7687C3.75026 22.6487 1.40026 20.2887 4.28026 14.5387L5.15026 12.8087C5.37026 12.3687 5.37026 11.6387 5.15026 11.1987L4.28026 9.45867C1.40026 3.70867 3.76026 1.34867 9.51026 4.22867Z" stroke="#F7F7F7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <Path d="M5.44043 12H10.8404" stroke="#F7F7F7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
  );
};

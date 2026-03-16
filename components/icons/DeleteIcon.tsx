import React from 'react';
import type { SvgProps } from 'react-native-svg';
import Svg, { Path } from 'react-native-svg';

export const DeleteIcon = (props: SvgProps) => {
  return (
    <Svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
        <Path d="M21 5.98047C17.67 5.65047 14.32 5.48047 10.98 5.48047C9 5.48047 7.02 5.58047 5.04 5.78047L3 5.98047" stroke="#F7F7F7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <Path d="M8.5 4.97L8.72 3.66C8.88 2.71 9 2 10.69 2H13.31C15 2 15.13 2.75 15.28 3.67L15.5 4.97" stroke="#F7F7F7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <Path d="M18.8504 9.14062L18.2004 19.2106C18.0904 20.7806 18.0004 22.0006 15.2104 22.0006H8.79039C6.00039 22.0006 5.91039 20.7806 5.80039 19.2106L5.15039 9.14062" stroke="#F7F7F7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <Path d="M10.3301 16.5H13.6601" stroke="#F7F7F7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <Path d="M9.5 12.5H14.5" stroke="#F7F7F7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
  );
};

import React from 'react';
import type { SvgProps } from 'react-native-svg';
import Svg, { Path } from 'react-native-svg';

export const GlobIcon = (props: SvgProps) => {
  return (
    <Svg width="20" height="20" viewBox="0 0 20 20" fill="none" {...props}>
        <Path d="M18.3327 10.0013C18.3327 5.4013 14.5993 1.66797 9.99935 1.66797C5.39935 1.66797 1.66602 5.4013 1.66602 10.0013C1.66602 14.6013 5.39935 18.3346 9.99935 18.3346" stroke="#F7F7F7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <Path d="M6.66667 2.5H7.5C5.875 7.36667 5.875 12.6333 7.5 17.5H6.66667" stroke="#F7F7F7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <Path d="M12.5 2.5C13.3083 4.93333 13.7167 7.46667 13.7167 10" stroke="#F7F7F7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <Path d="M2.5 13.3333V12.5C4.93333 13.3083 7.46667 13.7167 10 13.7167" stroke="#F7F7F7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <Path d="M2.5 7.5C7.36667 5.875 12.6333 5.875 17.5 7.5" stroke="#F7F7F7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <Path d="M15.1667 17.8334C16.6394 17.8334 17.8333 16.6394 17.8333 15.1667C17.8333 13.6939 16.6394 12.5 15.1667 12.5C13.6939 12.5 12.5 13.6939 12.5 15.1667C12.5 16.6394 13.6939 17.8334 15.1667 17.8334Z" stroke="#F7F7F7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <Path d="M18.3333 18.3333L17.5 17.5" stroke="#F7F7F7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
  );
};

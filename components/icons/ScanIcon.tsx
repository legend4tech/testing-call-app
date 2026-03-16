import React from 'react';
import type { SvgProps } from 'react-native-svg';
import Svg, { Circle, Path } from 'react-native-svg';

export const ScanIcon = (props: SvgProps) => {
  return (
    <Svg width="40" height="40" viewBox="0 0 40 40" fill="none" {...props}>
        <Circle cx="20" cy="20" r="20" fill="none"/>
        <Path d="M10 17V14.5C10 12.01 12.01 10 14.5 10H17" stroke="#DADADA" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <Path d="M23 10H25.5C27.99 10 30 12.01 30 14.5V17" stroke="#DADADA" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <Path d="M30 24V25.5C30 27.99 27.99 30 25.5 30H24" stroke="#DADADA" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <Path d="M17 30H14.5C12.01 30 10 27.99 10 25.5V23" stroke="#DADADA" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <Path d="M18.5 15V17C18.5 18 18 18.5 17 18.5H15C14 18.5 13.5 18 13.5 17V15C13.5 14 14 13.5 15 13.5H17C18 13.5 18.5 14 18.5 15Z" stroke="#DADADA" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <Path d="M26.5 15V17C26.5 18 26 18.5 25 18.5H23C22 18.5 21.5 18 21.5 17V15C21.5 14 22 13.5 23 13.5H25C26 13.5 26.5 14 26.5 15Z" stroke="#DADADA" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <Path d="M18.5 23V25C18.5 26 18 26.5 17 26.5H15C14 26.5 13.5 26 13.5 25V23C13.5 22 14 21.5 15 21.5H17C18 21.5 18.5 22 18.5 23Z" stroke="#DADADA" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <Path d="M26.5 23V25C26.5 26 26 26.5 25 26.5H23C22 26.5 21.5 26 21.5 25V23C21.5 22 22 21.5 23 21.5H25C26 21.5 26.5 22 26.5 23Z" stroke="#DADADA" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
  );
};

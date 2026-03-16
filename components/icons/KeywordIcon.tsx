import React from 'react';
import type { SvgProps } from 'react-native-svg';
import Svg, { Defs, G, LinearGradient, Path, Stop } from 'react-native-svg';

interface KeywordIconProps extends SvgProps {
  width?: number;
  height?: number;
}

export const KeywordIcon = ({
  width = 64,
  height = 64,
  ...props
}: KeywordIconProps) => {
  return (
    <Svg 
      width={width} 
      height={height} 
      viewBox="0 0 64 64" 
      fill="none"
      {...props}
    >
      <G opacity="0.25">
        <Path 
          d="M32.0007 5.69727C46.5175 5.69727 58.3041 17.4838 58.3041 32.0007C58.3041 46.5175 46.5175 58.3041 32.0007 58.3041C17.4838 58.3041 5.69727 46.5175 5.69727 32.0007C5.69727 17.4838 17.4838 5.69727 32.0007 5.69727Z" 
          fill="#81FFE3"
        />
      </G>

      <G opacity="0.218771">
        <Path 
          d="M32 0C49.6608 0 64 14.3392 64 32C64 49.6608 49.6608 64 32 64C14.3392 64 0 49.6608 0 32C0 14.3392 14.3392 0 32 0Z" 
          fill="#5EFAD7"
        />
      </G>

      <Path 
        d="M31.9998 5.36914C46.6973 5.36914 58.6305 17.3024 58.6305 31.9998C58.6305 46.6973 46.6973 58.6305 31.9998 58.6305C17.3024 58.6305 5.36914 46.6973 5.36914 31.9998C5.36914 17.3024 17.3024 5.36914 31.9998 5.36914Z" 
        fill="url(#paint0_linear_984_123840)"
      />

      <Path 
        d="M18.5124 22.3771C17.8309 24.5844 16.9105 28.0563 21.4413 33.4527C24.5626 37.4974 30.7015 42.0004 30.7015 42.0004C30.7015 42.0004 38.6809 47.057 44.2717 42.0886C49.3872 38.0821 41.9811 34.1346 40.1184 33.9262C37.3527 34.7707 38.0378 36.5217 35.8189 36.9313C33.5999 37.3409 26.854 30.3245 26.5541 29.0042C27.1144 26.531 28.266 26.5362 28.324 24.4006C28.2621 22.6239 21.3776 14.6479 18.5124 22.3771Z" 
        fill="#ECECEC"
      />

      <Defs>
        <LinearGradient 
          id="paint0_linear_984_123840" 
          x1="26.8785" 
          y1="11.0757" 
          x2="22.936" 
          y2="52.1189" 
          gradientUnits="userSpaceOnUse"
        >
          <Stop stopColor="#00B4A0" />
          <Stop offset={1} stopColor="#006C60" />
        </LinearGradient>
      </Defs>
    </Svg>
  );
};

export default KeywordIcon;


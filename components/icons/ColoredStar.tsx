import React from 'react';
import Svg, { Defs, LinearGradient, Path, Stop, SvgProps } from 'react-native-svg';

export const ColoredStar = (props: SvgProps) => {
  return (
    <Svg width="20" height="21" viewBox="0 0 20 21" fill="none" {...props}>
        <Path d="M11.4421 3.42495L12.9087 6.35828C13.1087 6.76662 13.6421 7.15828 14.0921 7.23328L16.7504 7.67495C18.4504 7.95828 18.8504 9.19162 17.6254 10.4083L15.5587 12.475C15.2087 12.825 15.0171 13.5 15.1254 13.9833L15.7171 16.5416C16.1837 18.5666 15.1087 19.35 13.3171 18.2916L10.8254 16.8166C10.3754 16.55 9.63375 16.55 9.17541 16.8166L6.68375 18.2916C4.90041 19.35 3.81708 18.5583 4.28375 16.5416L4.87541 13.9833C4.98375 13.5 4.79208 12.825 4.44208 12.475L2.37541 10.4083C1.15875 9.19162 1.55041 7.95828 3.25041 7.67495L5.90875 7.23328C6.35041 7.15828 6.88375 6.76662 7.08375 6.35828L8.55041 3.42495C9.35041 1.83328 10.6504 1.83328 11.4421 3.42495Z" fill="url(#paint0_linear_22060_98679)"/>
        <Defs>
        <LinearGradient id="paint0_linear_22060_98679" x1="8.39948" y1="4.00248" x2="7.18558" y2="16.7438" gradientUnits="userSpaceOnUse">
            <Stop stopColor="#FDB022"/>
            <Stop offset="1" stopColor="#B54708"/>
        </LinearGradient>
        </Defs>
    </Svg>
  );
};
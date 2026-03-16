import React from 'react';
import type { SvgProps } from 'react-native-svg';
import Svg, { ClipPath, Defs, G, Path, Rect } from 'react-native-svg';

interface LocationFillProps extends SvgProps {
  fill?: string;
}

export const LocationFill = ({ fill = "#B5B5B5", ...props }: LocationFillProps) => {
  return (
    <Svg width="20" height="21" viewBox="0 0 20 21" fill="none" {...props}>
      <G clipPath="url(#clip0_17884_444891)">
        <Path 
          d="M17.1834 7.54134C16.3084 3.69134 12.9501 1.95801 10.0001 1.95801C10.0001 1.95801 10.0001 1.95801 9.99175 1.95801C7.05008 1.95801 3.68341 3.68301 2.80841 7.53301C1.83341 11.833 4.46675 15.4747 6.85008 17.7663C7.73341 18.6163 8.86675 19.0413 10.0001 19.0413C11.1334 19.0413 12.2667 18.6163 13.1417 17.7663C15.5251 15.4747 18.1584 11.8413 17.1834 7.54134ZM10.0001 11.7163C8.55008 11.7163 7.37508 10.5413 7.37508 9.09134C7.37508 7.64134 8.55008 6.46634 10.0001 6.46634C11.4501 6.46634 12.6251 7.64134 12.6251 9.09134C12.6251 10.5413 11.4501 11.7163 10.0001 11.7163Z" 
          fill={fill}
        />
      </G>
      <Defs>
        <ClipPath id="clip0_17884_444891">
          <Rect width="20" height="20" fill="white" transform="translate(0 0.5)"/>
        </ClipPath>
      </Defs>
    </Svg>
  );
};

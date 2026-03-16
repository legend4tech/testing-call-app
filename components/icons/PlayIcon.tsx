import React from 'react';
import type { SvgProps } from 'react-native-svg';
import Svg, { Path } from 'react-native-svg';

interface PlayIconProps extends SvgProps {
  color?: string;
}

export const PlayIcon = ({height="18",width="18", color="#141414", ...props}: PlayIconProps) => {
  return (
    <Svg width={width} height={height} viewBox="0 0 18 18" fill="none" {...props}>
      <Path d="M12.4929 6.8571L4.00003 11.9785C3.50003 12.2785 2.85718 11.9214 2.85718 11.3357V5.62139C2.85718 3.12853 5.55003 1.57139 7.71432 2.81424L10.9929 4.69996L12.4857 5.5571C12.9786 5.84996 12.9857 6.56424 12.4929 6.8571Z" fill={color}/>
      <Path d="M12.9216 11.0431L10.0288 12.7145L7.14307 14.3788C6.10736 14.9717 4.93593 14.8502 4.08593 14.2502C3.67164 13.9645 3.72164 13.3288 4.15736 13.0717L13.2359 7.62881C13.6645 7.37167 14.2288 7.61452 14.3074 8.10738C14.4859 9.21452 14.0288 10.4074 12.9216 11.0431Z" fill={color}/>
    </Svg>
  );
};


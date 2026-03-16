import React from 'react';
import type { SvgProps } from 'react-native-svg';
import Svg, { Path } from 'react-native-svg';

interface TagFillProps extends SvgProps {
  fill?: string;
}

export const TagFill = ({ fill = "#B5B5B5", ...props }: TagFillProps) => {
  return (
    <Svg width="20" height="20" viewBox="0 0 20 20" fill="none" {...props}>
      <Path 
        d="M17.5 2.5H10.625C10.2083 2.5 9.8125 2.66667 9.52083 2.95833L2.29167 10.1875C1.8125 10.6667 1.8125 11.4375 2.29167 11.9167L8.08333 17.7083C8.5625 18.1875 9.33333 18.1875 9.8125 17.7083L17.0417 10.4792C17.3333 10.1875 17.5 9.79167 17.5 9.375V2.5ZM14.1667 7.5C13.625 7.5 13.1667 7.04167 13.1667 6.5C13.1667 5.95833 13.625 5.5 14.1667 5.5C14.7083 5.5 15.1667 5.95833 15.1667 6.5C15.1667 7.04167 14.7083 7.5 14.1667 7.5Z" 
        fill={fill}
      />
    </Svg>
  );
};



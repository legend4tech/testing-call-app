import React from 'react';
import type { SvgProps } from 'react-native-svg';
import Svg, { Defs, G, Path } from 'react-native-svg';

interface FavouriteEmptyListProps extends SvgProps {
  width?: number;
  height?: number;
}

export const FavouriteEmptyList = ({
  width = 64,
  height = 64,
  ...props
}: FavouriteEmptyListProps) => {
  return (
    <Svg 
      width={width} 
      height={height} 
      viewBox="0 0 64 64" 
      fill="none"
      {...props}
    >
      <G opacity="0.218771">
        <Path 
          d="M32 0C49.6608 0 64 14.3392 64 32C64 49.6608 49.6608 64 32 64C14.3392 64 0 49.6608 0 32C0 14.3392 14.3392 0 32 0Z" 
          fill="#FA5E82"
        />
      </G>
    </Svg>
  );
};

export default FavouriteEmptyList;


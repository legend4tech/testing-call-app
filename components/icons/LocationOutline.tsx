import React from "react";
import Svg, { Path, SvgProps } from "react-native-svg";

export const LocationOutline = (props: SvgProps) => {
  return (
    <Svg
      width={20}
      height={20}
      viewBox="0 0 20 20"
      fill="none"
      {...props} // ✅ spread props safely, no xmlns
    >
      <Path
        d="M9.9999 11.1912C11.4358 11.1912 12.5999 10.0272 12.5999 8.59121C12.5999 7.15527 11.4358 5.99121 9.9999 5.99121C8.56396 5.99121 7.3999 7.15527 7.3999 8.59121C7.3999 10.0272 8.56396 11.1912 9.9999 11.1912Z"
        stroke="#8F8F8F"
        strokeWidth={1.5}
      />
      <Path
        d="M3.01675 7.07533C4.65842 -0.141339 15.3501 -0.133006 16.9834 7.08366C17.9417 11.317 15.3084 14.9003 13.0001 17.117C11.3251 18.7337 8.67508 18.7337 6.99175 17.117C4.69175 14.9003 2.05842 11.3087 3.01675 7.07533Z"
        stroke="#8F8F8F"
        strokeWidth={1.5}
      />
    </Svg>
  );
};


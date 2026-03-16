import * as React from 'react';
import Svg, { Path, SvgProps } from 'react-native-svg';

const MicrophoneOffIcon = (props:SvgProps) => {
  const { width = 24, height = 24, color="gray", ...otherProps } = props;
  return (
    <Svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill="none"
      {...otherProps}
    >
      {/* Microphone body - top curve */}
      <Path
        d="M17.82 6.53C17.16 3.93 14.81 2 12 2C8.69 2 6 4.69 6 8V13C6 14.46 6.52 15.8 7.39 16.84"
        stroke={color}
        strokeWidth="1.28873"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Microphone body - bottom curve */}
      <Path
        d="M17.9999 9.97998V13C17.9999 16.31 15.3099 19 11.9999 19C11.2699 19 10.5599 18.87 9.91992 18.63"
        stroke={color}
        strokeWidth="1.28873"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Microphone base */}
      <Path
        d="M5.85938 19.58C7.46938 21.08 9.62938 22 11.9994 22C16.9694 22 20.9994 17.97 20.9994 13V11"
        stroke={color}
        strokeWidth="1.28873"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Mute line across the mic */}
      <Path
        d="M21.5 2.98975L2.5 21.9897"
        stroke={color}
        strokeWidth="1.28873"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Top support stand */}
      <Path
        d="M11.5488 5.49977V2.25977"
        stroke={color}
        strokeWidth="1.28873"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Side support stand */}
      <Path
        d="M8.49805 3.5V7.5"
        stroke={color}
        strokeWidth="1.28873"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

export default MicrophoneOffIcon;

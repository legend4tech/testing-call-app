import * as React from 'react';
import Svg, { Path } from 'react-native-svg';

// Define the expected types for the component's props to ensure type safety.
type MicrophoneOffIconProps = {
  width?: number | string;
  height?: number | string;
  color?: string;
  className?: string;
};

const EndCall = (props: MicrophoneOffIconProps) => {
  const { width = 24, height = 24, color = '#D92D20', ...otherProps } = props;
  return (
    <Svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill="none"
    
      {...otherProps}
    >
      <Path
        d="M11.7725 4.70898C15.0104 4.6429 18.2737 5.43463 20.2617 7.22754L20.4492 7.4043L21.5977 8.55176L21.6094 8.56348C21.8517 8.77122 21.8708 9.12358 21.5996 9.39648L19.2998 11.6465L19.2979 11.6484C19.1088 11.8375 18.768 11.8615 18.541 11.7197L18.4512 11.6484L18.4482 11.6455L16.0693 9.36328L16.2139 6.71191L16.2197 6.61621L16.1514 6.54883C16.0108 6.40825 15.7775 6.30788 15.5195 6.23145C15.2523 6.1523 14.9218 6.08787 14.5537 6.03711C13.8165 5.93544 12.9064 5.88576 12 5.88574C11.0934 5.88574 10.1827 5.93541 9.44531 6.03711C9.07718 6.08789 8.74678 6.15228 8.47949 6.23145C8.22151 6.30788 7.98823 6.40825 7.84766 6.54883L7.77832 6.61816L7.78516 6.7168L7.97754 9.26465L5.50098 11.6455L5.49805 11.6484C5.28193 11.8646 4.86749 11.8646 4.65137 11.6484L4.64941 11.6465L2.3584 9.40527C2.12609 9.12943 2.14261 8.76071 2.35156 8.55176L3.50098 7.40137C5.19561 5.75718 8.43026 4.77724 11.7725 4.70898Z"
        fill={color}
        stroke={color}
        strokeWidth="0.429577"
      />
      <Path
        d="M15.5381 15.7148L12 19.916L8.46191 15.7148H15.5381Z"
        fill={color}
        stroke={color}
        strokeWidth="0.429577"
      />
      <Path
        d="M13.2852 12.2148V15.5352H10.7148V12.2148H13.2852Z"
        fill={color}
        stroke={color}
        strokeWidth="0.429577"
      />
    </Svg>
  );
};

export default EndCall;

import React from "react";
import type { SvgProps } from "react-native-svg";
import Svg, { Circle, Path } from "react-native-svg";

interface CheckboxIconProps extends SvgProps {
  checked?: boolean;
  size?: number;
}

export const CheckboxIcon: React.FC<CheckboxIconProps> = ({
  checked = false,
  size = 24,
  ...props
}) => {
  if (checked) {
    return (
      <Svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        {...props}
      >
        <Circle cx="12" cy="12" r="10" fill="#00B4A0" />
        <Path
          d="M8 12L11 15L16 9"
          stroke="white"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    );
  }

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <Circle
        cx="12"
        cy="12"
        r="10"
        stroke="#8F8F8F"
        strokeWidth="2"
        fill="transparent"
      />
    </Svg>
  );
};

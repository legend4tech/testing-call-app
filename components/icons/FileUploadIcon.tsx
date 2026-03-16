import * as React from "react";
import Svg, { Path, SvgProps } from "react-native-svg";

const DocumentIcon = (props:SvgProps) => (
  <Svg
    width={props.width || 20}
    height={props.height || 20}
    viewBox="0 0 20 20"
    fill="none"

    {...props}
  >
    <Path
      d="M7.50065 14.1667V9.16675L5.83398 10.8334"
      stroke={props.stroke || "#F7F7F7"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M7.5 9.16675L9.16667 10.8334"
      stroke={props.stroke || "#F7F7F7"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M18.3327 8.33342V12.5001C18.3327 16.6667 16.666 18.3334 12.4993 18.3334H7.49935C3.33268 18.3334 1.66602 16.6667 1.66602 12.5001V7.50008C1.66602 3.33341 3.33268 1.66675 7.49935 1.66675H11.666"
      stroke={  "#8F8F8F"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M18.3327 8.33341H14.9993C12.4993 8.33341 11.666 7.50008 11.666 5.00008V1.66675L18.3327 8.33341Z"
      stroke={ "#8F8F8F"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export default DocumentIcon;
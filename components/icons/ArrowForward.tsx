import * as React from "react"
import Svg, { Path, SvgProps } from "react-native-svg"

const ArrowForward = (props:SvgProps) => (
  <Svg
    width={30}
    height={30}
    viewBox="0 0 24 24"
    fill="none"
  
    {...props}
  >
    <Path
      d="M16.0004 12.1948C15.957 12.655 15.7606 13.0756 15.4349 13.395L15.4301 13.3999C15.7669 13.063 15.9572 12.635 16.0004 12.1948ZM15.8851 11.314C15.899 11.3515 15.9136 11.3888 15.9252 11.4272C15.9136 11.3889 15.899 11.3517 15.8851 11.314Z"
      fill="#8F8F8F"
      stroke="#8F8F8F"
      strokeWidth={1.5}
    />
  </Svg>
)
export default ArrowForward
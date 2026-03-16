import React from 'react'
import type { SvgProps } from 'react-native-svg'
import Svg, { Path, G, ClipPath, Rect, Defs } from 'react-native-svg'

export const PhoneCallIcon = (props: SvgProps) => {
  return (
    <Svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <G clipPath="url(#clip0_1083_236590)">
        <Path d="M23.3489 17.6136L19.9997 14.2643C18.8035 13.0681 16.77 13.5467 16.2915 15.1016C15.9327 16.1782 14.7365 16.7763 13.66 16.537C11.2676 15.9389 8.03797 12.8289 7.43989 10.317C7.08104 9.24036 7.79874 8.04419 8.87529 7.68538C10.4303 7.20692 10.9088 5.17343 9.71261 3.97726L6.36334 0.627989C5.4064 -0.209329 3.971 -0.209329 3.13368 0.627989L0.860962 2.90071C-1.41176 5.29305 1.1002 11.6327 6.72219 17.2547C12.3442 22.8767 18.6839 25.5083 21.0762 23.116L23.3489 20.8432C24.1863 19.8863 24.1863 18.4509 23.3489 17.6136Z" fill="#8F8F8F"/>
      </G>
      <Defs>
        <ClipPath id="clip0_1083_236590">
          <Rect width="24" height="24" fill="white"/>
        </ClipPath>
      </Defs>
    </Svg>
  )
}

export default PhoneCallIcon


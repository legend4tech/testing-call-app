import React from 'react'
import Svg, { Defs, LinearGradient, Path, Stop, SvgProps } from 'react-native-svg'

interface HomeSvgProps extends SvgProps {
  gradientStart?: string
  gradientEnd?: string
  strokeStart?: string
  strokeEnd?: string
}

export const HomeSvg = ({
  gradientStart = "#1288FC",
  gradientEnd = "#0B5297",
  strokeStart = "#1288FC",
  strokeEnd = "#0B5297",
  ...props
}: HomeSvgProps) => {
  return (
    <Svg 
      width={28} 
      height={28} 
      viewBox="0 0 28 28" 
      fill="none" {...props}>
      <Path
        d="M12.0588 3.67676C13.1132 2.83166 14.873 2.83037 15.9407 3.68848L15.9417 3.68945L24.0266 10.1523C24.3902 10.4456 24.7152 10.9272 24.927 11.4824C25.1386 12.0372 25.2171 12.614 25.1418 13.0781L23.5901 22.3652C23.3497 23.7717 21.9584 24.949 20.5334 24.9492H7.46606C6.02875 24.949 4.64858 23.7828 4.40845 22.3652H4.40942L2.85767 13.0781L2.85669 13.0752C2.77647 12.6125 2.8523 12.0367 3.06372 11.4824C3.27523 10.928 3.60299 10.4466 3.97192 10.1533L3.9729 10.1523L12.0579 3.67773L12.0588 3.67676ZM13.9993 11.7539C12.1155 11.7542 10.5872 13.2832 10.5872 15.167C10.5873 17.0507 12.1156 18.5788 13.9993 18.5791C15.8832 18.5791 17.4123 17.0509 17.4124 15.167C17.4124 13.283 15.8833 11.7539 13.9993 11.7539Z"
        fill="url(#paint0_linear_21068_368802)"
        stroke="url(#paint1_linear_21068_368802)"
        strokeWidth={0.992188}
      />
      <Defs>
        <LinearGradient id="paint0_linear_21068_368802" x1={11.7538} y1={5.00113} x2={10.0903} y2={22.6518} gradientUnits="userSpaceOnUse">
          <Stop stopColor={gradientStart} />
          <Stop offset={1} stopColor={gradientEnd} />
        </LinearGradient>
        <LinearGradient id="paint1_linear_21068_368802" x1={11.7538} y1={5.00113} x2={10.0903} y2={22.6518} gradientUnits="userSpaceOnUse">
          <Stop stopColor={strokeStart} />
          <Stop offset={1} stopColor={strokeEnd} />
        </LinearGradient>
      </Defs>
    </Svg>
  )
}
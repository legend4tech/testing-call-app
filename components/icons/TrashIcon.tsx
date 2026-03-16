import React from 'react';
import type { SvgProps } from 'react-native-svg';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

interface DeleteIconProps extends SvgProps {
  width?: number;
  height?: number;
  primaryColor?: string;
  secondaryColor?: string;
  strokeWidth?: number;
}

export const DeleteIcon = ({
  width = 24,
  height = 24,
  primaryColor = "#F97066",
  secondaryColor = "#B42318",
  strokeWidth = 1.5,
  ...props
}: DeleteIconProps) => {
  return (
    <Svg 
      width={width} 
      height={height} 
      viewBox="0 0 24 24" 
      fill="none" 
      {...props}
    >
      <Defs>
        <LinearGradient 
          id="paint0_linear_delete" 
          x1="12" 
          y1="5.49386" 
          x2="12" 
          y2="5.90458" 
          gradientUnits="userSpaceOnUse"
        >
          <Stop stopColor={primaryColor} />
          <Stop offset="1" stopColor={secondaryColor} />
        </LinearGradient>
        
        <LinearGradient 
          id="paint1_linear_delete" 
          x1="12" 
          y1="2.07955" 
          x2="12" 
          y2="4.5192" 
          gradientUnits="userSpaceOnUse"
        >
          <Stop stopColor={primaryColor} />
          <Stop offset="1" stopColor={secondaryColor} />
        </LinearGradient>
        
        <LinearGradient 
          id="paint2_linear_delete" 
          x1="12" 
          y1="9.48411" 
          x2="12" 
          y2="20.0477" 
          gradientUnits="userSpaceOnUse"
        >
          <Stop stopColor={primaryColor} />
          <Stop offset="1" stopColor={secondaryColor} />
        </LinearGradient>
        
        <LinearGradient 
          id="paint3_linear_delete" 
          x1="11.995" 
          y1="16.5268" 
          x2="11.995" 
          y2="17.3482" 
          gradientUnits="userSpaceOnUse"
        >
          <Stop stopColor={primaryColor} />
          <Stop offset="1" stopColor={secondaryColor} />
        </LinearGradient>
        
        <LinearGradient 
          id="paint4_linear_delete" 
          x1="12" 
          y1="12.5268" 
          x2="12" 
          y2="13.3482" 
          gradientUnits="userSpaceOnUse"
        >
          <Stop stopColor={primaryColor} />
          <Stop offset="1" stopColor={secondaryColor} />
        </LinearGradient>
      </Defs>
      
      {/* Top line */}
      <Path 
        d="M21 5.98047C17.67 5.65047 14.32 5.48047 10.98 5.48047C9 5.48047 7.02 5.58047 5.04 5.78047L3 5.98047" 
        stroke="url(#paint0_linear_delete)" 
        strokeWidth={strokeWidth} 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
      
      {/* Handle */}
      <Path 
        d="M8.5 4.97L8.72 3.66C8.88 2.71 9 2 10.69 2H13.31C15 2 15.13 2.75 15.28 3.67L15.5 4.97" 
        stroke="url(#paint1_linear_delete)" 
        strokeWidth={strokeWidth} 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
      
      {/* Main body */}
      <Path 
        d="M18.85 9.13965L18.2 19.2096C18.09 20.7796 18 21.9996 15.21 21.9996H8.79002C6.00002 21.9996 5.91002 20.7796 5.80002 19.2096L5.15002 9.13965" 
        stroke="url(#paint2_linear_delete)" 
        strokeWidth={strokeWidth} 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
      
      {/* Bottom line */}
      <Path 
        d="M10.33 16.5H13.66" 
        stroke="url(#paint3_linear_delete)" 
        strokeWidth={strokeWidth} 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
      
      {/* Middle line */}
      <Path 
        d="M9.5 12.5H14.5" 
        stroke="url(#paint4_linear_delete)" 
        strokeWidth={strokeWidth} 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
    </Svg>
  );
};

// Export as TrashIcon for backward compatibility
export const TrashIcon = DeleteIcon;

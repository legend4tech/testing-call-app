import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { ViewStyle } from 'react-native';

interface SpecificGradientBackgroundProps {
  style?: ViewStyle;
  children?: React.ReactNode;
  colors: readonly [string, string, ...string[]];
  locations?: readonly [number, number, ...number[]];
}
const GradientBackground: React.FC<SpecificGradientBackgroundProps> = ({ style, children, colors, locations }) => {
  return (
    <LinearGradient colors={colors} locations={locations} start= {{x: 1, y: 1}} end={{ x: 1, y: 0 }} style={[style]}>
      {children}
    </LinearGradient>
  )
}

export default GradientBackground
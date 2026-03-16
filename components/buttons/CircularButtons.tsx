import { Colors } from '@/constants/Colors';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Animated, StyleSheet, TouchableOpacity } from 'react-native';
import Typography from '@/components/formatting/Typography';

type CircularButtonsProps = {
  onPress: () => void;
  widthAndHeight?: number;
  colors?: [string, string];
  icon?: any
  title?: string
  animatedStyle?:any
};
 
const CircularButtons: React.FC<CircularButtonsProps> = ({ onPress,animatedStyle, widthAndHeight = 48, icon, title, colors = ["#1288FC", "#0B5297"] }) => {
  return (
    
    <TouchableOpacity activeOpacity={0.8} onPress={onPress} className='items-center gap-y-2'>
      <Animated.View style={animatedStyle}>
      <LinearGradient style={[styles.container, { width: widthAndHeight, height: widthAndHeight, borderRadius: 28 }]} colors={colors} start={{ x: 0.5, y: 0 }} end={{ x: 0, y: 0.5 }}>
        {icon}
      </LinearGradient>
      </Animated.View>
      {title ? <Typography size={16} color={title === "Swipe up to accept" ? Colors.white.light2 : "#B5B5B5"}>{title}</Typography> : null}
    </TouchableOpacity>
  )
}

export default CircularButtons

const styles = StyleSheet.create({
  container: {
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
  },
});
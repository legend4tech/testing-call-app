import React, { useEffect } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import Animated, {
    Easing,
    interpolate,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withTiming,
} from 'react-native-reanimated';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface NumberSixProductSkeletonProps {
  size?: number;
}

const ShimmerPlaceholder = ({ style }: { style: any }) => {
  const shimmer = useSharedValue(-1);

  useEffect(() => {
    shimmer.value = withRepeat(
      withTiming(1, { duration: 1500, easing: Easing.linear }),
      -1,
      false
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    const translateX = interpolate(
      shimmer.value,
      [-1, 1],
      [-SCREEN_WIDTH, SCREEN_WIDTH]
    );

    return {
      transform: [{ translateX }],
    };
  });

  return (
    <View style={[styles.skeleton, style]}>
      <Animated.View style={[styles.shimmer, animatedStyle]} />
    </View>
  );
};

// Skeleton loader that visually resembles the number "6"
const NumberSixProductSkeleton: React.FC<NumberSixProductSkeletonProps> = ({
  size = 100,
}) => {
  const strokeWidth = size * 0.14;
  const halfSize = size / 2;
  const centerX = halfSize;
  const centerY = halfSize;
  const radius = halfSize * 0.7;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      {/* Number 6 shape skeleton - centered */}
      <View style={[styles.sixContainer, { width: size, height: size }]}>
        {/* Top curve - C-shaped curve (upper part of 6) */}
        <ShimmerPlaceholder 
          style={[
            styles.topCurve, 
            { 
              width: radius * 0.85,
              height: strokeWidth * 1.3,
              borderRadius: radius * 0.85,
              top: centerY - radius * 0.5,
              left: centerX - radius * 0.4,
            }
          ]} 
        />
        
        {/* Right vertical line - connecting top curve down to middle */}
        <ShimmerPlaceholder 
          style={[
            styles.rightVertical,
            {
              width: strokeWidth,
              height: radius * 0.5,
              top: centerY - radius * 0.3,
              right: centerX - radius * 0.3,
            }
          ]} 
        />
        
        {/* Bottom circular loop - the large bottom circle of 6 */}
        <View style={[
          styles.bottomLoop,
          {
            width: radius * 1.7,
            height: radius * 1.7,
            borderRadius: radius * 0.85,
            borderWidth: strokeWidth,
            top: centerY - radius * 0.25,
            left: centerX - radius * 0.85,
          }
        ]}>
          <ShimmerPlaceholder style={StyleSheet.absoluteFill} />
        </View>
        
        {/* Inner circle - creates the hollow center gap of the 6 */}
        <View style={[
          styles.innerCircle,
          {
            width: radius * 0.95,
            height: radius * 0.95,
            borderRadius: radius * 0.475,
            top: centerY + radius * 0.05,
            left: centerX - radius * 0.475,
            backgroundColor: '#141414', // Background to create the inner gap
          }
        ]} />
        
        {/* Left vertical segment - connects the top curve to the bottom loop */}
        <ShimmerPlaceholder 
          style={[
            styles.leftVertical,
            {
              width: strokeWidth,
              height: radius * 0.4,
              top: centerY - radius * 0.1,
              left: centerX - radius * 0.45,
            }
          ]} 
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  sixContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topCurve: {
    position: 'absolute',
    backgroundColor: '#1F1F1F',
  },
  rightVertical: {
    position: 'absolute',
    backgroundColor: '#1F1F1F',
  },
  leftVertical: {
    position: 'absolute',
    backgroundColor: '#1F1F1F',
  },
  bottomLoop: {
    position: 'absolute',
    borderColor: '#1F1F1F',
    overflow: 'hidden',
    backgroundColor: 'transparent',
  },
  innerCircle: {
    position: 'absolute',
  },
  skeleton: {
    backgroundColor: '#1F1F1F',
    borderRadius: 10,
    overflow: 'hidden',
  },
  shimmer: {
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    position: 'absolute',
  },
});

export default NumberSixProductSkeleton;

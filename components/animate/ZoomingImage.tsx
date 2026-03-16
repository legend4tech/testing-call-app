import React from 'react';
import { Image, ImageSourcePropType } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

const AnimatedImage = Animated.createAnimatedComponent(Image);

type ZoomingImageProps = {
  source: ImageSourcePropType;
  style?: any;
  duration?: number; 
  outIndex?:number
};

export default function ZoomingImage({source, style, duration = 10000, outIndex = 1.08}: ZoomingImageProps) {
  const scale = useSharedValue(1);

  React.useEffect(() => {
    scale.value = withRepeat(
      withSequence(
        withTiming(outIndex, { duration }),
        withTiming(1, { duration })
      ),
      -1,
      true
    );
  }, [duration]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedImage
      source={source}
      resizeMode="cover"
      style={[{ width: '100%', height: '100%' }, animatedStyle, style]}
    />
  );
}

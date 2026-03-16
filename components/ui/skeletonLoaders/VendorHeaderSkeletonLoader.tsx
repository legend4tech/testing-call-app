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

// Shimmer Placeholder Component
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

const VendorHeaderSkeletonLoader = () => {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8, // Matches gap-x-2 (assuming 8px for gap-x-2)
      }}
    >
      {/* Vendor Name Placeholder */}
      <ShimmerPlaceholder style={styles.vendorNameSkeleton} />

      {/* Rating Placeholder */}
      <ShimmerPlaceholder style={styles.ratingSkeleton} />

      {/* Star Icon Placeholder */}
      <ShimmerPlaceholder style={styles.starSkeleton} />
    </View>
  );
};

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: '#1F1F1F',
    borderRadius: 4,
    overflow: 'hidden',
  },
  shimmer: {
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    position: 'absolute',
  },
  vendorNameSkeleton: {
    width: 100,
    height: 24,
    borderRadius: 4,
    backgroundColor: '#1F1F1F',
  },
  ratingSkeleton: {
    width: 30,
    height: 18,
    borderRadius: 4,
    marginLeft: 9,
    marginRight: 4,
    backgroundColor: '#1F1F1F',
  },
  starSkeleton: {
    width: 16,
    height: 16,
    borderRadius: 4,
    backgroundColor: '#1F1F1F',
  },
});

export default VendorHeaderSkeletonLoader;

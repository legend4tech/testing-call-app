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
import { Colors } from '@/constants/Colors';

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
    <View style={[skeletonStyles.skeleton, style]}>
      <Animated.View style={[skeletonStyles.shimmer, animatedStyle]} />
    </View>
  );
};

interface OrderItemSkeletonLoaderProps {
  count?: number;
}

const OrderItemSkeletonLoader: React.FC<OrderItemSkeletonLoaderProps> = ({
  count = 4,
}) => {
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <View
          key={index}
          style={[
            index < count - 1 ? skeletonStyles.itemWithBorder : null,
            skeletonStyles.container,
          ]}
          className="flex-row justify-between items-center relative py-5"
        >
          <View className="gap-y-1">
            {/* Order ID and Amount Row */}
            <View className="flex-row gap-x-2 items-center">
              {/* Order ID Skeleton */}
              <ShimmerPlaceholder style={skeletonStyles.orderId} />
              {/* Amount Skeleton */}
              <ShimmerPlaceholder style={skeletonStyles.amount} />
            </View>

            {/* Store Image and Name Row */}
            <View className="flex-row gap-x-4 items-center">
              {/* Store Image Skeleton (Circular) */}
              <ShimmerPlaceholder style={skeletonStyles.storeImage} />
              {/* Store Name Skeleton */}
              <ShimmerPlaceholder style={skeletonStyles.storeName} />
            </View>

            {/* Status Icon and Text Row */}
            <View className="flex-row gap-x-2 items-center">
              {/* Status Icon Skeleton (Circular) */}
              <ShimmerPlaceholder style={skeletonStyles.statusIcon} />
              {/* Status Text Skeleton */}
              <ShimmerPlaceholder style={skeletonStyles.statusText} />
            </View>
          </View>

          {/* Action Icons Row */}
          <View className="flex-row gap-x-3">
            {/* Chat Icon Skeleton */}
            <ShimmerPlaceholder style={skeletonStyles.actionIcon} />
            {/* Call Icon Skeleton */}
            <ShimmerPlaceholder style={skeletonStyles.actionIcon} />
          </View>
        </View>
      ))}
    </>
  );
};

const skeletonStyles = StyleSheet.create({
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
  container: {
    // Padding is handled by parent View
  },
  itemWithBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray.light,
  },
  orderId: {
    width: 80,
    height: 16,
    borderRadius: 4,
  },
  amount: {
    width: 100,
    height: 20,
    borderRadius: 4,
  },
  storeImage: {
    width: 30,
    height: 30,
    borderRadius: 15,
  },
  storeName: {
    width: 120,
    height: 16,
    borderRadius: 4,
  },
  statusIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  statusText: {
    width: 110,
    height: 16,
    borderRadius: 4,
  },
  actionIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
});

export default OrderItemSkeletonLoader;


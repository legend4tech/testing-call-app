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

interface TransactionHistoryCardSkeletonProps {
  isLast?: boolean;
  showCustomerName?: boolean; // For Transfer type cards
}

const TransactionHistoryCardSkeleton: React.FC<TransactionHistoryCardSkeletonProps> = ({
  isLast = false,
  showCustomerName = false,
}) => {
  return (
    <View
      className={`mb-2.5 ${isLast ? '' : 'border-b-[0.5px] border-b-gray-900 pb-3.5'}`}
    >
      <View className="flex-row justify-between items-center">
        <View className="gap-1" style={{ flex: 1 }}>
          {/* Icon and Title Row */}
          <View className="flex-row gap-x-1 items-center">
            {/* Icon skeleton */}
            <ShimmerPlaceholder style={styles.iconSkeleton} />
            {/* Title skeleton */}
            <ShimmerPlaceholder style={styles.titleSkeleton} />
          </View>

          {/* Customer Name Row (for Transfer type) */}
          {showCustomerName && (
            <View className="flex-row items-center" style={{ marginTop: 4 }}>
              {/* Avatar skeleton */}
              <ShimmerPlaceholder style={styles.avatarSkeleton} />
              {/* Customer name skeleton */}
              <ShimmerPlaceholder style={styles.customerNameSkeleton} />
            </View>
          )}

          {/* Date skeleton */}
          <ShimmerPlaceholder style={styles.dateSkeleton} />
        </View>

        {/* Price section on the right */}
        <View className="flex-row items-center" style={{ marginLeft: 16 }}>
          {/* Naira icon skeleton */}
          <ShimmerPlaceholder style={styles.nairaIconSkeleton} />
          {/* Price skeleton */}
          <ShimmerPlaceholder style={styles.priceSkeleton} />
        </View>
      </View>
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
  iconSkeleton: {
    width: 20,
    height: 20,
    borderRadius: 4,
  },
  titleSkeleton: {
    width: 180,
    height: 14,
    borderRadius: 4,
  },
  avatarSkeleton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginRight: 8,
  },
  customerNameSkeleton: {
    width: 120,
    height: 14,
    borderRadius: 4,
  },
  dateSkeleton: {
    width: 140,
    height: 14,
    borderRadius: 4,
    marginTop: 4,
  },
  nairaIconSkeleton: {
    width: 13,
    height: 13,
    borderRadius: 2,
    marginRight: 4,
  },
  priceSkeleton: {
    width: 70,
    height: 16,
    borderRadius: 4,
  },
});

export default TransactionHistoryCardSkeleton;


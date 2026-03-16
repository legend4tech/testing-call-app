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

interface ReviewsSkeletonLoaderProps {
  count?: number;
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

const ReviewsSkeletonLoader: React.FC<ReviewsSkeletonLoaderProps> = ({
  count = 3,
}) => {
  return (
    <View style={styles.container}>
      {Array.from({ length: count }).map((_, index) => (
        <View key={index} style={styles.reviewCard}>
          {/* Header Row: Avatar, Name/Date, Rating */}
          <View style={styles.headerRow}>
            <View style={styles.userInfoRow}>
              <ShimmerPlaceholder style={styles.avatarSkeleton} />
              <View style={styles.userTextContainer}>
                <ShimmerPlaceholder style={styles.usernameSkeleton} />
                <ShimmerPlaceholder style={styles.dateSkeleton} />
              </View>
            </View>
            <View style={styles.ratingRow}>
              <ShimmerPlaceholder style={styles.ratingSkeleton} />
            </View>
          </View>

          {/* Comment Text */}
          <ShimmerPlaceholder style={styles.commentSkeleton} />

          {/* Bottom Row: Product Info and Orders */}
          <View style={styles.bottomRow}>
            <View style={styles.productInfoRow}>
              <ShimmerPlaceholder style={styles.productImageSkeleton} />
              <View style={styles.productTextContainer}>
                <ShimmerPlaceholder style={styles.productNameSkeleton} />
                <ShimmerPlaceholder style={styles.storeNameSkeleton} />
              </View>
            </View>
            <ShimmerPlaceholder style={styles.ordersSkeleton} />
          </View>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  reviewCard: {
    padding: 12,
    backgroundColor: '#1C1C1C',
    marginBottom: 16,
    borderRadius: 12,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  userInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatarSkeleton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#1F1F1F',
    marginRight: 8,
  },
  userTextContainer: {
    flex: 1,
  },
  usernameSkeleton: {
    width: 100,
    height: 14,
    borderRadius: 4,
    backgroundColor: '#1F1F1F',
    marginBottom: 4,
  },
  dateSkeleton: {
    width: 80,
    height: 12,
    borderRadius: 4,
    backgroundColor: '#1F1F1F',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  ratingSkeleton: {
    width: 30,
    height: 12,
    borderRadius: 4,
    backgroundColor: '#1F1F1F',
  },
  commentSkeleton: {
    width: '100%',
    height: 14,
    borderRadius: 4,
    backgroundColor: '#1F1F1F',
    marginVertical: 10,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  productInfoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
  },
  productImageSkeleton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#1F1F1F',
    marginRight: 12,
  },
  productTextContainer: {
    flex: 1,
  },
  productNameSkeleton: {
    width: 80,
    height: 12,
    borderRadius: 4,
    backgroundColor: '#1F1F1F',
    marginBottom: 4,
  },
  storeNameSkeleton: {
    width: 100,
    height: 10,
    borderRadius: 4,
    backgroundColor: '#1F1F1F',
  },
  ordersSkeleton: {
    width: 70,
    height: 14,
    borderRadius: 4,
    backgroundColor: '#1F1F1F',
  },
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
});

export default ReviewsSkeletonLoader;


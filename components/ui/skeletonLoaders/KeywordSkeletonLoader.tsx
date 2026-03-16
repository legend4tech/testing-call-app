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

interface KeywordSkeletonLoaderProps {
  dataSource?: string;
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

export const KeywordSkeletonLoader: React.FC<KeywordSkeletonLoaderProps> = ({
  dataSource,
  count = 5,
}) => {
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <View key={index} style={styles.container}>
          {/* Category header skeleton */}
          <View style={styles.categoryHeader}>
            <ShimmerPlaceholder style={styles.categorySkeleton} />
            {dataSource !== 'keyword' && (
              <ShimmerPlaceholder style={styles.chevronSkeleton} />
            )}
          </View>

          {/* Contact items skeleton */}
          {Array.from({ length: 3 }).map((_, itemIndex) => (
            <View key={itemIndex} style={styles.contactItem}>
              <View style={styles.avatarContainer}>
                <ShimmerPlaceholder style={styles.avatarSkeleton} />
                {dataSource !== 'keyword' && (
                  <View style={styles.onlineIndicatorSkeleton} />
                )}
              </View>
              <View style={styles.nameContainer}>
                <ShimmerPlaceholder style={styles.nameSkeleton} />
              </View>
              {dataSource === 'keyword' && (
                <ShimmerPlaceholder style={styles.iconSkeleton} />
              )}
            </View>
          ))}

          {/* Divider */}
          {index !== count - 1 && (
            <View style={styles.divider} />
          )}
        </View>
      ))}
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
    paddingHorizontal: 16,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  categorySkeleton: {
    width: 150,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#1F1F1F',
  },
  chevronSkeleton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#1F1F1F',
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingVertical: 8,
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 12,
  },
  avatarSkeleton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#1F1F1F',
  },
  onlineIndicatorSkeleton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#1F1F1F',
  },
  nameContainer: {
    flex: 1,
  },
  nameSkeleton: {
    width: '70%',
    height: 16,
    borderRadius: 8,
    backgroundColor: '#1F1F1F',
  },
  iconSkeleton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#1F1F1F',
  },
  divider: {
    height: 0.5,
    backgroundColor: '#292929',
    marginTop: 16,
    marginLeft: 60,
  },
  skeleton: {
    backgroundColor: '#1F1F1F',
    borderRadius: 8,
    overflow: 'hidden',
  },
  shimmer: {
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    position: 'absolute',
  },
});


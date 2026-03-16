import React, { useEffect } from "react";
import { Dimensions, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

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

interface ItemsCardSkeletonLoaderProps {
  count?: number;
}

const ItemsCardSkeletonLoader: React.FC<ItemsCardSkeletonLoaderProps> = ({ count = 3 }) => {
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <View
          key={index}
          style={skeletonStyles.container}
        >
          {/* Top section: Image, text, and price */}
          <View style={skeletonStyles.topSection}>
            <View style={skeletonStyles.leftSection}>
              {/* Image */}
              <ShimmerPlaceholder style={skeletonStyles.imageSkeleton} />
              {/* Text content */}
              <View style={skeletonStyles.textContent}>
                <ShimmerPlaceholder style={skeletonStyles.titleSkeleton} />
                <ShimmerPlaceholder style={skeletonStyles.descriptionSkeleton} />
                <View style={skeletonStyles.bottomRow}>
                  <ShimmerPlaceholder style={skeletonStyles.groupsSkeleton} />
                  <ShimmerPlaceholder style={skeletonStyles.statusSkeleton} />
                </View>
              </View>
            </View>
            {/* Price */}
            <ShimmerPlaceholder style={skeletonStyles.priceSkeleton} />
          </View>
          {/* Divider */}
          <View style={skeletonStyles.divider} />
          {/* Bottom section: Updated text and icons */}
          <View style={skeletonStyles.bottomSection}>
            <ShimmerPlaceholder style={skeletonStyles.updatedTextSkeleton} />
            <View style={skeletonStyles.iconsContainer}>
              <ShimmerPlaceholder style={skeletonStyles.editIconSkeleton} />
              <ShimmerPlaceholder style={skeletonStyles.deleteIconSkeleton} />
            </View>
          </View>
        </View>
      ))}
    </>
  );
};

const skeletonStyles = StyleSheet.create({
  skeleton: {
    backgroundColor: "#1F1F1F",
    borderRadius: 4,
    overflow: "hidden",
  },
  shimmer: {
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    position: "absolute",
  },
  container: {
    marginTop: 20,
    padding: 12,
    height: 145,
    flexDirection: "column",
    justifyContent: "center",
    backgroundColor: "#141414",
    borderRadius: 12,
    marginHorizontal: 0,
  },
  topSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  leftSection: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  imageSkeleton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#1F1F1F",
  },
  textContent: {
    marginLeft: 8,
    flex: 1,
  },
  titleSkeleton: {
    width: 120,
    height: 18,
    borderRadius: 4,
    marginBottom: 4,
    backgroundColor: "#1F1F1F",
  },
  descriptionSkeleton: {
    width: 180,
    height: 14,
    borderRadius: 4,
    marginVertical: 4,
    backgroundColor: "#1F1F1F",
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  groupsSkeleton: {
    width: 60,
    height: 14,
    borderRadius: 4,
    backgroundColor: "#1F1F1F",
  },
  statusSkeleton: {
    width: 80,
    height: 20,
    borderRadius: 12,
    marginLeft: 12,
    backgroundColor: "#1F1F1F",
  },
  priceSkeleton: {
    width: 60,
    height: 18,
    borderRadius: 4,
    backgroundColor: "#1F1F1F",
  },
  divider: {
    height: 0.3,
    backgroundColor: "#2D2D2D",
    marginVertical: 8,
  },
  bottomSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  updatedTextSkeleton: {
    width: 120,
    height: 14,
    borderRadius: 4,
    backgroundColor: "#1F1F1F",
  },
  iconsContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  editIconSkeleton: {
    width: 20,
    height: 20,
    borderRadius: 4,
    backgroundColor: "#1F1F1F",
  },
  deleteIconSkeleton: {
    width: 24,
    height: 24,
    borderRadius: 4,
    backgroundColor: "#1F1F1F",
  },
});

export default ItemsCardSkeletonLoader;
import { Colors } from "@/constants/Colors";
import { Feather } from "@expo/vector-icons";
import React, { useEffect } from "react";
import { Dimensions, StyleSheet, TouchableOpacity, View } from "react-native";
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

interface ComplementaryCardSkeletonLoaderProps {
  count?: number;
  hasPrice?: boolean;
  showTick?: boolean;
  showCart?: boolean;
  showSectionHeader?: boolean;
  isExtraItems?: boolean;
  marginB?: number;
  dividerHeight?: number;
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

const ComplementaryCardSkeletonLoader: React.FC<
  ComplementaryCardSkeletonLoaderProps
> = ({
  count = 3,
  hasPrice = true,
  showTick = false,

  showSectionHeader = false,
  isExtraItems = false,
}) => {
  return (
    <View className="mt-3">
      {/* Section Header Skeletons */}
      {showSectionHeader && (
        <>
          <ShimmerPlaceholder
            style={[
              isExtraItems
                ? styles.sectionTitleExtraSkeleton
                : styles.sectionTitleSkeleton,
            ]}
          />
          <ShimmerPlaceholder
            style={[
              styles.sectionSubtitleSkeleton,
              { marginBottom: isExtraItems ? 8 : 0 },
            ]}
          />
        </>
      )}

      {/* Card container */}
      <View style={styles.cardContainer}>
        {/* Header with title and chevron */}
        <View className="flex-row justify-between items-center ">
          <ShimmerPlaceholder style={styles.titleSkeleton} />
          <Feather name="chevron-up" size={24} color={Colors.gray.medium} />
        </View>

        {/* Subtitle skeleton */}
        <ShimmerPlaceholder style={styles.subtitleSkeleton} />

        {/* Items list */}
        {Array.from({ length: count }).map((_, index) => {
          const isLast = index === count - 1;
          const leftSpacerWidth = showTick ? 108 : 68;

          return (
            <View key={index} style={styles.itemWrapper}>
              <View style={styles.itemContainer}>
                {/* Left side: Checkbox + Image */}
                <View style={styles.leftSide}>
                  {showTick && <View style={styles.checkboxSkeleton} />}
                  <ShimmerPlaceholder style={styles.imageSkeleton} />
                </View>

                {/* Right side: Text + Plus button (extreme right) */}
                <View style={styles.rightSide}>
                  {/* Text content */}
                  <View style={styles.textContent}>
                    <ShimmerPlaceholder style={styles.nameSkeleton} />
                    <ShimmerPlaceholder style={styles.subtitleItemSkeleton} />
                    {hasPrice && (
                      <ShimmerPlaceholder style={styles.priceSkeleton} />
                    )}
                  </View>

                  {/* Plus button - always at extreme right */}
                  <View style={styles.plusIconWrapper}>
                    <TouchableOpacity className="bg-[#141414] p-2 rounded-full">
                      <Feather
                        name="plus"
                        color={Colors.gray.medium}
                        size={20}
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>

              {/* Divider - only between items */}
              {!isLast && (
                <View style={styles.dividerContainer}>
                  <View style={{ width: leftSpacerWidth }} />
                  <View style={styles.dividerLine} />
                </View>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: "#1F1F1F",
    borderRadius: 8,
    overflow: "hidden",
  },
  shimmer: {
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    position: "absolute",
  },
  cardContainer: {
    marginTop: 20,
  },
  itemWrapper: {
    marginBottom: 3, // Consistent spacing between items
  },
  itemContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  leftSide: {
    flexDirection: "row",
    alignItems: "center",
  },
  rightSide: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingLeft: 12,
  },
  textContent: {
    flex: 1,
    paddingRight: 16, // Prevents text from touching the plus icon
  },
  plusIconWrapper: {
    flexShrink: 0,
    marginRight: -4,
    justifyContent: "center",
    alignItems: "center",
    width: 48, // Fixed width for consistency
  },
  checkboxSkeleton: {
    width: 24,
    height: 24,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#292929",
    marginRight: 16,
  },
  imageSkeleton: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  nameSkeleton: {
    width: 140,
    height: 14,
    borderRadius: 8,
    marginBottom: 8,
  },
  subtitleItemSkeleton: {
    width: 200,
    height: 10,
    borderRadius: 8,
    marginBottom: 7,
  },
  priceSkeleton: {
    width: 70,
    height: 14,
    borderRadius: 8,
  },
  dividerContainer: {
    flexDirection: "row",
    marginTop: 12,
    marginBottom: 12,
  },
  titleSkeleton: {
    width: 180,
    height: 15,
    borderRadius: 8,
  },
  subtitleSkeleton: {
    width: 250,
    height: 15,
    borderRadius: 8,
    marginVertical: 17,
  },
  dividerLine: {
    flex: 1,
    height: 0.3,
    backgroundColor: "#292929",
  },
  sectionTitleSkeleton: {
    width: 200,
    height: 20,
    borderRadius: 8,
    marginTop: 32,
  },
  sectionTitleExtraSkeleton: {
    width: 180,
    height: 18,
    borderRadius: 8,
    marginTop: 32,
  },
  sectionSubtitleSkeleton: {
    width: 280,
    height: 14,
    borderRadius: 8,
    marginTop: 12,
  },
});

export default ComplementaryCardSkeletonLoader;

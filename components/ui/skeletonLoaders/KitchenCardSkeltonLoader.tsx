import { CallIcon } from "@/components/icons/CallIcon";

import { ChatSvg } from "@/components/icons/Chat";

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

interface KitchenCardSkeletonLoaderProps {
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

const KitchenCardSkeletonLoader: React.FC<KitchenCardSkeletonLoaderProps> = ({
  count = 5,
}) => {
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <View key={index} style={styles.container}>
          <View style={styles.cardContent}>
            {/* Image with status indicator */}

            <View style={styles.imageContainer}>
              <ShimmerPlaceholder style={styles.imageSkeleton} />

              <View style={styles.statusIndicator} />
            </View>

            {/* Content area matching KitchenCard structure */}

            <View style={styles.contentArea}>
              <View style={styles.textContent}>
                {/* Store Name + Distance Row */}

                <View style={styles.nameRow}>
                  <ShimmerPlaceholder style={styles.storeNameSkeleton} />

                  <ShimmerPlaceholder style={styles.distanceSkeleton} />
                </View>

                {/* Price + Rating Row */}

                <View style={styles.priceRow}>
                  <ShimmerPlaceholder style={styles.fromTextSkeleton} />

                  <ShimmerPlaceholder style={styles.priceSkeleton} />

                  <ShimmerPlaceholder style={styles.dotSkeleton} />

                  <ShimmerPlaceholder style={styles.ratingSkeleton} />
                </View>

                {/* Tags Container */}

                <View style={styles.tagsContainer}>
                  <ShimmerPlaceholder style={styles.tagSkeleton} />
                </View>
              </View>

              {/* Icons Row */}

              <View style={styles.iconsContainer}>
                <ChatSvg
                  width={24}
                  height={24}
                  fillColor={"#1F1F1F"}
                  strokeColor={"#1F1F1F"}
                />

                <CallIcon width={24} height={24} fillColor={"#1F1F1F"} />
              </View>
            </View>
          </View>

          {/* Divider line - hidden for last child, matching KitchenCard */}

          {index !== count - 1 && (
            <View style={styles.dividerContainer}>
              <View style={styles.imageSpacer} />

              <View style={styles.dividerContent}>
                <View style={styles.divider} />
              </View>
            </View>
          )}
        </View>
      ))}
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 4, // mb-1
   
    borderRadius: 12, // rounded-[12px]

    width: "100%",
  },

  cardContent: {
    flexDirection: "row",

    alignItems: "center",

    width: "100%",

    paddingBottom: 5, // pb-[5px]
  },

  imageContainer: {
    width: 65, // w-[65px]

    marginTop: 5, // mt-[5px]

    height: 65, // h-[65px]

    position: "relative",
  },

  imageSkeleton: {
    width: "100%",

    height: "100%",

    borderRadius: 8,

    backgroundColor: "#1F1F1F",
  },

  statusIndicator: {
    width: 12, // h-3 w-3 = 12px

    height: 12,

    borderRadius: 6, // rounded-full

    backgroundColor: "#1F1F1F",

    position: "absolute",

    right: -4, // -right-1

    top: -4, // -top-1

    borderWidth: 1,

    borderColor: "#1F1F1F",
  },

  contentArea: {
    marginLeft: 8, // ml-2

    marginTop: 0, // mt-0

    flex: 1,

    flexDirection: "row",

    alignItems: "center",

    justifyContent: "space-between",

    height: 65, // h-[65px]
  },

  textContent: {
    flex: 1,
  },

  nameRow: {
    flexDirection: "row",

    alignItems: "center",
  },

  storeNameSkeleton: {
    width: 100,

    height: 18, // size 18

    borderRadius: 10,

    backgroundColor: "#1F1F1F",
  },

  distanceSkeleton: {
    width: 53,

    height: 12, // size 12

    borderRadius: 8,

    backgroundColor: "#1F1F1F",

    marginLeft: 4,
  },

  priceRow: {
    flexDirection: "row",

    alignItems: "center",

    justifyContent: "flex-start",

    marginTop: 4,
  },

  fromTextSkeleton: {
    width: 28, // "From" text

    height: 10, // size 10

    borderRadius: 8,

    backgroundColor: "#1F1F1F",

    marginRight: 3,
  },

  priceSkeleton: {
    width: 40, // Price value

    height: 10, // size 10

    borderRadius: 8,

    backgroundColor: "#1F1F1F",
  },

  dotSkeleton: {
    width: 6, // Bullet point

    height: 6,

    borderRadius: 3,

    backgroundColor: "#1F1F1F",

    marginHorizontal: 3,
  },

  ratingSkeleton: {
    width: 25, // Rating value

    height: 10, // size 10

    borderRadius: 8,

    backgroundColor: "#1F1F1F",
  },

  tagsContainer: {
    flexDirection: "row",

    flexWrap: "wrap",

    gap: 4,

    marginTop: 4,
  },

  tagSkeleton: {
    width: 60,

    height: 16, // h-4 = 16px

    borderRadius: 20, // rounded-[20px]

    backgroundColor: "#1F1F1F",
  },

  iconsContainer: {
    flexDirection: "row",

    justifyContent: "space-between",

    alignItems: "flex-start",

    gap: 20, // gap-5 = 20px
  },

  dividerContainer: {
    flexDirection: "row",
  },

  imageSpacer: {
    width: 65, // w-[65px] - matches image width
  },

  dividerContent: {
    marginLeft: 8, // ml-2

    flex: 1,
  },

  divider: {
    height: 0.3, // h-[0.3px]

    backgroundColor: "#292929",
  },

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
});

export default KitchenCardSkeletonLoader;

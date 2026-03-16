import React, { useEffect } from "react";
import { Dimensions, StyleSheet, View } from "react-native";
import { FlashList } from "@shopify/flash-list";
import Animated, {
	Easing,
	interpolate,
	useAnimatedStyle,
	useSharedValue,
	withRepeat,
	withTiming,
} from "react-native-reanimated";
import ProductCardSkeletonLoader from "./ProductCardSkeleton";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

interface ProductsSectionSkeletonProps {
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

const ProductsSectionSkeleton: React.FC<ProductsSectionSkeletonProps> = ({ count = 5 }) => {
	const skeletonData = Array.from({ length: count }, (_, i) => ({ id: `skeleton-${i}` }));

	const renderSkeleton = ({ item, index }: { item: any; index: number }) => (
		<View style={{ marginRight: 12 }}>
			<ProductCardSkeletonLoader width="w-[180px]" customHeight={173} index={index} showProfile={true} />
		</View>
	);

	return (
		<View className="mb-3">
			{/* Title skeleton */}
			<View style={{ paddingHorizontal: 16, marginBottom: 16, marginTop: 16 }}>
				<ShimmerPlaceholder style={styles.titleSkeleton} />
			</View>

			{/* Horizontal product skeletons */}
			<FlashList
				horizontal
				data={skeletonData}
				keyExtractor={(item) => item.id}
				renderItem={renderSkeleton}
				showsHorizontalScrollIndicator={false}
				contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 0 }}
				// estimatedItemSize={180}
			/>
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
	titleSkeleton: {
		width: 150,
		height: 20,
		borderRadius: 8,
		backgroundColor: "#1F1F1F",
	},
});

export default ProductsSectionSkeleton;


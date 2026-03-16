import React, { useEffect } from "react";
import { Dimensions, ScrollView, StyleSheet, View } from "react-native";
import Animated, {
	Easing,
	interpolate,
	useAnimatedStyle,
	useSharedValue,
	withRepeat,
	withTiming,
} from "react-native-reanimated";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

interface CategoriesSectionSkeletonProps {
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

const CategoriesSectionSkeleton: React.FC<CategoriesSectionSkeletonProps> = ({ count = 5 }) => {
	return (
		<View className="mb-4">
			{/* Header skeleton */}
			<View className="flex px-4 flex-row mt-2 justify-between items-center mb-2">
				<ShimmerPlaceholder style={styles.headerSkeleton} />
				<ShimmerPlaceholder style={styles.seeMoreSkeleton} />
			</View>

			{/* Horizontal scroll skeleton */}
			<ScrollView horizontal showsHorizontalScrollIndicator={false} removeClippedSubviews={true}>
				<View className="flex-row mt-4 items-center">
					<View className="w-4" />
					{Array.from({ length: count }).map((_, index) => (
						<View key={index} style={styles.categoryTileContainer}>
							{/* Image skeleton */}
							<ShimmerPlaceholder style={styles.imageSkeleton} />
							{/* Title skeleton */}
							<ShimmerPlaceholder style={styles.titleSkeleton} />
							{/* Available count skeleton */}
							<ShimmerPlaceholder style={styles.availableSkeleton} />
						</View>
					))}
					<View className="w-4" />
				</View>
			</ScrollView>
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
	headerSkeleton: {
		width: 180,
		height: 20,
		borderRadius: 8,
		backgroundColor: "#1F1F1F",
	},
	seeMoreSkeleton: {
		width: 60,
		height: 14,
		borderRadius: 6,
		backgroundColor: "#1F1F1F",
	},
	categoryTileContainer: {
		marginRight: 12,
		width: 120,
		alignItems: "center",
	},
	imageSkeleton: {
		width: 120,
		height: 120,
		borderRadius: 12,
		backgroundColor: "#1F1F1F",
		marginBottom: 8,
	},
	titleSkeleton: {
		width: 80,
		height: 16,
		borderRadius: 6,
		backgroundColor: "#1F1F1F",
		marginBottom: 4,
	},
	availableSkeleton: {
		width: 60,
		height: 12,
		borderRadius: 6,
		backgroundColor: "#1F1F1F",
	},
});

export default CategoriesSectionSkeleton;


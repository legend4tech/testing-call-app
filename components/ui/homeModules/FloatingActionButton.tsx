import { PlusIcon } from "@/components/icons/PlusIcon";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useRef } from "react";
import { Animated, Platform, StyleSheet, TouchableOpacity } from "react-native";

type FloatingActionButtonProps = {
	onPress: () => void;
	button?: React.ReactNode;
};

export default function FloatingActionButton({ onPress, button }: FloatingActionButtonProps) {
	const scaleAnim = useRef(new Animated.Value(0)).current;

	useEffect(() => {
		// Scale from 0 to 1 when component mounts
		Animated.timing(scaleAnim, {
			toValue: 1,
			duration: 300,
			useNativeDriver: true,
		}).start();
	}, [scaleAnim]);

	return (
		<TouchableOpacity
			activeOpacity={0.8}
			onPress={onPress}
			hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
			style={styles.touchable}
			delayPressIn={0}>
			<Animated.View style={[styles.container, { transform: [{ scale: scaleAnim }] }]} pointerEvents="box-none">
				<LinearGradient style={styles.gradient} colors={["#1288FC", "#0B5297"]} start={{ x: 0.5, y: 0 }} end={{ x: 0, y: 0.5 }} pointerEvents="none">
					{button ?? <PlusIcon width={26.667} height={26.667} />}
				</LinearGradient>
			</Animated.View>
		</TouchableOpacity>
	);
}

const styles = StyleSheet.create({
	touchable: {
		position: "absolute",
		right: 16,
		bottom: Platform.OS === "ios" ? 136 : 70,
		zIndex: 1000,
		elevation: Platform.OS === "android" ? 10 : 0,
	},
	container: {
		width: 56,
		height: 56,
		borderRadius: 28,
		justifyContent: "center",
		alignItems: "center",
		elevation: 8,
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 4 },
		shadowOpacity: 0.3,
		shadowRadius: 8,
	},
	gradient: {
		width: "100%",
		height: "100%",
		borderRadius: 30,
		justifyContent: "center",
		alignItems: "center",
	},
});

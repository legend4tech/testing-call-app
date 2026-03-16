import Typography from "@/components/formatting/Typography";

import { Colors } from "@/constants/Colors";

import { LinearGradient } from "expo-linear-gradient";

import React from "react";

import { Image, StyleSheet, TouchableOpacity, View } from "react-native";

type EmptyStateDetailsProps = {
	icon?: any;

	message: string;

	actionText?: string;

	onAction?: () => void;

	style?: any;

	parrentColor?: string;

	innerColors?: readonly [string, string, ...string[]];
	img?: any;
};

export default function EmptyStateDetails({ icon, message, actionText, onAction, parrentColor, innerColors, img }: EmptyStateDetailsProps) {
	return (
		<View style={styles.container}>
			{icon && (
				<View style={[styles.iconContainer, { backgroundColor: parrentColor }]}>
					<LinearGradient
						style={styles.innerContainer}
						colors={innerColors ?? ["#1288FC", "#0B5297"]}
						start={{ x: 0.5, y: 0 }}
						end={{ x: 0, y: 0.5 }}>
						<Image source={icon} resizeMode="contain" style={{ width: 46.8, height: 36.55 }} />
					</LinearGradient>
				</View>
			)}
			{img && <Image source={img} resizeMode="contain" style={{ width: 64, height: 64, marginBottom: 16 }} />}
			<Typography numberOfLines={1} size={18} weight="500" color={Colors.gray.medium} style={{ fontFamily: "Nunito" }}>
				{message}
			</Typography>

			{actionText && (
				<TouchableOpacity onPress={onAction}>
					<Typography numberOfLines={1} size={18} weight="500" color="#0B5297" style={{ fontFamily: "Nunito" }}>
						{actionText}
					</Typography>
				</TouchableOpacity>
			)}
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		alignItems: "center",

		justifyContent: "center",

		marginTop: 36,
	},

	iconContainer: {
		width: 64,

		height: 64,

		borderRadius: 50,

		justifyContent: "center",

		alignItems: "center",

		marginBottom: 24,
	},

	innerContainer: {
		width: 53.26,

		height: 53.26,

		borderRadius: 50,

		justifyContent: "center",

		alignItems: "center",
	},
});

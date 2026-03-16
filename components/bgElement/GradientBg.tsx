import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Platform, StyleSheet, TouchableOpacity } from "react-native";

interface GradientBgProps {
	children: React.ReactNode;
	handlePress: () => void;
	style?: any;
	colors: readonly [string, string, ...string[]];
	parentStyle?: any;
}

const GradientBg = ({ children, handlePress, style, colors, parentStyle }: GradientBgProps) => {
	    const androidFixStyle = Platform.OS === 'android' ? { overflow: 'hidden' } : {};

	return (
		<TouchableOpacity   onPress={handlePress} activeOpacity={0.6} style={[parentStyle,androidFixStyle]}>
			<LinearGradient colors={colors} locations={[0.15, 0.8596]} style={[styles.gradientBackground, style]}>
				{children}
			</LinearGradient>
		</TouchableOpacity>
	);
};

export default GradientBg;

const styles = StyleSheet.create({
	gradientBackground: {
		// justifyContent: "center",
		// alignItems: "center",
			borderWidth: 0,
		borderColor: 'transparent',
		width: "100%",
		padding: 10,
	},
});

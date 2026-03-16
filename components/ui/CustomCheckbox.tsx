import { Colors } from "@/constants/Colors";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Pressable, StyleSheet, View } from "react-native";

interface CustomCheckboxProps {
	value: boolean;
	onValueChange: (value: boolean) => void;
}

const CustomCheckbox = ({ value, onValueChange }: CustomCheckboxProps) => {
	return (
		<Pressable onPress={() => onValueChange(!value)} style={[styles.checkbox, value && styles.checkboxSelected]}>
			{value && <Ionicons name="checkmark" size={16} color="white" />}
		</Pressable>
	);
};

const styles = StyleSheet.create({
	checkbox: {
		width: 24,
		height: 24,
		borderRadius: 4,
		borderWidth: 2,
		borderColor: "#454545",
		justifyContent: "center",
		alignItems: "center",
	},
	checkboxSelected: {
		backgroundColor: Colors.primary.blue,
		borderColor: Colors.primary.blue,
	},
});

export default CustomCheckbox;

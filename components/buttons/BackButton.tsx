import AntDesign from "@expo/vector-icons/AntDesign";
import React from "react";
import { StyleSheet, TouchableOpacity } from "react-native";
import { RightBtnProps } from "./RightBtn";

const BackButton = ({ otherStyles, handlePress ,disable}: RightBtnProps) => {
	return (
		<TouchableOpacity
		disabled={disable}
			onPress={handlePress}
			className={`bg-gray-100 flex items-center justify-center w-10 h-10 rounded-full ${otherStyles}`}
			activeOpacity={0.7}>
			<AntDesign name="arrow-left" size={18} color="#F8FAFC" />
		</TouchableOpacity>
	);
};

export default BackButton;

const styles = StyleSheet.create({});

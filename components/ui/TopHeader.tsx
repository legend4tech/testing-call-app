import { Colors } from "@/constants/Colors";

import { router } from "expo-router";

import React from "react";

import { Image, StyleProp, StyleSheet, TouchableOpacity, View, ViewStyle } from "react-native";

import BackButton from "../buttons/BackButton";

import Typography from "@/components/formatting/Typography";

const TopHeader = ({

	title,

	routeTo,

	actionBtn,

	onPress,

	otherStyle,

	icon,

	profileImage,

}: {

	title?: string;

	 otherStyle?: StyleProp<ViewStyle>;

	routeTo?: () => void;

	actionBtn?: React.ReactNode;

	onPress?: () => void;

	icon?: any;

	profileImage?: string;

}) => {

	return (

		<View style={[{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 12,paddingVertical:14 },otherStyle]}>

			<View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginTop: 0 }}>

				<BackButton handlePress={routeTo ? routeTo : () => router.back()} />

				{profileImage && <Image style={{ width: 40, height: 40, borderRadius: 20 }} source={{ uri: profileImage }} />}

				<View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>

					<Typography size={20} weight="700" color={Colors.white.dark}>

						{title}

					</Typography>

					{icon && <Image style={{ width: 24, height: 24 }} source={icon} resizeMode="contain" />}

				</View>

			</View>

			{actionBtn && (

				<TouchableOpacity activeOpacity={0.7} onPress={onPress}>

					{actionBtn}

				</TouchableOpacity>

			)}

		</View>

	);

};

export default TopHeader;

const styles = StyleSheet.create({});



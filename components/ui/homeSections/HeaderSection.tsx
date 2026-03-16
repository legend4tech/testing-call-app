import React from "react";
import { View, Pressable } from "react-native";
import { Image } from "expo-image";
import Typography from "@/components/formatting/Typography";
import { LocationBtn } from "@/components/buttons/LocationBtn";
import { Colors } from "@/constants/Colors";
import { appData } from "@/data/dummyData";

interface HeaderSectionProps {
	onAccountPress: () => void;
}

const HeaderSection = ({ onAccountPress }: HeaderSectionProps) => {
	return (
		<View className="px-4 mb-4">
			<View className="flex-row justify-between items-center">
				<Typography size={24} weight="800" color={Colors.white.light} style={{ fontFamily: "Nunito", flexShrink: 1 }}>
					What do you want today?
				</Typography>
				<Pressable className="h-full mt-2">
					<LocationBtn />
				</Pressable>
			</View>
		</View>
	);
};

export default HeaderSection;


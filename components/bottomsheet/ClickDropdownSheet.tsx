import { Colors } from "@/constants/Colors";
// import FastImage from '@d11/react-native-fast-image';
import { Feather } from "@expo/vector-icons";
import React, { ReactNode } from "react";
import { Image, TouchableOpacity, View } from "react-native";
import Typography from "@/components/formatting/Typography";

interface ClickDropdownSheetProps {
	title?: string;
	onClick?: () => void;
	selectedVal: any;
	bgColor: any;
	textColor?: any;
	placeholderColor?: string;
	mgTop?: any;
	textIcon?: ReactNode;
	flag?: string | null;
	showIcon?: boolean;
	type?: string;
	surfixIcon?: any;
	bgStyle?: string;
	titleColor?: string;
	placeholder?: string;
}

const ClickDropdownSheet: React.FC<ClickDropdownSheetProps> = ({
	title,
	onClick,
	selectedVal,
	showIcon = true,
	bgColor,
	mgTop,
	titleColor,
	textIcon,
	type,
	flag,
	placeholder = "Select group",
	textColor,
	placeholderColor = Colors.gray.medium,
	surfixIcon,
}) => {
	const icon = surfixIcon ?? <Feather name="chevron-down" size={24} color={Colors.gray.medium} />;
	const isPlaceholder = selectedVal == null || selectedVal === "";
	return (
		<View style={{ marginTop: mgTop }}>
			<View className="flex-row gap-x-2">
				{textIcon && textIcon}
				<Typography size={16} weight="500" color={titleColor ? titleColor : Colors.gray.medium2}>
					{title}
				</Typography>
			</View>
			<TouchableOpacity
				onPress={onClick}
				style={{ backgroundColor: bgColor }}
				className="flex-row justify-between items-center h-16 rounded-full px-5 mt-2">
				<View className="flex-row gap-x-2 items-center">
					{type === "country" && !flag && <View className="w-6 h-6 rounded-full" style={{ backgroundColor: Colors.gray.medium2 }} />}
					{flag && <Image source={{ uri: flag }} style={{ width: 24, height: 24, borderRadius: 12 }} />}
					<Typography numberOfLines={1} color={isPlaceholder ? placeholderColor : "#F7F7F7"} size={16} weight="500">
						{selectedVal != null && selectedVal !== "" ? String(selectedVal) : placeholder}
					</Typography>
				</View>
				{showIcon && icon}
			</TouchableOpacity>
		</View>
	);
};

export default ClickDropdownSheet;

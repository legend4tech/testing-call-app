import { Colors } from "@/constants/Colors";
import React from "react";
import { Image, View } from "react-native";
import Typography from "@/components/formatting/Typography";
import AppButton from "../buttons/AppButton";

interface EmptyListProps {
	image?: any;
	text?: string;
	actionText?: string;
	onActionBtnClick?: () => void;
}

const EmptyList = ({ image, text, actionText, onActionBtnClick }: EmptyListProps) => {
	return (
		<View className="flex-col justify-center items-center my-5 gap-4">
			<Image source={image} className="h-16 w-16" />
			<Typography size={16} weight="400" color={Colors.white.light2}>
				{text}
			</Typography>
			<AppButton title={actionText} handlePress={onActionBtnClick} style={{ width: 160 }} height={48} />
		</View>
	);
};

export default EmptyList;

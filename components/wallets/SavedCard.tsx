import { Colors } from "@/constants/Colors";
import Icons from "@/constants/Icons";
import React from "react";
import { Image, TouchableOpacity, StyleSheet, Text, View } from "react-native";
import Typography from '@/components/formatting/Typography';

type Props = {
	item: any;
	showDeleteIcon: boolean;
	onDelete?: () => void;
	onSelect?: ()=>void;
	isLast?: boolean
};

const SavedCard = ({ item, showDeleteIcon, onDelete, onSelect, isLast }: Props) => {
	
	return (
		<TouchableOpacity activeOpacity={0.6} onPress={onSelect} style={styles.infoBox} className={`${isLast || showDeleteIcon === false ? 'mb-4' : 'border-b-[0.5px] border-b-gray-900 pb-3 mb-3'}`}>
			<View>
				<View className="flex-row items-center mb-3">
					<Image source={Icons.mastercardIcon} className="h-6 w-6 mr-3"/>
					<Typography style={{ fontSize: 16, fontWeight: "500", color: Colors.white.light }}>{item.name}</Typography>
				</View>

				<Typography size={16} weight="400" color={Colors.gray.medium}>{item.bank} <Text style={{color: '#292929'}}>•</Text> {item.accountNumber}</Typography>
			</View>
			{showDeleteIcon && (
				<TouchableOpacity activeOpacity={0.6} onPress={onDelete}>
					<Image source={Icons.trash} style={{ width: 24, height: 24 }} tintColor={Colors.error} />
				</TouchableOpacity>
			)}
		</TouchableOpacity>
	);
};

export default SavedCard;

const styles = StyleSheet.create({
	infoBox: {
		gap: 10,
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
	},
});

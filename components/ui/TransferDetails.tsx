import { Colors } from "@/constants/Colors";
import AntDesign from '@expo/vector-icons/AntDesign';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import Waiting from '../../assets/svgs/account/wallets/waiting 1.svg';
import Typography from "@/components/formatting/Typography";

interface TransferDetailsProps{
	from?: string;
	to?: string;
	fromImg?: any;
	toImg?: any;
	status?: string;
	orderCreatedAt?: string;
	orderCompletedAt?: string;
	transactionTime?: string;
	transactionID?: string;
	method?: string;
	desc?: string
}

const TransferDetails:React.FC<TransferDetailsProps> = ({from, to, fromImg, toImg, status, orderCreatedAt, orderCompletedAt, transactionTime, transactionID, method, desc}) => {
	const color = status === "Pending" ? '#DC6803' : status === "Failed" ? '#F04438' : '#12B76A'
	const icon = status === "Pending" ? <Waiting/> : status === "Failed" ? <AntDesign name="closecircleo" size={20} color="#F04438" /> : <MaterialIcons name="done" size={20} color="#12B76A" />
	return (
		<View>
			{transactionID && <View className="flex-row justify-between items-center mb-4">
				<Typography size={16} weight="400" color={Colors.white.dark}>ID</Typography>
				<Typography size={16} weight="400" color={Colors.white.dark}>{transactionID}</Typography>
			</View>}
			{from && <View className="flex-row justify-between items-center mb-4">
				<Typography size={16} weight="400" color={Colors.white.dark}>From</Typography>
				<View className="flex-row items-center">
					{fromImg&&<Image source={fromImg} className="w-6 h-6 mr-2"/>}
					<Typography size={16} weight="400" color={Colors.white.dark}>{from}</Typography>
				</View>
			</View>}
			{to && <View className="flex-row justify-between items-center mb-4">
				<Typography size={16} weight="400" color={Colors.white.dark}>To</Typography>
				<View className="flex-row items-start justify-end w-2/5">
					{toImg && <Image source={toImg} className="w-6 h-6 mr-2"/>}
					<Typography size={16} weight="400" color={Colors.white.dark}>{to}</Typography>
				</View>
			</View>}
			{method && <View className="flex-row justify-between items-center mb-4">
				<Typography size={16} weight="400" color={Colors.white.dark}>Method</Typography>
				<Typography size={16} weight="400" color={Colors.white.dark}>{method}</Typography>
			</View>}
			{desc && <View className="flex-row justify-between items-center mb-4">
				<Typography size={16} weight="400" color={Colors.white.dark}>Description</Typography>
				<Typography size={16} weight="400" color={Colors.white.dark}>{desc}</Typography>
			</View>}
			{status && <View className="flex-row justify-between items-center mb-4">
				<Typography size={16} weight="400" color={Colors.white.dark}>Status</Typography>
				<View className="flex-row items-center">
					{icon}
					<Typography size={16} weight="400" color={color} style={{marginLeft: 8}}>{status}</Typography>
				</View>
			</View>}
			{orderCreatedAt && <View className="flex-row justify-between items-center mb-4">
				<Typography size={16} weight="400" color={Colors.white.dark}>Order created</Typography>
				<Typography size={16} weight="400" color={Colors.white.dark}>{orderCreatedAt}</Typography>
			</View>}
			{orderCompletedAt && <View className="flex-row justify-between items-center mb-4">
				<Typography size={16} weight="400" color={Colors.white.dark}>Order completed</Typography>
				<Typography size={16} weight="400" color={Colors.white.dark}>{orderCompletedAt}</Typography>
			</View>}
			{transactionTime && <View className="flex-row justify-between items-center mb-4">
				<Typography size={16} weight="400" color={Colors.white.dark}>Transaction time</Typography>
				<Typography size={16} weight="400" color={Colors.white.dark}>{transactionTime}</Typography>
			</View>}
		</View>
	);
};

export default TransferDetails;

const styles = StyleSheet.create({
	infoBox: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		paddingVertical: 20,
		borderBottomWidth: 1,
		borderColor: "#454545",
	},
});

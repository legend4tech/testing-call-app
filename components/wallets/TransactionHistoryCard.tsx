import { Colors } from "@/constants/Colors";
import images from "@/constants/images";
import { formatNaira } from "@/helpers/utils/utils";
import React from "react";
import { Image, View } from "react-native";
import Typography from '@/components/formatting/Typography';
import ArrowDownWithLine from "../icons/ArrowDownWithLine";
import { Naira } from "../icons/Naira";
import TwoWayIcon from "../icons/TwoWayIcon";
import WithdrawIcon from "../icons/WithdrawIcon";

type Props = {
	item: any;
	islast?: any
};

const TransactionHistoryCard = ({ item, islast }: Props) => {
	const icon = item.type === "Fund" ? <ArrowDownWithLine/>: item.type === "Transfer" ? <TwoWayIcon/>:<WithdrawIcon/>;
	return (
		<View className={`mb-2.5 ${islast ? '':'border-b-[0.5px] border-b-gray-900 pb-2.5'}`}>
			<View className="flex-row justify-between items-center">
				<View className="gap-1">
					<View className="flex-row gap-x-1 items-center">
						{icon}
						{/* <Image source={icon} resizeMode="contain" className="w-5 h-5 mr-2" style={{tintColor: '#fff'}} /> */}
						<Typography size={14} weight="600" color={Colors.white.light}>{item.title}</Typography>
					</View>

					{item.type === "Transfer" && (
						<View className="flex-row">
							<Image source={images.image} className="w-5 h-5 rounded-full mr-2"/>
							<Typography style={{ fontSize: 14, color: Colors.white.dark }} weight="400">{item.customerName}</Typography>
						</View>
					)}

					<Typography size={14} weight="400" color={Colors.gray.medium}>{item.date || "March 24, 2024 • 13:56"}</Typography>
				</View>
				<View className="flex-row items-center">
				{/* <MaterialCommunityIcons name="currency-ngn" size={20} color={Colors.white.dark} /> */}
				<Naira color={Colors.white.dark} width={13} height={13}/>
				<Typography size={16} weight="700" color={Colors.white.dark}>{formatNaira(item.price)}</Typography>
				</View>
			</View>
		</View>
	);
};

export default TransactionHistoryCard;
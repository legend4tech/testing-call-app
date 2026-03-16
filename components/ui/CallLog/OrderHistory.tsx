import Typography from "@/components/formatting/Typography";
import { Naira } from "@/components/icons/Naira";
import { ChatSvg } from "@/components/icons/Chat";
import { CallIcon } from "@/components/icons/CallIcon";
import { Colors } from "@/constants/Colors";
import Icons from "@/constants/Icons";
import { router } from "expo-router";
import React from "react";
import { Image, StyleSheet, TouchableOpacity, View } from "react-native";
import { MaterialCommunityIcons, MaterialIcons } from "@expo/vector-icons";

interface OrderHistoryProps {
	data: any;
	onOrderPress?: (item: any) => void;
}

const OrderHistory: React.FC<OrderHistoryProps> = ({ data, onOrderPress }) => {
	if (!data || data.length === 0) {
		return (
			<View className="mt-4">
				<Typography size={14} weight="400" style={{ color: Colors.gray.medium }}>
					No orders from this call
				</Typography>
			</View>
		);
	}

	return (
		<>
			<View className="mt-4">
				{data.map((item: any, index: number) => {
					const isLastItem = index === data?.length - 1;

					// Support both legacy format and API Order format
					const orderId = item.orderId ?? item.order_id;
					const dateStr = item.date ?? item.created_at ?? "";
					const time = item.time || (dateStr ? new Date(dateStr).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false }) : "—");
					const duration = item.duration ?? "—";
					const isIncoming = item.incoming ?? false;
					const callType = item.type || "voice";
					const amount = item.amount ?? (item.total_amount != null ? item.total_amount.toLocaleString() : "—");
					const orderStatus = item.orderStatus ?? item.status ?? "—";

					return (
						<TouchableOpacity
							key={orderId ?? index}
							onPress={() => (onOrderPress ? onOrderPress(item) : router.push("/(call)/CallSummary"))}
							className="flex-row items-center relative py-4"
							style={!isLastItem ? styles.itemWithBorder : null}>
							{/* Left Icon - Phone or Video */}
							<View className="mr-3 w-10 h-10 rounded-full bg-black-800 flex-row justify-center items-center">
								{callType === "video" ? <Image source={Icons.videoCall} className="h-5 w-5" /> : <Image source={Icons.calles} className="h-5 w-5" />}
							</View>

							{/* Main Content */}
							<View className="flex-1">
								{/* Direction and Status */}
								<View className="flex-row items-center mb-1">
									<Typography size={16} weight="500" style={{ color: Colors.white.light, marginRight: 8 }}>
										{isIncoming ? "Incoming" : "Outgoing"}
									</Typography>
									{/* Order Status Pill */}
									<View
										style={{
											backgroundColor: "#1F1F1F",
											paddingHorizontal: 8,
											paddingVertical: 2,
											borderRadius: 12,
										}}>
										<Typography size={12} weight="500" style={{ color: Colors.white.light }}>
											{orderStatus}
										</Typography>
									</View>
								</View>

								{/* Arrow, Time, Duration, and Price */}
								<View className="flex-row items-center justify-between">
									<View className="flex-row items-center flex-1">
										{/* Arrow Icon */}
										{isIncoming ? (
											<MaterialCommunityIcons name="arrow-bottom-left" size={16} color="#D92D20" />
										) : (
											<MaterialIcons name="arrow-outward" size={16} color="#039855" />
										)}
										{/* Time and Duration */}
										<Typography size={14} weight="500" style={{ color: Colors.gray.medium, marginLeft: 4 }}>
											{time} • {duration}
										</Typography>
										<Typography size={14} weight="500" style={{ color: Colors.gray.medium, marginLeft: 4 }}>
											•
										</Typography>
										<Typography size={14} weight="500" style={{ color: Colors.gray.medium, marginLeft: 4 }}>
											<Naira height={8} width={8} color={Colors.gray.medium} />
											{amount}
										</Typography>
									</View>
								</View>
							</View>

							{/* Right Icons - Chat and Phone */}
							<View className="flex-row items-center gap-3 ml-2">
								<TouchableOpacity>
									<ChatSvg width={20} height={20} fillColor={Colors.gray.medium} strokeColor={Colors.gray.medium} />
								</TouchableOpacity>
								<TouchableOpacity>
									<CallIcon width={20} height={20} fillColor={Colors.gray.medium} />
								</TouchableOpacity>
							</View>
						</TouchableOpacity>
					);
				})}
			</View>
		</>
	);
};

const styles = StyleSheet.create({
	itemWithBorder: {
		borderBottomWidth: 1,
		borderBottomColor: Colors.gray.light,
	},
});

export default OrderHistory;

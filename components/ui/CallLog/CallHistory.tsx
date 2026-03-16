import Typography from "@/components/formatting/Typography";
import { Colors } from "@/constants/Colors";
import Icons from "@/constants/Icons";
import { MaterialCommunityIcons, MaterialIcons } from "@expo/vector-icons";
import React from "react";
import { Image, TouchableOpacity, View } from "react-native";

interface CallHistoryProps {
	data: any;
	onCallPress?: (item: any) => void;
}

const CallHistory: React.FC<CallHistoryProps> = ({ data, onCallPress }) => {
	return (
		<View className="mt-4">
			{data.map((val: any, i: number) => (
				<View key={i}>
					<Typography size={16} weight="500" color={Colors.gray.medium} style={{ marginBottom: 16 }}>
						{val.date}
					</Typography>

					{val.values.map((item: any, idx: number) => {
						const lastIndex = idx === val.values.length - 1;
						const hasDuration = item.duration && item.duration.trim() !== "";

						const rowContent = (
							<>
								{/* Left Icon - Phone or Video */}
								<View className="mr-3 w-10 h-10 rounded-full bg-black-800 flex-row justify-center items-center">
									{item.type === "video" ? (
										<Image source={Icons.videoCall} className="h-5 w-5" />
									) : (
										<Image source={Icons.calles} className="h-5 w-5" />
									)}
								</View>

								{/* Main Content */}
								<View className="flex-1">
									{/* Direction */}
									<Typography size={16} weight="500" style={{ color: Colors.white.light, marginBottom: 4 }}>
										{item.incoming ? "Incoming" : "Outgoing"}
									</Typography>

									{/* Arrow and Time/Duration */}
									<View className="flex-row items-center">
										{/* Arrow Icon */}
										{item.incoming ? (
											<MaterialCommunityIcons name="arrow-bottom-left" size={16} color={item.status === "Missed" ? "#D92D20" : "#D92D20"} />
										) : (
											<MaterialIcons name="arrow-outward" size={16} color="#039855" />
										)}
										{/* Time and Duration */}
										<Typography size={14} weight="500" style={{ color: Colors.gray.medium, marginLeft: 4 }}>
											{item.time}
											{hasDuration ? ` • ${item.duration}` : ""}
										</Typography>
									</View>
								</View>
							</>
						);

						const rowClass = `flex-row items-center py-4 ${!lastIndex ? "border-b border-b-gray-100" : ""}`;

						return onCallPress ? (
							<TouchableOpacity
								key={idx}
								activeOpacity={0.7}
								onPress={() => onCallPress(item)}
								className={rowClass}>
								{rowContent}
							</TouchableOpacity>
						) : (
							<View key={idx} className={rowClass}>
								{rowContent}
							</View>
						);
					})}
				</View>
			))}
		</View>
	);
};

export default CallHistory;

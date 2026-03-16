import React from "react";
import { View, Pressable } from "react-native";
import { Image } from "expo-image";
import { Colors } from "@/constants/Colors";
import images from "@/constants/images";
import { appData } from "@/data/dummyData";

interface HomeStickyHeaderProps {
	userInfo?: {
		profile_image_url?: string;
	};
	onAccountPress: () => void;
	callActive: boolean;
}

const HomeStickyHeader = ({ userInfo, onAccountPress, callActive }: HomeStickyHeaderProps) => {
	return (
		<View
			style={{
				position: "sticky",
				top: 0,
				left: 0,
				right: 0,
				zIndex: 1000,
				backgroundColor: Colors.primary.main,
				paddingTop: callActive ? 12 : 11,
			}}>
			<View className="px-4 pb-2">
				<View className="flex-row justify-between items-center">
					<Pressable>
						<Image source={{ uri: appData.appLogo }} style={{ width: 30, height: 24, resizeMode: "cover" }} />
					</Pressable>
					<Pressable onPress={onAccountPress}>
						<Image
							source={userInfo?.profile_image_url ? { uri: userInfo?.profile_image_url } : images.avatarProfile}
							className="w-[36px] h-[36px] rounded-full"
							style={{ width: 36, height: 36, borderRadius: 18 }}
						/>
					</Pressable>
				</View>
			</View>
		</View>
	);
};

export default HomeStickyHeader;


import React from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { KitchenCard } from "@/components/ui/homeModules/KitchenCard";
import KitchenCardSkeletonLoader from "@/components/ui/skeletonLoaders/KitchenCardSkeltonLoader";

interface VendorSectionProps {
	vendor: any;
	isLast: boolean;
	onPress: (vendor: any) => void;
	conversations?: any[];
}

const VendorSection = ({ vendor, isLast, onPress, conversations }: VendorSectionProps) => {
	if (vendor?.loading) {
		return (
			<View className="px-4 mt-4">
				<KitchenCardSkeletonLoader />
			</View>
		);
	}

	const handleChatPress = () => {
		const storeId = vendor?.id;
		const storeName = vendor?.store_name || vendor?.name;

		// Find existing conversation with this store
		const existingChat = conversations?.find((conv: any) => conv.store_id === storeId);

		if (existingChat) {
			// Existing chat found - navigate with conversationId
			router.push({
				pathname: "/(chats)/ChatBoard",
				params: {
					chatId: existingChat.other_participant_id || storeId,
					chatType: existingChat.conversation_type || "user",
					conversationId: existingChat.id,
					recipientId: existingChat.other_participant_id,
					recipientName: existingChat.other_participant_name || storeName,
					storeId: storeId,
					data: JSON.stringify({
						id: existingChat.other_participant_id,
						name: existingChat.other_participant_name || storeName,
						profile_image_url: existingChat.other_participant_profile_image_url,
					}),
				},
			});
		} else {
			// No existing chat - create new one
			router.push({
				pathname: "/(chats)/ChatBoard",
				params: {
					chatId: storeId,
					chatType: "user",
					storeId: storeId,
					recipientName: storeName,
					data: JSON.stringify(vendor),
				},
			});
		}
	};

	const handleCallPress = () => {
		const storeName = vendor?.store_name || vendor?.name;
		router.push({
			pathname: "/(buy)/BeforeYouCall",
			params: {
				callee_id: vendor?.id,
				call_type: "audio",
				call_ui_type: "store",
				id_type: "store_id",
				...(storeName && { callee_name: storeName }),
			},
		});
	};

	return (
		<View className="px-4">
			<KitchenCard
				onPress={() => onPress(vendor)}
				opacity={0.7}
				data={vendor}
				lastChild={isLast}
				onChatPress={handleChatPress}
				onCallPress={handleCallPress}
			/>
		</View>
	);
};

export default React.memo(VendorSection);



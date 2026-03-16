import Notification from "@/assets/svgs/notification-bing.svg";
import BackButton from "@/components/buttons/BackButton";
import Typography from "@/components/formatting/Typography";
import { CallIcon } from "@/components/icons/CallIcon";
import { ChatSvg } from "@/components/icons/Chat";
import { ShareIcon } from "@/components/icons/ShareIcon";
import BlockUserModal from "@/components/modals/BlockUserModal";
import VendorStoreMap from "@/components/screen-components/VendorStoreMap";
import CallHistory from "@/components/ui/CallLog/CallHistory";
import OrderHistory from "@/components/ui/CallLog/OrderHistory";
import { MenuPopup } from "@/components/ui/MenuPopup";
import { SwipeableTabs } from "@/components/ui/SwipeableTabs";
import { Colors } from "@/constants/Colors";
import { appData } from "@/data/dummyData";
import { buildCallDetailsForSummary, transformCallLogsToCallHistory } from "@/helpers/utils/callLogTransform";
import showToast from "@/helpers/utils/showToast";
import useGetUserOrders from "@/hooks/orders/useGetUserOrders";
import type { Order } from "@/hooks/orders/useGetUserOrders";
import { FontAwesome5, MaterialIcons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import { Dimensions, Image, Modal, Pressable, ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";

const { width, height } = Dimensions.get("window");

const actionBtn = [
	{ id: 1, label: "Call" },
	{ id: 2, label: "Chat" },
	{ id: 3, label: "Alert" },
	{ id: 4, label: "Share" },
];

const tabs = [
	{ id: 1, label: "All", key: "all" },
	{ id: 2, label: "Orders", key: "orders" },
	{ id: 3, label: "Call log", key: "callLog" },
];

// Combined view component for "All" tab
const AllHistory = ({
	orders,
	calls,
	onCallPress,
	onOrderPress,
}: {
	orders: any[];
	calls: any[];
	onCallPress?: (entry: any) => void;
	onOrderPress?: (item: any) => void;
}) => {
	return (
		<View className="">
			<OrderHistory data={orders} onOrderPress={onOrderPress} />
			<CallHistory data={calls} onCallPress={onCallPress} />
		</View>
	);
};

interface CallLogGroup {
	participant_id: string;
	participant_name: string;
	participant_full_name: string;
	participant_image_url: string;
	items: Array<{
		id: number;
		participant_id: string;
		participant_name: string;
		participant_full_name: string;
		participant_image_url: string;
		call_type: "incoming" | "outgoing";
		call_duration: number | null;
		call_status: "answered" | "timeout" | "missed";
		channel_id: string;
		timestamp: number;
		created_at: number;
	}>;
}

const AboutCall = () => {
	const goBack = () => router.back();
	const { callLogGroup } = useLocalSearchParams<{ callLogGroup?: string }>();
	const { orders } = useGetUserOrders();

	const [activeButtons, setActiveButtons] = useState<number[]>([]);
	const [showDropDown, setShowDropDown] = useState(false);
	const [showBlock, setShowBlock] = useState(false);
	const [showFullscreenMap, setShowFullscreenMap] = useState(false);

	const group = useMemo((): CallLogGroup | null => {
		if (!callLogGroup) return null;
		try {
			return JSON.parse(callLogGroup) as CallLogGroup;
		} catch {
			return null;
		}
	}, [callLogGroup]);

	const callHistoryData = useMemo(() => {
		if (!group?.items?.length) return [];
		return transformCallLogsToCallHistory(group.items);
	}, [group?.items]);

	const ordersForParticipant = useMemo(() => {
		if (!group?.participant_id) return [];
		return orders.filter((o: Order) => o.store_id === group.participant_id);
	}, [orders, group?.participant_id]);

	const navigateToCallSummary = useCallback(
		(call: { id: number }) => {
			const item = group?.items?.find((i) => i.id === call.id);
			if (!item || !group) return;
			const details = buildCallDetailsForSummary(
				item,
				group.participant_full_name || group.participant_name,
				group.participant_image_url || ""
			);
			router.push({
				pathname: "/(call)/CallSummary",
				params: {
					callDetails: JSON.stringify(details),
					callLogItem: JSON.stringify(item),
				},
			});
		},
		[group]
	);

	const handleOrderPress = useCallback(
		(_order: any) => {
			// Use most recent answered call for context when opening from order
			const answeredCall = group?.items?.find((i) => i.call_status === "answered" && i.call_duration);
			const call = answeredCall ?? group?.items?.[0];
			if (call && group) {
				const details = buildCallDetailsForSummary(
					call,
					group.participant_full_name || group.participant_name,
					group.participant_image_url || ""
				);
				router.push({
					pathname: "/(call)/CallSummary",
					params: {
						callDetails: JSON.stringify(details),
						callLogItem: JSON.stringify(call),
					},
				});
			} else {
				router.push("/(call)/CallSummary");
			}
		},
		[group]
	);

	const onActionBtnPress = (id: number) => {
		setActiveButtons((prev) => (prev.includes(id) ? prev.filter((btnId) => btnId !== id) : [...prev, id]));
	};

	const handleBlock = () => {
		setShowBlock(false);
		router.push("/(tabs)/Home");
		showToast("success", "User blocked successfully");
	};

	const renderTabScene = useCallback(
		(tabId: number) => {
			const callData = callHistoryData.length > 0 ? callHistoryData : [];
			const orderData = ordersForParticipant.length > 0 ? ordersForParticipant : [];

			switch (tabId) {
				case 1:
					return (
						<AllHistory
							orders={orderData}
							calls={callData}
							onCallPress={navigateToCallSummary}
							onOrderPress={handleOrderPress}
						/>
					);
				case 2:
					return <OrderHistory data={orderData} onOrderPress={handleOrderPress} />;
				case 3:
					return (
						<CallHistory
							data={callData}
							onCallPress={(entry) => {
								const item = group?.items?.find((i) => i.id === entry.id);
								if (item) navigateToCallSummary(item);
							}}
						/>
					);
				default:
					return null;
			}
		},
		[callHistoryData, ordersForParticipant, group?.items, navigateToCallSummary, handleOrderPress]
	);

	return (
		<View style={{ backgroundColor: Colors.primary.main, flex: 1 }}>
			<View className="flex-row justify-between items-center absolute w-full px-3" style={styles.navPosition}>
				<View className="flex-row items-center gap-4">
					<BackButton handlePress={goBack} />
					<Typography size={20} weight="700" color={Colors.white.dark}>
						About call
					</Typography>
				</View>

				<View className="flex-row justify-between items-center gap-5">
					<TouchableOpacity
						onPress={() => setShowDropDown(true)}
						className="h-10 w-10 rounded-full bg-[#1C1C1C] flex-row justify-center items-center">
						<MaterialIcons name="more-vert" size={18} color={Colors.white.light} />
					</TouchableOpacity>

					<TouchableOpacity
						onPress={() => setShowFullscreenMap(true)}
						className={`bg-gray-100 flex items-center justify-center w-10 h-10 rounded-full`}>
						<FontAwesome5 name="expand-arrows-alt" size={18} color={Colors.white.light} />
					</TouchableOpacity>
				</View>
			</View>

			{showDropDown && (
				<MenuPopup
					top={120}
					onClose={() => setShowDropDown(false)}
					onBlockUser={() => {
						setShowBlock(true);
					}}
				/>
			)}
			{showDropDown && (
				<Pressable onPress={() => setShowDropDown(false)} style={[StyleSheet.absoluteFill, { zIndex: 1, backgroundColor: "rgba(0, 0, 0, 0.5)" }]}>
					<View style={{ flex: 1 }} />
				</Pressable>
			)}
			<ScrollView showsVerticalScrollIndicator={false}>
				<VendorStoreMap latitude={40.7128} longitude={-74.006} />
				<Image
					source={
						group?.participant_image_url && (group.participant_image_url.startsWith("http") || group.participant_image_url.startsWith("https"))
							? { uri: group.participant_image_url }
							: { uri: appData.rawProfile }
					}
					resizeMode="cover"
					style={styles.profile}
				/>

				<Typography size={20} weight="700" style={{ marginTop: 80, color: Colors.white.light, textAlign: "center" }}>
					{group?.participant_full_name || group?.participant_name || 'Unknown'}
				</Typography>

				<View className="flex-row justify-center mt-4 px-4">
					<View className="w-[202px] flex-row justify-between items-center">
						{actionBtn.map((btn) => {
							const isActive = activeButtons.includes(btn.id);

							const renderIcon = () => {
								switch (btn.id) {
									case 1:
										return <CallIcon width={24} height={24} fillColor={"#B5B5B5"} />;
									case 2:
										return <ChatSvg width={24} height={24} fillColor={"#B5B5B5"} strokeColor={"#B5B5B5"} />;
									case 3:
										return <Notification width={24} height={24} />;
									case 4:
										return <ShareIcon width={24} height={24} strokeColor={"#B5B5B5"} />;
									default:
										return null;
								}
							};

							return (
								<Pressable key={btn.id} onPress={() => onActionBtnPress(btn.id)} className="flex-col items-center">
									{renderIcon()}
									<Typography
										size={14}
										weight="400"
										style={{
											color: isActive ? Colors.white.light : Colors.gray.medium,
											fontFamily: "Nunito",
											marginTop: 4,
										}}>
										{btn.label}
									</Typography>
								</Pressable>
							);
						})}
					</View>
				</View>

				<View className="mt-1 ">
					<SwipeableTabs
						tabs={tabs}
						renderScene={renderTabScene}
						showSeeMore={false}
						activeColor={Colors.white.mediumLight}
						inactiveColor="#8F8F8F"
						indicatorColor="#ECECEC"
						height="100vh"
					/>
				</View>
			</ScrollView>

			<BlockUserModal
				visible={showBlock}
				onClose={() => setShowBlock(false)}
				onBlock={handleBlock}
				title="Block user"
				subTitle1="This user would no longer be able to message, see your posts or call you"
				leftBtnText="Cancel"
				rightBtnText="Block user"
				variant="danger"
			/>

			{/* Fullscreen Map Modal */}
			<Modal
				visible={showFullscreenMap}
				animationType="slide"
				transparent={true}
				onRequestClose={() => setShowFullscreenMap(false)}
				statusBarTranslucent={true}>
				<View style={{ flex: 1 }}>
					<VendorStoreMap latitude={40.7128} longitude={-74.006} height={height} />
					<View style={styles.fullscreenMapButton}>
						<BackButton handlePress={() => setShowFullscreenMap(false)}  />
					</View>
				</View>
			</Modal>
		</View>
	);
};

export default AboutCall;

const styles = StyleSheet.create({
	profile: {
		position: "absolute",
		width: 120,
		height: 120,
		top: width * 0.55,
		left: "50%",
		transform: [{ translateX: -60 }],
		borderRadius: 60,
	},

	navPosition: {
		top: height * 0.08,
		zIndex: 10,
	},

	fullscreenMapButton: {
		position: "absolute",
		top: height * 0.08,
		left: 20,
		zIndex: 1000,
	},
});

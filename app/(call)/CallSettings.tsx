/* eslint-disable react/no-unescaped-entities */
import CallIncoming from "@/assets/svgs/call-incoming.svg";
import CallSlash from "@/assets/svgs/call-slash.svg";
import Clock from "@/assets/svgs/clock.svg";
import UserRemove from "@/assets/svgs/user-remove.svg";
import WifiOff from "@/assets/svgs/wifi-off-02.svg";
import Typography from "@/components/formatting/Typography";
import { BottomSheetModal } from "@/components/ui/CustomBottomSheet";
import ToggleSwitch from "@/components/ui/ToggleSwitch";
import TopHeader from "@/components/ui/TopHeader";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import { useGetCallSettings, useToggleCallMute, useUpdateCallSettings } from "@/hooks/call/useCallSettings";
import { useToggleStoreVisibility } from "@/hooks/store/useStoreVisibility";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import { Pressable, StyleSheet, TouchableOpacity, View, Image } from "react-native";
import Info from "../../assets/svgs/info-circle.svg";
import Call from "../../assets/svgs/night-calls.svg";
import AppButton from "@/components/buttons/AppButton";
import images from "@/constants/images";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";

const CallSettings = () => {
	const { data: callSettings } = useGetCallSettings();
	const { toggleMute } = useToggleCallMute();
	const { updateCallSettings } = useUpdateCallSettings();
	const { toggleVisibility } = useToggleStoreVisibility();
	const storeInfo = useSelector((state: RootState) => state.user.storeInfo);

	const [infoVisible, setInfoVisible] = useState(false);
	const [hideStoreVisible, setHideStoreVisible] = useState(false);
	const [hideStore, setHideStore] = useState(false);
	const [muteCalls, setMuteCalls] = useState(false);
	const [offlineCalls, setOfflineCalls] = useState(false);
	const [callWaiting, setCallWaiting] = useState(false);

	// Update muteCalls state when callSettings data is loaded
	useEffect(() => {
		if (callSettings !== undefined) {
			// Only update if callSettings is defined (null is valid, means no settings)
			setMuteCalls(callSettings?.calls_muted || false);
			setOfflineCalls(callSettings?.availability_mode === "offline_only" || callSettings?.availability_mode === "always" || false);
			// Use queue_enabled for call waiting (as per API documentation)
			setCallWaiting(callSettings?.queue_enabled || false);
		}
	}, [callSettings]);

	// Sync hideStore state with storeInfo.is_hidden
	useEffect(() => {
		if (storeInfo?.is_hidden !== undefined) {
			setHideStore(storeInfo.is_hidden);
		}
	}, [storeInfo?.is_hidden]);

	const handleHideStoreToggle = () => {
		if (!hideStore) {
			// Show confirmation modal before hiding
			setHideStoreVisible(true);
		} else {
			// Directly show store (no confirmation needed)
			if (storeInfo?.id) {
				const previousValue = hideStore;
				setHideStore(false);
				toggleVisibility(
					{ storeId: storeInfo.id, isHidden: false },
					{
						onError: () => {
							// Revert on error
							setHideStore(previousValue);
						},
					}
				);
			}
		}
	};

	const confirmHideStore = () => {
		if (storeInfo?.id) {
			const previousValue = hideStore;
			setHideStore(true);
			setHideStoreVisible(false);
			toggleVisibility(
				{ storeId: storeInfo.id, isHidden: true },
				{
					onError: () => {
						// Revert on error
						setHideStore(previousValue);
					},
				}
			);
		}
	};

	return (
		<Wrapper>
			<TopHeader
				title="Settings"
				otherStyle={{ paddingHorizontal: 0 }}
				actionBtn={
					<Pressable onPress={() => setInfoVisible(true)}>
						<Info />
					</Pressable>
				}
			/>
			<Typography style={{ marginTop: 14 }} size={16} color={Colors.white.dark}>
				Manage your call preferences, set availability time and so much more!
			</Typography>

			{/* Hide my store */}
			<View style={styles.row}>
				<View style={styles.rowText}>
					<Typography weight="700" size={18} color={Colors.white.light}>
						Hide my store
					</Typography>
					<Typography weight="400" size={16} color={Colors.white.dark} style={{ marginTop: 3 }}>
						Your store will not be visible to customers
					</Typography>
				</View>
				<ToggleSwitch value={hideStore} onValueChange={handleHideStoreToggle} />
			</View>

			{/* Business hours */}
			<TouchableOpacity onPress={() => router.push("/BusinessHours")} style={styles.row} className="items-center">
				<View style={styles.rowText}>
					<Typography weight="700" size={18} color={Colors.white.light}>
						Business hours
					</Typography>
					<Typography weight="400" size={16} color={Colors.white.dark} style={{ marginTop: 3 }}>
						Set the days and times your store is open
					</Typography>
				</View>
				<Ionicons name="chevron-forward" size={28} color="grey" />
			</TouchableOpacity>

			{/* Mute calls */}
			<View style={styles.row}>
				<View style={styles.rowText}>
					<Typography weight="700" size={18} color={Colors.white.light}>
						Mute calls
					</Typography>
					<Typography weight="400" size={16} color={Colors.white.dark} style={{ marginTop: 3 }}>
						This prevents users from calling you
					</Typography>
				</View>
				<ToggleSwitch
					value={Boolean(muteCalls)}
					onValueChange={(value) => {
						// Store previous value for rollback
						const previousValue = muteCalls;
						// Optimistic update
						setMuteCalls(value);
						// Call API - will revert on error
						toggleMute(value, {
							onError: () => {
								// Revert to previous value on error
								setMuteCalls(previousValue);
							},
						});
					}}
				/>
			</View>

			{/* Call routing */}
			<TouchableOpacity onPress={() => router.push("/CallRouting")} style={styles.row} className="items-center">
				<View style={styles.rowText}>
					<Typography weight="700" size={18} color={Colors.white.light}>
						Call routing
					</Typography>
					<Typography weight="400" size={16} color={Colors.white.dark} style={{ marginTop: 3 }}>
						Assign who to answer calls
					</Typography>
				</View>
				<Ionicons name="chevron-forward" size={28} color="grey" />
			</TouchableOpacity>

			{/* Available call time */}
			<TouchableOpacity onPress={() => router.push("/AvailableSettings")} style={styles.row} className="items-center">
				<View style={styles.rowText}>
					<Typography weight="700" size={18} color={Colors.white.light}>
						Available call time
					</Typography>
					<Typography weight="400" size={16} color={Colors.white.dark} style={{ marginTop: 3 }}>
						Users can only connect with you at these time
					</Typography>
				</View>
				<Ionicons name="chevron-forward" size={28} color="grey" />
			</TouchableOpacity>

			{/* Enable offline calls */}
			<View style={styles.row}>
				<View style={styles.rowText}>
					<Typography weight="700" size={18} color={Colors.white.light}>
						Enable offline calls
					</Typography>
					<Typography weight="400" size={16} color={Colors.white.dark} style={{ marginTop: 3 }}>
						Receive calls when you are not on the app
					</Typography>
					<View className="flex-row items-center mt-1">
						<Typography size={14} color={Colors.white.dark}>
							Powered by{" "}
						</Typography>
						<View className="flex-row items-center">
							<Image source={images.klogo} style={{ width: 20, height: 20 }} />
							<Typography size={16} weight="700" color={Colors.white.light}>
								{" "}
								KudiLine
							</Typography>
						</View>
					</View>
				</View>
				<ToggleSwitch value={offlineCalls} onValueChange={() => setOfflineCalls(!offlineCalls)} />
			</View>

			{/* Enable call waiting */}
			<View style={styles.row}>
				<View style={styles.rowText}>
					<Typography weight="700" size={18} color={Colors.white.light}>
						Enable call waiting
					</Typography>
					<Typography weight="400" size={16} color={Colors.white.dark} style={{ marginTop: 3 }}>
						Let users queue for call when you are on another call
					</Typography>
				</View>
				<ToggleSwitch
					value={callWaiting}
					onValueChange={(value) => {
						// Store previous value for rollback
						const previousValue = callWaiting;
						// Optimistic update
						setCallWaiting(value);
						// Call API - will revert on error
						updateCallSettings(
							{ queue_enabled: value },
							{
								onError: () => {
									// Revert to previous value on error
									setCallWaiting(previousValue);
								},
							}
						);
					}}
				/>
			</View>

			{/* Blocked contacts */}
			<TouchableOpacity onPress={() => router.push("/(account)/BlockedContacts")} style={styles.row} className="items-center">
				<View style={styles.rowText}>
					<Typography weight="700" size={18} color={Colors.white.light}>
						Blocked contacts (100)
					</Typography>
					<Typography weight="400" size={16} color={Colors.white.dark} style={{ marginTop: 3 }}>
						See your blocked contacts
					</Typography>
				</View>
				<Ionicons name="chevron-forward" size={28} color="grey" />
			</TouchableOpacity>
			<BottomSheetModal
				scrollable
				backdropOpacity={0.5}
				visible={infoVisible}
				onClose={() => setInfoVisible(false)}
				snapPoints={["85%"]}
				showCloseButton
				header={
					<Typography weight="700" size={20} color={Colors.white.dark}>
						About call settings
					</Typography>
				}>
				<View style={{  paddingBottom: 20 }}>
					<View className="place-items-center justify-center items-center my-4">
						<Call />
					</View>
					<Typography style={{ marginTop: 25, marginBottom: 10 }} size={16} color={Colors.white.mediumLight} weight="600">
						Here, you can adjust your call settings to control when and how users can reach you.
					</Typography>
					<View className="flex-row gap-x-3 items-center my-2">
						<CallSlash />
						<Typography color={Colors.white.dark} weight="500" size={15} style={{ flex: 1 }}>
							Mute Calls: Prevent any incoming calls.
						</Typography>
					</View>
					<View className="flex-row gap-x-3 items-center my-2">
						<Clock />
						<Typography color={Colors.white.dark} style={{ flexWrap: "wrap", flex: 1 }} weight="500" size={15}>
							Available Call Time: Set specific times when users can connect with you.
						</Typography>
					</View>
					<View className="flex-row gap-x-3 items-center my-2">
						<WifiOff />
						<Typography color={Colors.white.dark} weight="500" size={15} style={{ flex: 1 }}>
							Enable Offline Calls: Receive calls even when you're not active on the app.
						</Typography>
					</View>
					<View className="flex-row gap-x-3 items-center my-2">
						<CallIncoming />
						<Typography color={Colors.white.dark} weight="500" size={15} style={{ flex: 1 }}>
							Enable Call Waiting: Let users wait if you're already on another call.
						</Typography>
					</View>
					<View className="flex-row gap-x-3 items-center my-2">
						<UserRemove />
						<Typography color={Colors.white.dark} weight="500" size={15} style={{ flex: 1 }}>
							Blocked Contacts: Manage and view users you've blocked.
						</Typography>
					</View>

					<Typography weight="600" style={{ marginTop: 20 }} size={16}>
						This section helps you customize your availability and manage incoming calls effectively.
					</Typography>
				</View>
			</BottomSheetModal>

			<BottomSheetModal
				visible={hideStoreVisible}
				onClose={() => setHideStoreVisible(false)}
				snapPoints={["50%"]}
				showCloseButton
				header={
					<Typography weight="700" size={24} color={Colors.white.light}>
						Hide my store
					</Typography>
				}
				footer={
					<View className="flex-row justify-between gap-x-4">
						<AppButton title="Don’t hide" handlePress={() => setHideStoreVisible(false)} variant="secondary" style={{ flex: 1 }} />
						<AppButton title="Hide store" handlePress={confirmHideStore} style={{ flex: 1 }} />
					</View>
				}>
				<View className="">
					<View className="items-center my-6">
						<Image source={images.hideStore} style={{ width: 200, height: 200 }} resizeMode="contain" />
					</View>
					<Typography size={16} color={Colors.white.dark}>
						I’ve made too much money, I want to be unavailable for my business at this time.
					</Typography>
				</View>
			</BottomSheetModal>
		</Wrapper>
	);
};

export default CallSettings;

const styles = StyleSheet.create({
	row: {
		marginTop: 20,
		flexDirection: "row",
		justifyContent: "space-between",
		width: "100%",
	},

	rowText: {
		flex: 1,
		paddingRight: 10,
	},
});

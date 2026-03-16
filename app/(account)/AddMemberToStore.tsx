import Profile from "@/assets/svgs/profile.svg";
import AppButton from "@/components/buttons/AppButton";
import RadioBtn from "@/components/buttons/RadioBtn";
import Typography from "@/components/formatting/Typography";
import { BottomSheetModal } from "@/components/ui/CustomBottomSheet";
import ClickDropdownSheet from "@/components/bottomsheet/ClickDropdownSheet";
import ToggleSwitch from "@/components/ui/ToggleSwitch";
import TopHeader from "@/components/ui/TopHeader";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import { getData, removeData } from "@/helpers/utils/storage";
import showToast from "@/helpers/utils/showToast";

import { useFocusEffect } from "@react-navigation/native";
import { router } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { RootState } from "@/redux/store";
import { useForm } from "react-hook-form";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";
import { useSelector } from "react-redux";
import { useAddTeamMember } from "@/hooks/store/useStoreTeam";
import { AddTeamMemberPayload } from "@/helpers/types/store/store.types";

interface contactType {
	id?: string;
	user_id?: string;
	name?: string;
	phoneNumbers?: { countryCode: string; digits: string }[];
	isOnKudiCall?: boolean;
	profile_image_url?: string;
	image_url?: string;
	first_name?: string;
	last_name?: string;
	phone?: string;
	phone_number?: string;
	email?: string;
}
const AddMemberToStore = () => {
	const [visible, setVisible] = useState(false);
	const [seletedLocation, setSelectLocation] = useState<string>("");
	const [seletedContact, setSelectContat] = useState<contactType | null>(null);
	const { storeInfo } = useSelector((state: RootState) => state.user);

	// Clear form after successful addition
	const clearForm = useCallback(() => {
		setSelectContat(null);
		setSelectLocation("");
		setNotifications({
			store_profile: false,
			products: false,
			orders: false,
			calls: false,
			chat: false,
			requests: false,
			team: false,
			admin: false,
		});
		removeData("userContact");
	}, []);

	const { addTeamMember, isAddingMember } = useAddTeamMember(clearForm);

	// console.log("StoreInfo", JSON.stringify(storeInfo?.location, null, 2));
	// console.log("StoreInfo", storeInfo?.location);

	const [notifications, setNotifications] = useState({
		store_profile: false,
		products: false,
		orders: false,
		calls: false,
		chat: false,
		requests: false,
		team: false,
		admin: false,
	});

	const handleToggleChange = (key: keyof typeof notifications) => (value: boolean) => {
		setNotifications((prev) => {
			const newState = { ...prev, [key]: value };

			if (key === "admin" && value) {
				return {
					store_profile: true,
					products: true,
					orders: true,
					calls: true,
					requests: true,
					team: true,
					admin: true,
					chat: true,
				};
			}

			if (key !== "admin" && !value && prev.admin) {
				newState.admin = false;
			}

			return newState;
		});
	};

	const { setValue, watch } = useForm();
	const location = watch("user_location");

	// Get display value for selected contact - return null instead of empty string for placeholder to show
	const getSelectedContactDisplay = () => {
		if (seletedContact?.name) {
			return seletedContact.name;
		}
		if (seletedContact?.first_name || seletedContact?.last_name) {
			const name = `${seletedContact.first_name || ""} ${seletedContact.last_name || ""}`.trim();
			return name || null;
		}
		return null;
	};

	const handleAddMember = () => {
		if (!storeInfo?.id) return;

		// Get user_id from selected contact
		const userId = seletedContact?.user_id;

		// Validate that user_id is provided
		if (!userId) {
			showToast("error", "Please select a contact to add as team member");
			return;
		}

		// Build payload with only required fields
		const payload: AddTeamMemberPayload = {
			store_id: storeInfo.id,
			user_id: userId,
			permissions: notifications,
		};

		// Add location if selected
		if (seletedLocation) {
			payload.location = seletedLocation;
		}

		// console.log("Adding team member with payload:", payload);
		addTeamMember(payload);
	};

	useFocusEffect(
		useCallback(() => {
			async function userContact() {
				const contact = (await getData("userContact")) as contactType | null;
				if (contact) {
					setSelectContat(contact);
				}
			}
			userContact();
		}, [])
	);

	useEffect(() => {
		if (seletedLocation) {
			setValue("user_location", seletedLocation);
		}
	}, [seletedLocation, setValue]);
	return (
		<KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
			<Wrapper>
				<View className="flex-row justify-between items-center">
					<TopHeader title="Add member" otherStyle={{ paddingHorizontal: 0 }} />
				</View>
				<ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 30 }} showsVerticalScrollIndicator={false}>
					<View className="gap-y-7 mt-4">
						<View>
							<ClickDropdownSheet
								title="Select member"
								onClick={() => router.push("/(account)/SelectContact")}
								selectedVal={getSelectedContactDisplay()}
								bgColor={Colors.background.modal}
								titleColor={Colors.gray.medium}
								placeholder="Select member from contacts"
								surfixIcon={<Profile width={20} height={20} />}
								showIcon={true}
							/>
							{seletedContact && !seletedContact.user_id && (
								<View className="mt-2 p-2 bg-yellow-500/10 rounded-lg border border-yellow-500/20">
									<Typography size={14} color="#FBBF24">
										⚠ This contact is not registered on KudiCall
									</Typography>
								</View>
							)}
						</View>
						<ClickDropdownSheet
							title="Select location"
							onClick={() => setVisible(true)}
							selectedVal={seletedLocation || location || null}
							bgColor={Colors.background.modal}
							titleColor={Colors.gray.medium}
							placeholder="Select location"
						/>
					</View>
					<View className="mt-6 mb-2">
						<Typography size={20} weight="600">
							Permissions
						</Typography>
						<Typography color={Colors.white.dark}>Select the responsibilities of this member</Typography>
					</View>

					<View style={styles.row}>
						<View style={styles.rowText}>
							<Typography weight="700" size={18} color={Colors.white.light}>
								Store profile
							</Typography>
							<Typography weight="400" size={16} color={Colors.white.dark}>
								Update store information
							</Typography>
						</View>
						<ToggleSwitch value={notifications.store_profile} onValueChange={handleToggleChange("store_profile")} />
					</View>

					<View style={styles.row}>
						<View style={styles.rowText}>
							<Typography weight="700" size={18} color={Colors.white.light}>
								Products
							</Typography>
							<Typography weight="400" size={16} color={Colors.white.dark}>
								Add, edit or delete products from your store
							</Typography>
						</View>
						<ToggleSwitch value={notifications.products} onValueChange={handleToggleChange("products")} />
					</View>

					<View style={styles.row}>
						<View style={styles.rowText}>
							<Typography weight="700" size={18} color={Colors.white.light}>
								Orders
							</Typography>
							<Typography weight="400" size={16} color={Colors.white.dark}>
								Approve and update order
							</Typography>
						</View>
						<ToggleSwitch value={notifications.orders} onValueChange={handleToggleChange("orders")} />
					</View>

					<View style={styles.row}>
						<View style={styles.rowText}>
							<Typography weight="700" size={18} color={Colors.white.light}>
								Calls
							</Typography>
							<Typography weight="400" size={16} color={Colors.white.dark}>
								Answer calls to store
							</Typography>
						</View>
						<ToggleSwitch value={notifications.calls} onValueChange={handleToggleChange("calls")} />
					</View>

					<View style={styles.row}>
						<View style={styles.rowText}>
							<Typography weight="700" size={18} color={Colors.white.light}>
								Chats
							</Typography>
							<Typography weight="400" size={16} color={Colors.white.dark}>
								Respond and initiate chat to customers
							</Typography>
						</View>
						<ToggleSwitch value={notifications.chat} onValueChange={handleToggleChange("chat")} />
					</View>

					<View style={styles.row}>
						<View style={styles.rowText}>
							<Typography weight="700" size={18} color={Colors.white.light}>
								Requests
							</Typography>
							<Typography weight="400" size={16} color={Colors.white.dark}>
								Receive and respond to calls or chats
							</Typography>
						</View>
						<ToggleSwitch value={notifications.requests} onValueChange={handleToggleChange("requests")} />
					</View>

					<View style={styles.row}>
						<View style={styles.rowText}>
							<Typography weight="700" size={18} color={Colors.white.light}>
								Team
							</Typography>
							<Typography weight="400" size={16} color={Colors.white.dark}>
								Add or remove team members
							</Typography>
						</View>
						<ToggleSwitch value={notifications.team} onValueChange={handleToggleChange("team")} />
					</View>

					<View style={styles.row} className="mb-36-">
						<View style={styles.rowText}>
							<Typography weight="700" size={18} color={Colors.white.light}>
								Admin
							</Typography>
							<Typography weight="400" size={16} color={Colors.white.dark}>
								Access to all permissions
							</Typography>
						</View>
						<ToggleSwitch value={notifications.admin} onValueChange={handleToggleChange("admin")} />
					</View>
					<View className="mb-36"></View>
				</ScrollView>
				<View className="">
					<AppButton
						title="Add member"
						isLoading={isAddingMember}
						disabled={!seletedContact?.user_id || !seletedLocation || isAddingMember}
						handlePress={handleAddMember}
					/>
				</View>
				<BottomSheetModal
					scrollable={true}
					header={
						<Typography size={20} weight="700" color={Colors.white.dark} style={{ marginBottom: 8 }}>
							Select location
						</Typography>
					}
					footer={
						<AppButton handlePress={() => setVisible(false)} disabled={!seletedLocation.length} title="Continue" style={{ marginBottom: 18 }} />
					}
					visible={visible}
					onClose={() => setVisible(false)}
					snapPoints={["40%"]}>
					<View className="px-0">
						<View>
							{(Array.isArray(storeInfo?.location) ? storeInfo.location : ([storeInfo?.location].filter(Boolean) as string[])).map((item: any) => (
								<TouchableOpacity onPress={() => setSelectLocation(item)} key={item} className="mb-7 flex-row justify-between">
									<Typography size={17} weight="600">
										{item}
									</Typography>
									<RadioBtn handlePress={() => setSelectLocation(item)} active={seletedLocation === item} />
								</TouchableOpacity>
							))}
						</View>
					</View>
				</BottomSheetModal>
			</Wrapper>
		</KeyboardAvoidingView>
	);
};

export default AddMemberToStore;

const styles = StyleSheet.create({
	row: {
		marginTop: 16,
		flexDirection: "row",
		justifyContent: "space-between",
		width: "100%",
	},

	rowText: {
		flex: 1,
		paddingRight: 10,
	},
});

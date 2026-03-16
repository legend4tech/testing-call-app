import AppButton from "@/components/buttons/AppButton";
import BackButton from "@/components/buttons/BackButton";
import RadioBtn from "@/components/buttons/RadioBtn";
import Typography from "@/components/formatting/Typography";
import { BottomSheetModal } from "@/components/ui/CustomBottomSheet";
import ClickDropdownSheet from "@/components/bottomsheet/ClickDropdownSheet";
import ToggleSwitch from "@/components/ui/ToggleSwitch";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import { TeamMember } from "@/helpers/types/store/store.types";
import { useUpdateTeamMemberPermissions } from "@/hooks/store/useStoreTeam";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import { RootState } from "@/redux/store";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";
import { useSelector } from "react-redux";

const EditMemberPermissions = () => {
	const { member: memberParam } = useLocalSearchParams<{ member?: string }>();

	// Memoize the parsed member to prevent recreating on every render
	const member: TeamMember | null = useMemo(() => {
		if (!memberParam) return null;
		try {
			return JSON.parse(memberParam);
		} catch {
			return null;
		}
	}, [memberParam]);

	const goBack = () => router.back();
	const [locationModalVisible, setLocationModalVisible] = useState(false);
	const { storeInfo } = useSelector((state: RootState) => state.user);
	const { updatePermissions, isUpdatingPermissions } = useUpdateTeamMemberPermissions(() => {
		router.back();
	});

	// Initialize permissions state with member data
	const [permissions, setPermissions] = useState(() => ({
		store_profile: member?.permissions?.store_profile || false,
		products: member?.permissions?.products || false,
		orders: member?.permissions?.orders || false,
		calls: member?.permissions?.calls || false,
		chat: member?.permissions?.chat || false,
		requests: member?.permissions?.requests || false,
		team: member?.permissions?.team || false,
		admin: member?.permissions?.admin || false,
	}));

	const [selectedLocation, setSelectedLocation] = useState<string>(member?.location || "");

	// Initialize permissions and location only once when member changes
	useEffect(() => {
		if (member) {
			setPermissions({
				store_profile: member.permissions?.store_profile || false,
				products: member.permissions?.products || false,
				orders: member.permissions?.orders || false,
				calls: member.permissions?.calls || false,
				chat: member.permissions?.chat || false,
				requests: member.permissions?.requests || false,
				team: member.permissions?.team || false,
				admin: member.permissions?.admin || false,
			});
			setSelectedLocation(member.location || "");
		}
		// Use member?.id as dependency instead of the whole member object
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [member?.id, member?.user_id]);

	const handleToggleChange = (key: keyof typeof permissions) => (value: boolean) => {
		setPermissions((prev) => {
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

	const handleUpdatePermissions = () => {
		if (!storeInfo?.id || !member) return;

		const payload = {
			store_id: storeInfo.id,
			user_id: member.user_id,
			permissions: permissions,
			...(selectedLocation && { location: selectedLocation }),
		};

		// console.log("payload", JSON.stringify(payload, null, 2));
		updatePermissions(payload);
		// router.back() will be called when mutation succeeds (handled in the hook)
	};

	if (!member) {
		return (
			<Wrapper>
				<View className="h-full w-full py-[10px] flex-1 bg-primary">
					<BackButton handlePress={goBack} />
					<View className="mt-20">
						<Typography align="center" color={Colors.error}>
							Member data not found
						</Typography>
					</View>
				</View>
			</Wrapper>
		);
	}

	return (
		<Wrapper>
			<View className="h-full w-full py-[10px] flex-1 bg-primary">
				<View className="flex-row justify-between items-center mb-6">
					<View className="flex-row items-center">
						<BackButton handlePress={goBack} otherStyles="width: 10%" />
						<Typography size={20} weight="700" style={{ marginLeft: 10, color: Colors.white.dark }}>
							Edit Permissions
						</Typography>
					</View>
				</View>

				<View className="mb-4 pb-4 border-b border-white/10">
					<Typography size={16} weight="600" style={{ marginBottom: 4 }}>
						{member.user_name || member.user_email || member.user_phone || "Team Member"}
					</Typography>
					{member.is_owner && (
						<View className="bg-blue-500/20 px-2 py-1 rounded self-start mt-2">
							<Typography size={12} weight="600" color="#60A5FA">
								Store Owner
							</Typography>
						</View>
					)}
				</View>

				<KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
					<ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 30 }} showsVerticalScrollIndicator={false}>
						<View className="gap-y-7">
							<View>
								<ClickDropdownSheet
									title="Select location"
									onClick={() => setLocationModalVisible(true)}
									selectedVal={selectedLocation || ""}
									bgColor={Colors.background.modal}
									titleColor={Colors.gray.medium}
									placeholder="Select location"
								/>
							</View>

							<View className="mt-4 mb-2">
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
								<ToggleSwitch value={permissions.store_profile} onValueChange={handleToggleChange("store_profile")} />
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
								<ToggleSwitch value={permissions.products} onValueChange={handleToggleChange("products")} />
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
								<ToggleSwitch value={permissions.orders} onValueChange={handleToggleChange("orders")} />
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
								<ToggleSwitch value={permissions.calls} onValueChange={handleToggleChange("calls")} />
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
								<ToggleSwitch value={permissions.chat} onValueChange={handleToggleChange("chat")} />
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
								<ToggleSwitch value={permissions.requests} onValueChange={handleToggleChange("requests")} />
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
								<ToggleSwitch value={permissions.team} onValueChange={handleToggleChange("team")} />
							</View>

							<View style={styles.row} className="mb-8">
								<View style={styles.rowText}>
									<Typography weight="700" size={18} color={Colors.white.light}>
										Admin
									</Typography>
									<Typography weight="400" size={16} color={Colors.white.dark}>
										Access to all permissions
									</Typography>
								</View>
								<ToggleSwitch value={permissions.admin} onValueChange={handleToggleChange("admin")} />
							</View>
						</View>
					</ScrollView>

					<View className="mt-4 mb-6">
						<AppButton
							title="Update Permissions"
							isLoading={isUpdatingPermissions}
							disabled={isUpdatingPermissions}
							handlePress={handleUpdatePermissions}
						/>
					</View>
				</KeyboardAvoidingView>

				<BottomSheetModal
					scrollable={true}
					header={
						<Typography size={20} weight="700" color={Colors.white.dark} style={{ marginBottom: 8 }}>
							Select location
						</Typography>
					}
					footer={
						<AppButton
							handlePress={() => setLocationModalVisible(false)}
							disabled={!selectedLocation.length}
							title="Continue"
							style={{ marginBottom: 18 }}
						/>
					}
					visible={locationModalVisible}
					onClose={() => setLocationModalVisible(false)}
					snapPoints={["40%"]}>
					<View className="px-0">
						<View>
							{(Array.isArray(storeInfo?.location) ? storeInfo.location : ([storeInfo?.location].filter(Boolean) as string[])).map((item: any) => (
								<TouchableOpacity onPress={() => setSelectedLocation(item)} key={item} className="mb-7 flex-row justify-between">
									<Typography size={17} weight="600">
										{item}
									</Typography>
									<RadioBtn handlePress={() => setSelectedLocation(item)} active={selectedLocation === item} />
								</TouchableOpacity>
							))}
						</View>
					</View>
				</BottomSheetModal>
			</View>
		</Wrapper>
	);
};

export default EditMemberPermissions;

const styles = StyleSheet.create({
	row: {
		flexDirection: "row",
		justifyContent: "space-between",
		width: "100%",
	},

	rowText: {
		flex: 1,
		paddingRight: 10,
	},
});

import Activity from "@/assets/svgs/activity.svg";
import { default as AddTeam } from "@/assets/svgs/add team.svg";
import AddCircle from "@/assets/svgs/add-circle.svg";
import Info from "@/assets/svgs/info-circle.svg";
import Typography from "@/components/formatting/Typography";
import TopHeader from "@/components/ui/TopHeader";
import TeamMemberCard from "@/components/ui/TeamMemberCard";
import Wrapper from "@/components/ui/Wrapper";
import BlockUserModal from "@/components/modals/BlockUserModal";
import TrashFullIcon from "@/components/icons/TrashFullIcon";
import { Colors } from "@/constants/Colors";
import Icons from "@/constants/Icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { RootState } from "@/redux/store";
import React, { useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSelector } from "react-redux";
import { useDeleteTeamMember, useGetTeamMembers } from "@/hooks/store/useStoreTeam";
import { TeamMember } from "@/helpers/types/store/store.types";
import AboutTeam from "@/components/bottomsheet/AboutTeam";

const ManageStoreTeam = () => {
	const [visisble, setVisible] = useState(false);
	const [deleteModalVisible, setDeleteModalVisible] = useState(false);
	const [memberToDelete, setMemberToDelete] = useState<TeamMember | null>(null);
	const { storeInfo } = useSelector((state: RootState) => state.user);
	const storeId = storeInfo?.id;
	const { data: membersData, isLoading, isError } = useGetTeamMembers(storeId);
	const { deleteTeamMember, isDeletingMember } = useDeleteTeamMember();
	const members = membersData?.data || [];

	// console.log("🔍 Members:", JSON.stringify(members, null, 2));

	const handleMemberPress = (member: TeamMember) => {
		router.push({
			pathname: "/(account)/MemberProfile",
			params: { member: JSON.stringify(member) },
		});
	};

	const handleEditMember = (member: TeamMember) => {
		// Cannot edit store owner
		if (member.is_owner) {
			return;
		}
		router.push({
			pathname: "/(account)/EditMemberPermissions",
			params: { member: JSON.stringify(member) },
		});
	};

	const handleDeleteClick = (member: TeamMember) => {
		// Cannot delete store owner
		if (member.is_owner) {
			return;
		}
		setMemberToDelete(member);
		setDeleteModalVisible(true);
	};

	const confirmDelete = () => {
		if (!memberToDelete || !storeInfo?.id) return;

		deleteTeamMember({
			store_id: storeInfo.id,
			user_id: memberToDelete.user_id,
		});

		setDeleteModalVisible(false);
		setMemberToDelete(null);
	};

	return (
		<>
			<Wrapper>
				<View className="flex-row justify-between items-center">
					<TopHeader title="Team" otherStyle={{ paddingHorizontal: 0 }} />
					<View className="flex-row gap-x-6">
						<Pressable onPress={() => router.push("/TeamActivity")}>
							<Activity />
						</Pressable>
						<Pressable onPress={() => setVisible(true)}>
							<Info />
						</Pressable>
					</View>
				</View>

				<ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }} showsVerticalScrollIndicator={false}>
					<View style={styles.infoBox}>
						<Typography style={styles.infoText}>
							Team members can take calls and attend to buyer requests when you&apos;re unavailable. Set permissions to control what each person can
							do.
						</Typography>
					</View>
					<View className="flex-row justify-between items-center mt-9">
						<Pressable className="flex-row items-center gap-x-2 " onPress={() => router.push("/AddMemberToStore")}>
							<LinearGradient
								colors={["#1288FC", "#0B5297"]}
								locations={[0.15, 0.8596]}
								style={[
									styles.gradientBackground,
									{
										height: 40,
										width: 40,
										borderRadius: 20,
									},
								]}>
								<View className="border-[1.5px] rounded-full border-white">
									<AddCircle width={24} height={24} />
								</View>
							</LinearGradient>
							<Typography size={18} weight="500">
								Add member
							</Typography>
						</Pressable>
						<Pressable onPress={() => router.push("/(account)/SearchTeamMembers")}>
							<Image source={Icons.search} style={{ tintColor: "grey", width: 24, height: 24 }} />
						</Pressable>
					</View>

					{!storeInfo?.id ? (
						<View className="mt-20">
							<Typography align="center" color={Colors.error}>
								No store selected. Please select a store first.
							</Typography>
						</View>
					) : isLoading ? (
						<View className="mt-20">
							<Typography align="center">Loading team members...</Typography>
						</View>
					) : isError ? (
						<View className="mt-20">
							<Typography align="center" color={Colors.error}>
								Failed to load team members. Please try again.
							</Typography>
						</View>
					) : members.length > 0 ? (
						<View className="mt-6 gap-y-4">
							{members.map((member: TeamMember) => (
								<TeamMemberCard
									key={member.id}
									member={member}
									onPress={() => handleMemberPress(member)}
									onEdit={() => handleEditMember(member)}
									onDelete={() => handleDeleteClick(member)}
									isDeleting={isDeletingMember}
									avatarSize={40}
								/>
							))}
						</View>
					) : (
						<View className="justify-center items-center mt-32">
							<AddTeam />
							<Typography size={16} align="center">
								You&apos;ve not added any team member
							</Typography>
						</View>
					)}

					<AboutTeam visible={visisble} onClose={() => setVisible(false)} />
				</ScrollView>
			</Wrapper>

			{/* Delete Confirmation Modal */}
			<BlockUserModal
				visible={deleteModalVisible}
				title="Delete member"
				showClosBtn={true}
				loading={isDeletingMember}
				svg={<TrashFullIcon />}
				subTitle1="Are you sure you want to delete this member from your store?"
				variant="danger"
				onCancel={() => setDeleteModalVisible(false)}
				leftBtnText="Cancel"
				rightBtnText="Delete"
				onBlock={confirmDelete}
				onClose={() => {
					setDeleteModalVisible(false);
					setMemberToDelete(null);
				}}
			/>
		</>
	);
};

export default ManageStoreTeam;

const styles = StyleSheet.create({
	infoBox: {
		backgroundColor: "rgba(255, 140, 0, 0.05)",
		borderColor: "#B45007",
		borderWidth: 1,
		borderRadius: 12,
		padding: 16,
		marginTop: 16,
	},
	infoText: {
		color: "#DADADA",
		fontSize: 16,
		lineHeight: 22,
	},
	gradientBackground: {
		justifyContent: "center",
		alignItems: "center",
	},
});

import BackButton from "@/components/buttons/BackButton";
import Typography from "@/components/formatting/Typography";
import { SearchIcon } from "@/components/icons/SearchIcon";
import MainSearchBar from "@/components/ui/MainSearchBar";
import TeamMemberCard from "@/components/ui/TeamMemberCard";
import Wrapper from "@/components/ui/Wrapper";
import BlockUserModal from "@/components/modals/BlockUserModal";
import TrashFullIcon from "@/components/icons/TrashFullIcon";
import { Colors } from "@/constants/Colors";
import { router } from "expo-router";
import { RootState } from "@/redux/store";
import React, { useMemo, useRef, useState } from "react";
import { ScrollView, TextInput, TouchableOpacity, View } from "react-native";
import { useSelector } from "react-redux";
import { useDeleteTeamMember, useGetTeamMembers } from "@/hooks/store/useStoreTeam";
import { TeamMember } from "@/helpers/types/store/store.types";
import { Ionicons } from "@expo/vector-icons";

const SearchTeamMembers = () => {
	const goBack = () => router.back();
	const searchRef = useRef<TextInput>(null);
	const [searchTerm, setSearchTerm] = useState("");
	const [deleteModalVisible, setDeleteModalVisible] = useState(false);
	const [memberToDelete, setMemberToDelete] = useState<TeamMember | null>(null);

	const { storeInfo } = useSelector((state: RootState) => state.user);
	const storeId = storeInfo?.id;
	const { data: membersData, isLoading } = useGetTeamMembers(storeId);
	const { deleteTeamMember, isDeletingMember } = useDeleteTeamMember();

	// Helper function for filtering
	const getMemberName = (member: TeamMember) => {
		if (member.user_name) return member.user_name;
		if (member.user) return `${member.user.first_name} ${member.user.last_name}`;
		return member.user_email || member.user_phone || member.email || member.phone_number || "Unknown";
	};

	// Filter members based on search term
	const filteredMembers = useMemo(() => {
		const members = membersData?.data || [];
		if (!searchTerm.trim()) return members;

		const searchLower = searchTerm.toLowerCase();
		return members.filter((member: TeamMember) => {
			const name = getMemberName(member).toLowerCase();
			const email = (member.user_email || member.email || "").toLowerCase();
			const phone = (member.user_phone || member.phone_number || "").toLowerCase();
			const location = (member.location || "").toLowerCase();

			return name.includes(searchLower) || email.includes(searchLower) || phone.includes(searchLower) || location.includes(searchLower);
		});
	}, [searchTerm, membersData?.data]);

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

	const isSearching = searchTerm.trim().length > 0;

	return (
		<>
			<Wrapper paddingH={0}>
				<View className="h-full w-full py-[10px] flex-1 bg-primary">
					<View className="px-4 flex-row items-center gap-x-3">
						<BackButton handlePress={goBack} />
						<View style={{ flex: 1 }}>
							<MainSearchBar
								value={searchTerm}
								onSearch={setSearchTerm}
								ref={searchRef}
								autoFocus={true}
								searchable={true}
								placeholder="Search team members"
								prefixElement={
									isSearching && (
										<TouchableOpacity onPress={() => setSearchTerm("")} style={{ marginRight: 8 }}>
											<Ionicons name="close-circle-sharp" size={24} color="#D92D20" />
										</TouchableOpacity>
									)
								}
								sufixElement={<SearchIcon width={24} height={24} color={Colors.gray.medium} />}
							/>
						</View>
					</View>

					{isLoading ? (
						<View className="mt-20">
							<Typography align="center">Loading team members...</Typography>
						</View>
					) : filteredMembers.length > 0 ? (
						<ScrollView
							contentContainerStyle={{ flexGrow: 1, paddingBottom: 20, paddingTop: 16 }}
							showsVerticalScrollIndicator={false}
							className="px-4">
							<View className="gap-y-4">
								{filteredMembers.map((member: TeamMember) => (
									<TeamMemberCard
										key={member.id}
										member={member}
										onPress={() => handleMemberPress(member)}
										onEdit={() => handleEditMember(member)}
										onDelete={() => handleDeleteClick(member)}
										isDeleting={isDeletingMember}
									/>
								))}
							</View>
						</ScrollView>
					) : isSearching ? (
						<View className="justify-center items-center mt-32">
							<Typography size={16} align="center" color={Colors.gray.medium}>
								No matching contact found
							</Typography>
							<Typography size={14} align="center" color={Colors.gray.dark} style={{ marginTop: 8 }}>
								Try searching with a different term
							</Typography>
						</View>
					) : (
						<View className="justify-center items-center mt-32">
							<Typography size={16} align="center" color={Colors.gray.medium}>
								Start typing to search team members
							</Typography>
						</View>
					)}
				</View>
			</Wrapper>

			{/* Delete Confirmation Modal */}
			<BlockUserModal
				visible={deleteModalVisible}
				title="Delete member"
				showClosBtn={true}
				loading={isDeletingMember}
				svg={<TrashFullIcon />}
				subTitle1="Deleting this member will remove them from your store permanently."
				subTitle2="Are you sure you want to delete this member from your store?"
				variant="danger"
				onCancel={confirmDelete}
				leftBtnText="Delete"
				rightBtnText="Cancel"
				onBlock={() => {
					setDeleteModalVisible(false);
					setMemberToDelete(null);
				}}
				onClose={() => {
					setDeleteModalVisible(false);
					setMemberToDelete(null);
				}}
			/>
		</>
	);
};

export default SearchTeamMembers;

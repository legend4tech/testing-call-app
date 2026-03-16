import Typography from "@/components/formatting/Typography";
import AppButton from "@/components/buttons/AppButton";
import CustomCheckbox from "@/components/ui/CustomCheckbox";
import { BottomSheetModal } from "@/components/ui/CustomBottomSheet";
import { Colors } from "@/constants/Colors";
import React, { useState, useEffect } from "react";
import { Image, TouchableOpacity, View } from "react-native";
import { TeamMember } from "@/helpers/types/store/store.types";

const EMPTY_SELECTION: string[] = [];

interface RoutingSelectionModalProps {
	visible: boolean;
	onClose: () => void;
	title: string;
	description: string;
	initialSelection?: string[];
	onSave: (selection: { owner: boolean; team_member_ids: string[] }) => void;
	teamMembers?: TeamMember[];
}

const RoutingSelectionModal = ({
	visible,
	onClose,
	title,
	description,
	initialSelection = EMPTY_SELECTION,
	onSave,
	teamMembers = [],
}: RoutingSelectionModalProps) => {
	const [ownerSelected, setOwnerSelected] = useState(false);
	const [selectedTeamMemberIds, setSelectedTeamMemberIds] = useState<string[]>([]);
	const [showTeamMembers, setShowTeamMembers] = useState(false);

	useEffect(() => {
		if (visible) {
			// Parse initial selection: "owner" means owner, team member IDs are stored directly
			const owner = initialSelection.includes("owner");
			const teamIds = initialSelection.filter((id) => id !== "owner" && id !== "AI" && id !== "All" && id !== "Team" && id !== "Myself");
			setOwnerSelected(owner);
			setSelectedTeamMemberIds(teamIds);
			// Show team members if any are selected or if there are team members
			setShowTeamMembers(teamIds.length > 0 || teamMembers.length > 0);
		}
	}, [visible, initialSelection, teamMembers.length]);

	// Check if "All" is selected (both owner and all team members, or just owner if no team members)
	const allSelected = teamMembers.length > 0 ? ownerSelected && teamMembers.every((m) => selectedTeamMemberIds.includes(m.id)) : ownerSelected; // If no team members, "All" just means owner

	const toggleAll = () => {
		const allTeamIds = teamMembers.map((m) => m.id);
		if (allSelected) {
			// Deselect all
			setOwnerSelected(false);
			setSelectedTeamMemberIds([]);
		} else {
			// Select all (owner + all team members, or just owner if no team members)
			setOwnerSelected(true);
			if (teamMembers.length > 0) {
				setSelectedTeamMemberIds(allTeamIds);
			}
		}
	};

	const toggleOwner = () => {
		setOwnerSelected(!ownerSelected);
	};

	const toggleTeamMember = (memberId: string) => {
		if (selectedTeamMemberIds.includes(memberId)) {
			setSelectedTeamMemberIds(selectedTeamMemberIds.filter((id) => id !== memberId));
		} else {
			setSelectedTeamMemberIds([...selectedTeamMemberIds, memberId]);
		}
	};

	const toggleTeamAll = () => {
		const allTeamIds = teamMembers.map((m) => m.id);
		const allTeamSelected = allTeamIds.every((id) => selectedTeamMemberIds.includes(id));
		if (allTeamSelected) {
			setSelectedTeamMemberIds([]);
		} else {
			setSelectedTeamMemberIds(allTeamIds);
		}
	};

	const toggleShowTeam = () => {
		setShowTeamMembers(!showTeamMembers);
	};

	const allTeamMembersSelected = teamMembers.length > 0 && teamMembers.every((m) => selectedTeamMemberIds.includes(m.id));

	const handleSave = () => {
		onSave({
			owner: ownerSelected,
			team_member_ids: selectedTeamMemberIds,
		});
		// onClose();
	};

	const getMemberName = (member: TeamMember) => {
		if (member.user_name) return member.user_name;
		if (member.user) return `${member.user.first_name} ${member.user.last_name}`;
		return member.user_email || member.user_phone || member.email || member.phone_number || "Unknown";
	};

	const getMemberImage = (member: TeamMember) => {
		if (member.user_image) return { uri: member.user_image };
		if (member.user?.profile_image_url) return { uri: member.user.profile_image_url };
		return require("../../assets/images/avatars/image.png");
	};

	return (
		<BottomSheetModal
			visible={visible}
			onClose={onClose}
			snapPoints={["85%"]}
			scrollable
			showCloseButton
			header={
				<Typography weight="700" size={24} color={Colors.white.light}>
					{title}
				</Typography>
			}
			footer={
				<View className="flex-row justify-between gap-x-4 mb-6">
					<AppButton title="Discard" handlePress={onClose} variant="secondary" style={{ flex: 1 }} />
					<AppButton title="Save" handlePress={handleSave} style={{ flex: 1 }} />
				</View>
			}>
			<View className="">
				<Typography size={16} color={Colors.white.dark} style={{ marginTop: 8, marginBottom: 24 }}>
					{description}
				</Typography>

				<View className="gap-y-6">
					{/* KudiCall AI - Commented out for now */}
					{/* <OptionRow label="KudiCall AI" isSelected={false} onToggle={() => {}} /> */}

					<OptionRow label="All" isSelected={allSelected} onToggle={toggleAll} />

					<OptionRow label="Myself" isSelected={ownerSelected} onToggle={toggleOwner} />

					{teamMembers.length > 0 && (
						<>
							<OptionRow label="Team" isSelected={showTeamMembers} onToggle={toggleShowTeam} />

							{showTeamMembers && (
								<View className="ml-2 gap-y-6 mt-2">
									<OptionRow
										label="All team members"
										isSelected={allTeamMembersSelected}
										onToggle={toggleTeamAll}
										avatar={require("../../assets/images/Group.png")}
									/>
									{teamMembers.map((member) => (
										<OptionRow
											key={member.id}
											label={getMemberName(member)}
											isSelected={selectedTeamMemberIds.includes(member.id)}
											onToggle={() => toggleTeamMember(member.id)}
											avatar={getMemberImage(member)}
										/>
									))}
								</View>
							)}
						</>
					)}
					{teamMembers.length === 0 && (
						<Typography size={14} color={Colors.white.dark} style={{ marginTop: 8 }}>
							No team members available
						</Typography>
					)}
				</View>
			</View>
		</BottomSheetModal>
	);
};

const OptionRow = ({ label, isSelected, onToggle, avatar }: { label: string; isSelected: boolean; onToggle: () => void; avatar?: any }) => (
	<TouchableOpacity onPress={onToggle} className="flex-row items-center justify-between">
		<View className="flex-row items-center gap-x-3">
			{avatar && <Image source={avatar} style={{ width: 40, height: 40, borderRadius: 20 }} resizeMode="cover" />}
			<Typography size={18} color={Colors.white.dark} weight="400">
				{label}
			</Typography>
		</View>
		<CustomCheckbox value={isSelected} onValueChange={onToggle} />
	</TouchableOpacity>
);

export default RoutingSelectionModal;

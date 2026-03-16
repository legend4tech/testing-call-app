import React from "react";
import { Image, TouchableOpacity, StyleSheet, View } from "react-native";
import Typography from "@/components/formatting/Typography";
import { Colors } from "@/constants/Colors";
import Icons from "@/constants/Icons";
import { TeamMember } from "@/helpers/types/store/store.types";
import images from "@/constants/images";

interface TeamMemberCardProps {
	member: TeamMember;
	onPress?: () => void;
	onEdit?: () => void;
	onDelete?: () => void;
	showActions?: boolean;
	isDeleting?: boolean;
	avatarSize?: number;
}

const TeamMemberCard: React.FC<TeamMemberCardProps> = ({
	member,
	onPress,
	onEdit,
	onDelete,
	showActions = true,
	isDeleting = false,
	avatarSize = 48,
}) => {
	const getMemberName = (member: TeamMember) => {
		if (member.user_name) return member.user_name;
		if (member.user) return `${member.user.first_name} ${member.user.last_name}`;
		return member.user_email || member.user_phone || member.email || member.phone_number || "Unknown";
	};

	const getMemberAvatar = (member: TeamMember) => {
		if (member.user_image) return { uri: member.user_image };
		return images.avatarProfile;
	};

	const getPermissionsSummary = (permissions: any) => {
		if (!permissions) return "";
		if (permissions.admin) return "Admin";

		const activeLabels = [];
		if (permissions.store_profile) activeLabels.push("Store profile");
		if (permissions.products) activeLabels.push("Products");
		if (permissions.orders) activeLabels.push("Orders");
		if (permissions.calls) activeLabels.push("Calls");
		if (permissions.requests) activeLabels.push("Requests");
		if (permissions.team) activeLabels.push("Team");
		if (permissions.chat) activeLabels.push("Chat");

		if (activeLabels.length === 0) return "No permissions";
		if (activeLabels.length === 1) return activeLabels[0];
		return `${activeLabels[0]} + ${activeLabels.length - 1}`;
	};

	return (
		<View className="flex-row items-center justify-between pb-2">
			<TouchableOpacity activeOpacity={0.6} onPress={onPress} className="flex-row items-center gap-x-3 flex-1">
				<View>
					<Image source={getMemberAvatar(member)} style={{ width: avatarSize, height: avatarSize, borderRadius: avatarSize / 2 }}  />
					{member.user?.status === "online" && <View style={styles.onlineDot} />}
				</View>
				<View className="flex-1">
					<View className="flex-row items-center gap-x-2">
						<Typography size={16} weight="600">
							{getMemberName(member)}
						</Typography>
						{member.is_owner && (
							<View className="bg-blue-500/20 px-2 py-0.5 rounded">
								<Typography size={11} weight="600" color="#60A5FA">
									Owner
								</Typography>
							</View>
						)}
					</View>
					<Typography size={13} color={Colors.white.dark}>
						{getPermissionsSummary(member.permissions)}
					</Typography>
					{member.location && (
						<Typography size={12} color={Colors.white.dark} style={{ marginTop: 2 }}>
							📍 {member.location}
						</Typography>
					)}
				</View>
			</TouchableOpacity>
			{showActions && !member.is_owner && (
				<View className="flex-row items-center gap-x-4">
					<TouchableOpacity activeOpacity={0.6} onPress={onEdit} disabled={isDeleting} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
						<Image source={Icons.editIcon} style={{ width: 20, height: 20, tintColor: Colors.white.main }} />
					</TouchableOpacity>
					<TouchableOpacity activeOpacity={0.6} onPress={onDelete} disabled={isDeleting} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
						<Image source={Icons.trash} style={{ width: 20, height: 20, tintColor: "#EF4444" }} />
					</TouchableOpacity>
				</View>
			)}
		</View>
	);
};

export default TeamMemberCard;

const styles = StyleSheet.create({
	onlineDot: {
		position: "absolute",
		bottom: 2,
		right: 2,
		width: 12,
		height: 12,
		borderRadius: 6,
		backgroundColor: "#10B981",
		borderWidth: 2,
		borderColor: "black",
	},
});

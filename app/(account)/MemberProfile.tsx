import BackButton from "@/components/buttons/BackButton";
import Typography from "@/components/formatting/Typography";
import { ChatSvg } from "@/components/icons/Chat";
import { EditIcon } from "@/components/icons/EditIcon";
import { BottomSheetModal } from "@/components/ui/CustomBottomSheet";
import TopHeader from "@/components/ui/TopHeader";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import Icons from "@/constants/Icons";
import images from "@/constants/images";
import { TeamMember } from "@/helpers/types/store/store.types";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useMemo, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";

interface ActivityItem {
	id: string;
	action: string;
	details: string;
	date: string;
	time: string;
}

// Dummy activity data
const dummyActivities: ActivityItem[] = [
	{ id: "1", action: "Updated order status", details: "#1725172", date: "March 24, 2024", time: "13:56" },
	{ id: "2", action: "Updated order status", details: "#1789672", date: "March 24, 2024", time: "13:56" },
	{ id: "3", action: "Added a new product", details: "Egusi", date: "March 24, 2024", time: "13:56" },
	{ id: "4", action: "Updated order status", details: "#1725172", date: "March 24, 2024", time: "13:56" },
	{ id: "5", action: "Added team member", details: "Bello Michael", date: "March 24, 2024", time: "13:56" },
];

const MemberProfile = () => {
	const { member: memberParam } = useLocalSearchParams<{ member?: string }>();
	const [durationFilter, setDurationFilter] = useState("Today");
	const [filterModalVisible, setFilterModalVisible] = useState(false);

	// Parse member data
	const member: TeamMember | null = useMemo(() => {
		if (!memberParam) return null;
		try {
			return JSON.parse(memberParam);
		} catch {
			return null;
		}
	}, [memberParam]);

	const goBack = () => router.back();

	const getMemberName = (member: TeamMember) => {
		if (member.user_name) return member.user_name;
		return member.user_email || member.user_phone || "Unknown";
	};

	const getMemberAvatar = (member: TeamMember) => {
		if (member.user_image) return { uri: member.user_image };
		return images.avatarProfile;
	};

	const getPhoneNumber = (member: TeamMember) => {
		return member.user_phone || member.phone_number || "No phone number";
	};

	const formatJoinDate = (dateString: string) => {
		if (!dateString) return "Unknown";
		try {
			const date = new Date(dateString);
			const options: Intl.DateTimeFormatOptions = { year: "numeric", month: "long", day: "numeric" };
			return date.toLocaleDateString("en-US", options);
		} catch {
			return dateString;
		}
	};

	const durations = ["Today", "This week", "This month"];

	const performanceMetrics = [
		{ value: 40, title: "Calls received", img: images.callsReceived },
		{ value: 120, title: "Orders attended", img: images.ordersAttended },
		{ value: 18, title: "Product uploads", img: images.productUploads },
		{ value: 10, title: "Members added", img: images.addMember },
	];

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
		<>
			<Wrapper paddingH={0}>
				<TopHeader
					otherStyle={{ paddingHorizontal: 16 }}
					title="Member profile"
					actionBtn={
						<View className="flex-row gap-x-4">
							<Pressable onPress={() => {}} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
								<ChatSvg strokeColor={Colors.white.main} />
							</Pressable>
							<Pressable
								onPress={() => {
									router.push({
										pathname: "/(account)/EditMemberPermissions",
										params: { member: JSON.stringify(member) },
									});
								}}
								hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
								<EditIcon color={Colors.white.medium} />
							</Pressable>
						</View>
					}
				/>

				<ScrollView contentContainerStyle={{ paddingBottom: 30 }} showsVerticalScrollIndicator={false}>
					{/* Profile Section */}
					<View className="items-center mt-4 gap-y-1 px-4">
						<View>
							<Image source={getMemberAvatar(member)} style={{ width: 80, height: 80, borderRadius: 40 }} />
							{member.user?.status === "online" && <View style={styles.onlineDot} />}
						</View>
						<Typography size={20} weight="700" style={{ marginTop: 10 }}>
							{getMemberName(member)}
						</Typography>
						<Typography size={16} weight="500">
							{getPhoneNumber(member)}
						</Typography>

						{/* Navigation Tabs */}
						<View className="flex-row items-center gap-x-2">
							<Typography size={14} color={Colors.white.dark} weight="500">
								Order
							</Typography>
							<Typography size={14} color={Colors.white.dark} weight="500">
								|
							</Typography>
							<Typography size={14} color={Colors.white.dark} weight="500">
								Store profile
							</Typography>
							<Typography size={14} color={Colors.white.dark} weight="500">
								|
							</Typography>
							<Typography size={14} color={Colors.white.dark} weight="500">
								Products
							</Typography>
							<Typography size={14} color={Colors.white.dark} weight="500">
								|
							</Typography>
							<Typography size={14} color={Colors.white.dark} weight="500">
								Requests
							</Typography>
							<Typography size={14} color={Colors.white.dark} weight="500">
								|
							</Typography>
							<Typography size={14} color={Colors.white.dark} weight="500">
								Team
							</Typography>
						</View>

						<Typography size={14} color={Colors.white.dark}>
							Joined, {formatJoinDate(member.joined_at || "")}
						</Typography>
					</View>

					{/* Performance Section */}
					<View className="mt-6">
						<View className="flex-row justify-between items-center mb-4 px-4">
							<Typography size={20} weight="700" color={Colors.white.dark}>
								Performance
							</Typography>
							<Pressable onPress={() => setFilterModalVisible(true)} className="flex-row items-center gap-x-2">
								<Typography size={14} color={Colors.white.light2}>
									{durationFilter}
								</Typography>
								<Ionicons name="chevron-down" size={16} color={Colors.white.light2} />
							</Pressable>
						</View>

						<ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 0 }}>
							{performanceMetrics.map((metric, index) => (
								<View
									key={metric.title}
									style={[styles.performanceCard, index === 0 && { marginLeft: 16 }, index === performanceMetrics.length - 1 && { marginRight: 16 }]}>
									<Image source={metric.img} style={{ width: 48, height: 48 }} />
									<Typography size={24} weight="700" style={{ marginTop: 12 }}>
										{metric.value}
									</Typography>
									<Typography size={14} weight="500" color={Colors.white.dark}>
										{metric.title}
									</Typography>
								</View>
							))}
						</ScrollView>

						{/* Activity History */}
						<View className="mt-6 px-4">
							<Typography size={18} weight="600" style={{ marginBottom: 16 }}>
								Activity history
							</Typography>

							<View className="gap-y-4">
								{dummyActivities.map((activity) => (
									<View key={activity.id} className="pb-4 border-b border-white/5">
										<Typography size={16} weight="500">
											{activity.action}{" "}
											{activity.details && (
												<Typography size={16} weight="400" color={Colors.white.dark}>
													{activity.details}
												</Typography>
											)}
										</Typography>
										<Typography size={14} color={Colors.gray.medium} style={{ marginTop: 4 }}>
											{activity.date} • {activity.time}
										</Typography>
									</View>
								))}
							</View>
						</View>
					</View>
				</ScrollView>
			</Wrapper>

			{/* Duration Filter Modal */}
			<BottomSheetModal
				visible={filterModalVisible}
				onClose={() => setFilterModalVisible(false)}
				snapPoints={["50%"]}
				backdropOpacity={0.5}
				showCloseButton={true}
				header={
					<Typography size={18} weight="600">
						Filter by duration
					</Typography>
				}>
				<View className="gap-y-1 mt-12">
					{durations.map((duration) => (
						<TouchableOpacity
							key={duration}
							onPress={() => {
								setDurationFilter(duration);
								setFilterModalVisible(false);
							}}
							className="py-3">
							<Typography size={16} weight={durationFilter === duration ? "700" : "400"}>
								{duration}
							</Typography>
						</TouchableOpacity>
					))}
				</View>
			</BottomSheetModal>
		</>
	);
};

export default MemberProfile;

const styles = StyleSheet.create({
	onlineDot: {
		position: "absolute",
		bottom: 2,
		right: 2,
		width: 16,
		height: 16,
		borderRadius: 8,
		backgroundColor: "#10B981",
		borderWidth: 2,
		borderColor: "black",
	},
	performanceCard: {
		backgroundColor: Colors.background.modal,
		borderRadius: 12,
		padding: 16,
		alignItems: "center",
		width: 147,
		height: 147,
		marginRight: 10,
	},
});

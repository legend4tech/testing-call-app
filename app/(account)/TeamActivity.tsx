import ActivityIllustration from "@/assets/svgs/actiovityillustration.svg";
import FilterIcon from "@/assets/svgs/filter.svg";
import Typography from "@/components/formatting/Typography";
import MainSearchBar from "@/components/ui/MainSearchBar";
import TopHeader from "@/components/ui/TopHeader";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import Icons from "@/constants/Icons";
import { router } from "expo-router";
import React, { useState } from "react";
import { Image, Pressable, ScrollView, View } from "react-native";

interface ActivityItem {
	id: string;
	title: string;
	subtitle: string;
	user: string;
	time: string;
	avatar: any;
	type: string;
}

interface GroupedActivity {
	date: string;
	data: ActivityItem[];
}

const dummyActivities: GroupedActivity[] = [
	// {
	// 	date: "Today",
	// 	data: [
	// 		{
	// 			id: "1",
	// 			title: "Updated order status",
	// 			subtitle: "#1725172",
	// 			user: "Oma's Kitchen",
	// 			time: "13:56",
	// 			avatar: Icons.profile,
	// 			type: "Orders",
	// 		},
	// 		{
	// 			id: "2",
	// 			title: "Updated order status",
	// 			subtitle: "#1789672",
	// 			user: "Miracle Ajo",
	// 			time: "09:40",
	// 			avatar: Icons.profile,
	// 			type: "Orders",
	// 		},
	// 		{
	// 			id: "3",
	// 			title: "Added a new product",
	// 			subtitle: "Egusi",
	// 			user: "Caleb Nmesoma",
	// 			time: "09:10",
	// 			avatar: Icons.profile,
	// 			type: "Products",
	// 		},
	// 		{
	// 			id: "4",
	// 			title: "Updated order status",
	// 			subtitle: "#1725172",
	// 			user: "Oma's Kitchen",
	// 			time: "06:30",
	// 			avatar: Icons.profile,
	// 			type: "Orders",
	// 		},
	// 		{
	// 			id: "5",
	// 			title: "Added team member",
	// 			subtitle: "Bello Michael",
	// 			user: "Oma's Kitchen",
	// 			time: "05:23",
	// 			avatar: Icons.profile,
	// 			type: "Team",
	// 		},
	// 	],
	// },
	// {
	// 	date: "June 11, 2025",
	// 	data: [
	// 		{
	// 			id: "6",
	// 			title: "Updated order status",
	// 			subtitle: "#1725172",
	// 			user: "Oma's Kitchen",
	// 			time: "13:56",
	// 			avatar: Icons.profile,
	// 			type: "Orders",
	// 		},
	// 		{
	// 			id: "7",
	// 			title: "Updated order status",
	// 			subtitle: "#1789672",
	// 			user: "Miracle Ajo",
	// 			time: "09:40",
	// 			avatar: Icons.profile,
	// 			type: "Orders",
	// 		},
	// 		{
	// 			id: "8",
	// 			title: "Added a new product",
	// 			subtitle: "Egusi",
	// 			user: "Caleb Nmesoma",
	// 			time: "09:10",
	// 			avatar: Icons.profile,
	// 			type: "Products",
	// 		},
	// 		{
	// 			id: "9",
	// 			title: "Updated order status",
	// 			subtitle: "#1725172",
	// 			user: "Oma's Kitchen",
	// 			time: "08:12",
	// 			avatar: Icons.profile,
	// 			type: "Orders",
	// 		},
	// 		{
	// 			id: "10",
	// 			title: "Added team member",
	// 			subtitle: "Bello Michael",
	// 			user: "Oma's Kitchen",
	// 			time: "06:40",
	// 			avatar: Icons.profile,
	// 			type: "Team",
	// 		},
	// 	],
	// },
];

const TeamActivity = () => {
	const [search, setSearch] = useState("");
	const [activities, setActivities] = useState<GroupedActivity[]>(dummyActivities);

	const handleSearch = (text: string) => {
		setSearch(text);
		if (!text) {
			setActivities(dummyActivities);
			return;
		}
		const filtered = dummyActivities
			.map((group) => ({
				...group,
				data: group.data.filter(
					(item) =>
						item.title.toLowerCase().includes(text.toLowerCase()) ||
						item.subtitle.toLowerCase().includes(text.toLowerCase()) ||
						item.user.toLowerCase().includes(text.toLowerCase())
				),
			}))
			.filter((group) => group.data.length > 0);
		setActivities(filtered);
	};

	return (
		<Wrapper>
			<TopHeader title="Activity" otherStyle={{ paddingHorizontal: 0 }} />

			<View className="flex-row items-center gap-x-3">
				<View className="flex-1">
					<MainSearchBar
						placeholder="Search teams"
						value={search}
						onSearch={handleSearch}
						searchable
						placeholderTextColor="#8F8F8F"
						sufixElement={<Image source={Icons.search} style={{ width: 24, height: 24, tintColor: "#8F8F8F" }} />}
					/>
				</View>
				<Pressable onPress={() => router.push("/ActivityFilter")}>
					<FilterIcon width={24} height={24} />
				</Pressable>
			</View>

			<ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }}>
				{activities.length > 0 ? (
					activities.map((group) => (
						<View key={group.date} className="mb-6">
							<Typography size={18} weight="600" style={{ marginBottom: 16 }}>
								{group.date}
							</Typography>
							<View className="gap-y-6">
								{group.data.map((item) => (
									<View key={item.id} className="flex-row items-start justify-between">
										<View className="flex-row items-center gap-x-2 flex-1">
											<Image source={item.avatar} style={{ width: 32, height: 32, borderRadius: 16 }} />
											<View className="flex-1">
												<View className="flex-row items-center flex-wrap">
													<Typography size={16} weight="700">
														{item.title}
													</Typography>
													<Typography size={16} color={Colors.white.dark} style={{ marginLeft: 4 }}>
														{item.subtitle}
													</Typography>
												</View>
												<Typography size={14} color={Colors.white.dark}>
													{item.user}
												</Typography>
											</View>
										</View>
										<Typography size={14} color={Colors.white.dark}>
											{item.time}
										</Typography>
									</View>
								))}
							</View>
						</View>
					))
				) : (
					<View className="flex-1 justify-center items-center w-2/3 mx-auto">
						{/* <ActivityIllustration width={200} height={200} /> */}
						<Typography size={16} align="center" style={{ marginTop: 20 }}>
							Activities performed by your team will appear here
						</Typography>
					</View>
				)}
			</ScrollView>
		</Wrapper>
	);
};

export default TeamActivity;

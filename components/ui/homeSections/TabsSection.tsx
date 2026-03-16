import React, { useCallback } from "react";
import { View, TouchableOpacity } from "react-native";
import { SwipeableTabs } from "@/components/ui/SwipeableTabs";
import { CallLogsList } from "@/components/ui/CallLogsList";
import Typography from "@/components/formatting/Typography";
import GradientText from "@/components/ui/GradientText";
import KeywordIcon from "@/components/icons/KeywordIcon";
import FavouriteState from "@/assets/svgs/favState.svg";
import TeamState from "@/assets/svgs/teamState.svg";
import { Colors } from "@/constants/Colors";

const TAB_CONFIG = [
	{ id: 1, label: "Call log", key: "calllog" },
	{ id: 2, label: "Favourites", key: "favourites" },
	{ id: 3, label: "Team", key: "team" },
];

interface TabsSectionProps {
	active: number;
	onTabChange: (tabId: number) => void;
	hasMoreCallLogs: boolean;
	onSeeMore: (activeTabId: number) => void;
	navigate: (params: any) => void;
}

const TabsSection = ({ active, onTabChange, hasMoreCallLogs, onSeeMore, navigate }: TabsSectionProps) => {
	const renderTabScene = useCallback(
		(tabId: number) => {
			switch (tabId) {
				case 1:
					return (
						<CallLogsList
							limit={5}
							emptyState={
								<View className="items-center justify-center py-20">
									<KeywordIcon width={64} height={64} />
									<View className="items-center mt-6 px-4">
										<Typography size={18} weight="500" style={{ color: Colors.gray.medium, marginBottom: 8 }}>
											Nobody called yet?
										</Typography>
										<TouchableOpacity onPress={() => navigate("/DefaultCall")}>
											<GradientText text="Call someone" colors={["#1288FC", "#0B5297"]} size={18} weight="500" />
										</TouchableOpacity>
									</View>
								</View>
							}
						/>
					);
				case 2:
					return (
						<View className="mt-4 items-center justify-center py-20">
							<FavouriteState width={64} height={64} />
							<View className="items-center mt-6 px-4">
								<Typography size={18} weight="500" style={{ color: Colors.gray.medium, marginBottom: 8 }}>
									No favourites yet
								</Typography>
								<TouchableOpacity
									onPress={() =>
										navigate({
											pathname: "/DefaultCall",
											params: { showContacts: "true" },
										})
									}>
									<GradientText text="Add favourites" colors={["#1288FC", "#0B5297"]} size={18} weight="500" />
								</TouchableOpacity>
							</View>
						</View>
					);
				case 3:
					return (
						<View className="mt-4 items-center justify-center py-20">
							<TeamState width={64} height={64} />
							<View className="items-center mt-6 px-4">
								<Typography size={18} weight="500" style={{ color: Colors.gray.medium, marginBottom: 8 }}>
									No team members yet
								</Typography>
								<TouchableOpacity onPress={() => console.log("Add team member")}>
									<GradientText text="Add team member" colors={["#1288FC", "#0B5297"]} size={18} weight="500" />
								</TouchableOpacity>
							</View>
						</View>
					);
				default:
					return null;
			}
		},
		[navigate]
	);

	const shouldShowSeeMore = active === 1 ? hasMoreCallLogs : false;

	return (
		<SwipeableTabs
			tabs={TAB_CONFIG}
			renderScene={renderTabScene}
			onSeeMore={onSeeMore}
			showSeeMore={shouldShowSeeMore}
			seeMoreText="See more"
			seeMoreStyle={14}
			activeColor={Colors.white.mediumLight}
			inactiveColor="#8F8F8F"
			indicatorColor="#ECECEC"
			onTabChange={onTabChange}
			activeTab={active}
			getTabHeight={(tabId: number) => {
				switch (tabId) {
					case 1:
						return 400;
					case 2:
						return 400;
					case 3:
						return 400;
					default:
						return 255;
				}
			}}
			defaultHeight={255}
		/>
	);
};

export default TabsSection;


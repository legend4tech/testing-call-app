import RoutingSelectionModal from "@/components/modals/RoutingSelectionModal";
import Typography from "@/components/formatting/Typography";
import TopHeader from "@/components/ui/TopHeader";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import { Ionicons } from "@expo/vector-icons";
import React, { useState, useMemo } from "react";
import { ScrollView, StyleSheet, TouchableOpacity, View, ActivityIndicator } from "react-native";
import Info from "../../assets/svgs/info-circle.svg";
import { BottomSheetModal } from "@/components/ui/CustomBottomSheet";
import Call from "../../assets/svgs/call-02.svg";
import Cart from "../../assets/svgs/shopping-cart-02.svg";
import UserGroup from "../../assets/svgs/user-group.svg";
// import TimeSchedule from "../../assets/svgs/time-schedule.svg";
// import ArrowTurnDown from "../../assets/svgs/arrow-turn-down.svg";
import CallRoutingImg from "../../assets/svgs/call-routing.svg";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { useGetTeamMembers } from "@/hooks/store/useStoreTeam";
import { useGetCallRouting, useUpdateCallRouting, RoutingRule } from "@/hooks/call/useCallRouting";

interface RoutingCategory {
	id: string;
	title: string;
	description: string;
	intentType: "browsing_inquiry" | "enquiry" | "ready_to_buy" | null; // null for commented out categories
}

// Map UI category IDs to API intent types
const CATEGORY_TO_INTENT: Record<string, "browsing_inquiry" | "enquiry" | "ready_to_buy"> = {
	browsing: "browsing_inquiry",
	enquiry: "enquiry",
	ready: "ready_to_buy",
};

const routingCategories: RoutingCategory[] = [
	{ id: "browsing", title: "Browsing calls", description: "Customer is just checking what's available", intentType: "browsing_inquiry" },
	{ id: "enquiry", title: "Enquiry", description: "Questions about products or services", intentType: "enquiry" },
	{ id: "ready", title: "Ready to Buy", description: "Ready to place an order", intentType: "ready_to_buy" },
	// Scheduled routing and Fallback routing - Commented out for now
	// { id: "scheduled", title: "Scheduled routing", description: "Transfer calls depending on available call time", intentType: null },
	// { id: "fallback", title: "Fallback routing", description: "Redirect unanswered calls", intentType: null },
];

const EMPTY_ARRAY: string[] = [];

const CallRouting = () => {
	const [activeCategory, setActiveCategory] = useState<RoutingCategory | null>(null);
	const [infoVisible, setInfoVisible] = useState(false);

	const { storeInfo } = useSelector((state: RootState) => state.user);
	const storeId = storeInfo?.id;

	// Fetch team members
	const { data: teamMembersData, isLoading: isLoadingTeamMembers } = useGetTeamMembers(storeId);
	const teamMembers = teamMembersData?.data || [];

	// Fetch routing settings
	const { data: routingSettings, isLoading: isLoadingRouting } = useGetCallRouting(storeId);
	const { updateCallRouting } = useUpdateCallRouting();

	// Convert routing settings to UI format
	const selections = useMemo(() => {
		if (!routingSettings?.routing_rules) return {};

		const result: Record<string, string[]> = {};

		// Map API intent types to UI category IDs
		Object.entries(routingSettings.routing_rules).forEach(([intentType, rule]) => {
			if (!rule) return;

			// Find the category ID for this intent type
			const categoryId = Object.keys(CATEGORY_TO_INTENT).find((key) => CATEGORY_TO_INTENT[key] === intentType);

			if (categoryId) {
				const selection: string[] = [];
				if (rule.owner) {
					selection.push("owner");
				}
				selection.push(...(rule.team_member_ids || []));
				result[categoryId] = selection;
			}
		});

		return result;
	}, [routingSettings]);

	const handleSaveSelection = (selection: { owner: boolean; team_member_ids: string[] }) => {
		if (!activeCategory || !activeCategory.intentType || !storeId) return;

		// Get current routing rules
		const currentRules = routingSettings?.routing_rules || {};

		// Create the routing rule
		const routingRule: RoutingRule = {
			owner: selection.owner,
			team_member_ids: selection.team_member_ids,
		};

		// Update the specific intent type
		const updatedRules = {
			...currentRules,
			[activeCategory.intentType]: routingRule,
		};

		// console.log(
		// 	"updatedRules",
		// 	JSON.stringify(
		// 		{
		// 			store_id: storeId,
		// 			routing_rules: updatedRules,
		// 		},
		// 		null,
		// 		2
		// 	)
		// );

		// Save to API
		updateCallRouting({
			store_id: storeId,
			routing_rules: updatedRules,
		});

		setActiveCategory(null);
	};

	const isLoading = isLoadingTeamMembers || isLoadingRouting;

	return (
		<Wrapper>
			<TopHeader
				title="Call routing"
				otherStyle={{ paddingHorizontal: 0 }}
				actionBtn={
					<TouchableOpacity onPress={() => setInfoVisible(true)}>
						<Info width={22} height={22} />
					</TouchableOpacity>
				}
			/>

			<Typography style={{ marginTop: 14 }} size={16} color={Colors.white.dark}>
				Assign team members or yourself to handle different types of calls
			</Typography>

			{isLoading ? (
				<View className="mt-8 items-center justify-center" style={{ minHeight: 200 }}>
					<ActivityIndicator size="large" color={Colors.primary.blue} />
				</View>
			) : (
				<ScrollView className="mt-8">
					{routingCategories
						.filter((category) => category.intentType !== null) // Only show active categories
						.map((category) => (
							<TouchableOpacity key={category.id} onPress={() => setActiveCategory(category)} style={styles.row} className="items-center">
								<View style={styles.rowText}>
									<Typography weight="700" size={18} color={Colors.white.light}>
										{category.title}
									</Typography>
									<Typography weight="400" size={16} color={Colors.white.dark} style={{ marginTop: 3 }}>
										{category.description}
									</Typography>
								</View>
								<Ionicons name="chevron-forward" size={28} color="grey" />
							</TouchableOpacity>
						))}
				</ScrollView>
			)}

			<RoutingSelectionModal
				visible={!!activeCategory}
				onClose={() => setActiveCategory(null)}
				title={activeCategory?.title || ""}
				description={activeCategory ? `Who would you like to answer when customers call with ${activeCategory.description.toLowerCase()}` : ""}
				initialSelection={activeCategory ? selections[activeCategory.id] || EMPTY_ARRAY : EMPTY_ARRAY}
				onSave={handleSaveSelection}
				teamMembers={teamMembers}
			/>

			<BottomSheetModal
				scrollable
				backdropOpacity={0.5}
				visible={infoVisible}
				onClose={() => setInfoVisible(false)}
				snapPoints={["90%"]}
				showCloseButton
				header={
					<Typography weight="700" size={20} color={Colors.white.dark}>
						About call routing
					</Typography>
				}>
				<View className="place-items-center justify-center items-center my-4">
					<CallRoutingImg />
				</View>
				<Typography style={{ marginTop: 25, marginBottom: 8 }} size={16} color={Colors.white.mediumLight} weight="600">
					Here, you can manage how incoming calls are distributed so the right team member or automation handles each call type effectively.
				</Typography>
				<Typography>Recommended: </Typography>
				<View className="flex-row gap-x-3 items-center my-2">
					<Call />
					<Typography style={{ flexWrap: "wrap" }} weight="500" size={15}>
						Inquiry Calls: Route general questions to AI or designated support staff for quick responses.{" "}
					</Typography>
				</View>
				<View className="flex-row gap-x-3 items-center my-2">
					<Cart />
					<Typography style={{ flexWrap: "wrap" }} weight="500" size={15}>
						Ready-to-Buy Calls: Direct high-intent callers to sales or conversion-focused team members.{" "}
					</Typography>
				</View>
				<View className="flex-row gap-x-3 items-center my-2">
					<UserGroup />
					<Typography weight="500" size={15}>
						Team-Based Routing: Assign calls to specific staff based on expertise, availability, or schedule.
					</Typography>
				</View>
				{/* Scheduled Routing - Commented out for now */}
				{/* <View className="flex-row gap-x-3 items-center my-2">
					<TimeSchedule />
					<Typography weight="500" size={15}>
						Scheduled Routing: Choose different routing rules depending on time of day or business hours.{" "}
					</Typography>
				</View> */}
				{/* Fallback Routing - Commented out for now */}
				{/* <View className="flex-row gap-x-3 items-center my-2">
					<ArrowTurnDown />
					<Typography weight="500" size={15}>
						Fallback Routing: Automatically redirect unanswered calls to backup staff or AI.{" "}
					</Typography>
				</View> */}

				<Typography weight="600" style={{ marginTop: 29, marginBottom: 27 }} size={16}>
					This section helps you customize your availability and manage incoming calls effectively.{" "}
				</Typography>
			</BottomSheetModal>
		</Wrapper>
	);
};

export default CallRouting;

const styles = StyleSheet.create({
	row: {
		marginBottom: 24,
		flexDirection: "row",
		justifyContent: "space-between",
		width: "100%",
	},
	rowText: {
		flex: 1,
		paddingRight: 10,
	},
});

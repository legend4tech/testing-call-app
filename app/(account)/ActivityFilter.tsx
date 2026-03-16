import AppButton from "@/components/buttons/AppButton";
import RadioBtn from "@/components/buttons/RadioBtn";
import Typography from "@/components/formatting/Typography";
import TopHeader from "@/components/ui/TopHeader";
import Wrapper from "@/components/ui/Wrapper";
import { router } from "expo-router";
import React, { useState } from "react";
import { StyleSheet, View } from "react-native";

const filters = ["All", "Profile", "Products", "Orders", "Requests", "Team"];

const ActivityFilter = () => {
	const [selectedFilter, setSelectedFilter] = useState("All");

	const handleApply = () => {
		// In a real app, this would pass the filter back to the Activity screen
		// For now, we'll just go back
		console.log("Applying filter:", selectedFilter);
		router.back();
	};

	return (
		<Wrapper>
			<TopHeader title="Filter" otherStyle={{ paddingHorizontal: 0 }} />

			<View className="mt-8 gap-y-6 flex-1">
				{filters.map((filter) => (
					<View key={filter} className="flex-row items-center justify-between">
						<Typography size={18} weight="500">
							{filter}
						</Typography>
						<RadioBtn active={selectedFilter === filter} handlePress={() => setSelectedFilter(filter)} />
					</View>
				))}
			</View>

			<View className="flex-row gap-x-4 mb-6">
				<View className="flex-1">
					<AppButton title="Discard" variant="secondary" handlePress={() => router.back()} />
				</View>
				<View className="flex-1">
					<AppButton title="Apply filter" handlePress={handleApply} />
				</View>
			</View>
		</Wrapper>
	);
};

export default ActivityFilter;

const styles = StyleSheet.create({});

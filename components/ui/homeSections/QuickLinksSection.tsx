import React from "react";
import { View } from "react-native";
import QuickLinks from "@/components/ui/QuickLinks";
import { quicklinks } from "@/data/dummyData";

const QuickLinksSection = () => {
	return (
		<View className="mb-20">
			<QuickLinks title="Quick links" links={quicklinks} marginTop={26} />
		</View>
	);
};

export default QuickLinksSection;


import React from "react";
import { View } from "react-native";
import CategoriesComponent from "@/components/ui/homeModules/CategoriesComponent";

interface CategoriesGridSectionProps {
	onClickShowMore: () => void;
}

const CategoriesGridSection = ({ onClickShowMore }: CategoriesGridSectionProps) => {
	return (
		<View className="mt-4">
			<CategoriesComponent onClickShowMore={onClickShowMore} marginTop={12} title="Categories" showSeeMore={true} />
		</View>
	);
};

export default CategoriesGridSection;


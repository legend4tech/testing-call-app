import React from "react";
import { View } from "react-native";
import MainSearchBar from "@/components/ui/MainSearchBar";
import { PlusIcon } from "@/components/icons/PlusIcon";

interface SearchSectionProps {
	onPress: () => void;
}

const SearchSection = ({ onPress }: SearchSectionProps) => {
	return (
		<View className="px-4 py-2">
			<MainSearchBar
				prefixElement={<PlusIcon width={30} height={30} color="#8F8F8F" />}
				otherStyle={{ marginBottom: 10 }}
				onPress={onPress}
			/>
		</View>
	);
};

export default SearchSection;


import React, { memo } from "react";
import { View } from "react-native";
import Subheadings from "@/components/shared/Subheadings";

interface SectionHeaderProps {
	title: string;
	seeMoreAction?: () => void;
}

const SectionHeader = memo(({ title, seeMoreAction }: SectionHeaderProps) => (
	<View className="px-4 mt-8 mb-2">
		<Subheadings title={title} seeMoreText={seeMoreAction ? "See more" : ""} onSeeMore={seeMoreAction} />
	</View>
));

SectionHeader.displayName = "SectionHeader";

export default SectionHeader;


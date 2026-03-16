import React, { memo, useRef } from "react";
import { View, ScrollView, TouchableOpacity } from "react-native";
import Typography from "@/components/formatting/Typography";
import CategoryTile from "@/components/ui/homeModules/CategoryTile";
import { Colors } from "@/constants/Colors";
import CategoriesSectionSkeleton from "@/components/ui/skeletonLoaders/CategoriesSectionSkeleton";

interface CategoriesSectionProps {
	data: any[];
	seeMoreAction?: () => void;
	onSelectItem: (category: any) => void;
	isLoading?: boolean;
}

const CategoriesSection = memo(({ data, seeMoreAction, onSelectItem, isLoading }: CategoriesSectionProps) => {
	const isProcessingRef = useRef(false);

	const handleSeeMore = () => {
		if (!seeMoreAction) return;
		if (isProcessingRef.current) return;

		isProcessingRef.current = true;
		seeMoreAction();

		setTimeout(() => {
			isProcessingRef.current = false;
		}, 500);
	};

	// Show skeleton while loading
	if (isLoading || !data || data.length === 0) {
		return <CategoriesSectionSkeleton count={5} />;
	}

	return (
		<View className="mb-4">
			<View className="flex px-4 flex-row mt-2 justify-between items-center mb-2">
				<Typography size={20} weight="600" color={Colors.white.mediumLight} style={{ fontFamily: "Nunito" }}>
					People are calling for
				</Typography>
				<TouchableOpacity activeOpacity={0.6} onPress={handleSeeMore}>
					<Typography size={14} weight="600" color={Colors.gray.medium2} style={{ fontFamily: "Nunito" }}>
						See more
					</Typography>
				</TouchableOpacity>
			</View>
			<ScrollView horizontal showsHorizontalScrollIndicator={false} removeClippedSubviews={true}>
				<View className="flex-row mt-4 items-center">
					<View className="w-4" />
					{data?.map((category: any, index: number) => {
						const isLast = index === data.length - 1;
						return (
							<CategoryTile
								key={`category-${index}-${category?.id || `no-id-${index}`}`}
								isLast={isLast}
								onPress={() => onSelectItem(category)}
								title={category?.name}
								image={category.image_url}
								available={category.total_stores}
							/>
						);
					})}
					<View className="w-4" />
				</View>
			</ScrollView>
		</View>
	);
}, (prevProps, nextProps) => {
	return (
		prevProps.data?.length === nextProps.data?.length &&
		prevProps.isLoading === nextProps.isLoading
	);
});

CategoriesSection.displayName = "CategoriesSection";

export default React.memo(CategoriesSection);


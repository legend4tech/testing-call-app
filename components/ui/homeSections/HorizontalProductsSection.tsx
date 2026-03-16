import React, { memo, useCallback } from "react";
import { View, Dimensions, TouchableOpacity } from "react-native";
import { FlashList } from "@shopify/flash-list";
import Typography from "@/components/formatting/Typography";
import GradientText from "@/components/ui/GradientText";
import { Colors } from "@/constants/Colors";
import FavouriteState from "@/assets/svgs/favState.svg";
import ProductItem from "./ProductItem";
import ProductsSectionSkeleton from "@/components/ui/skeletonLoaders/ProductsSectionSkeleton";
import { extractProductId } from "@/utils/productUtils";

interface HorizontalProductsSectionProps {
	title: string;
	data: any[];
	sectionId?: string;
	navigate?: (params: any) => void;
	onLikeProduct?: (id: string) => void;
	isLoading?: boolean;
}

const HorizontalProductsSection = memo(
	({ title, data, sectionId, navigate, onLikeProduct, isLoading }: HorizontalProductsSectionProps) => {
		const renderProduct = useCallback(
			({ item }: { item: any }) => <ProductItem item={item} onLikeProduct={onLikeProduct} navigate={navigate} />,
			[onLikeProduct, navigate]
		);

		
		const keyExtractor = useCallback(
			(item: any, index: number) => {
				const uniqueSectionId = sectionId || title || "section";
				// Use consistent ID extraction - don't use index to avoid FlashList confusion when items are removed
				const itemId = extractProductId(item);
				const normalizedId = itemId ? String(itemId) : `item-${index}`;
				// Use only sectionId and productId for stable keys that don't change when items are removed
				return `${uniqueSectionId}-${normalizedId}`;
			},
			[title, sectionId]
		);

		// Show skeleton while loading (but not for empty liked products)
		if (isLoading && title !== "Liked products") {
			return <ProductsSectionSkeleton count={5} />;
		}

		return (
			<View className="mb-3">
				<Typography style={{ paddingHorizontal: 16, marginBottom: 16, marginTop: 16 }} size={20} weight="700">
					{title}
				</Typography>
				<FlashList
					ListEmptyComponent={
						title === "Liked products" ? (
							<View
								style={{
									width: Dimensions.get("window").width,
									minHeight: 300,
									alignItems: "center",
									justifyContent: "center",
									paddingVertical: 40,
									paddingHorizontal: 16,
								}}>
								<FavouriteState width={64} height={64} />
								<View
									style={{
										alignItems: "center",
										marginTop: 24,
										paddingHorizontal: 16,
									}}>
									<Typography
										size={18}
										weight="500"
										style={{
											color: Colors.gray.medium,
											marginBottom: 8,
											textAlign: "center",
										}}>
										Products you like will appear here
									</Typography>
									{navigate && (
										<TouchableOpacity
											onPress={() =>
												navigate({
													pathname: "/DefaultCall",
													params: { showContacts: "true" },
												})
											}>
											<GradientText text="Browse products" colors={["#1288FC", "#0B5297"]} size={18} weight="500" />
										</TouchableOpacity>
									)}
								</View>
							</View>
						) : null
					}
					horizontal
					data={data}
					keyExtractor={keyExtractor}
					renderItem={renderProduct}
					showsHorizontalScrollIndicator={false}
					contentContainerStyle={
						data?.length === 0 && title === "Liked products"
							? {
									paddingHorizontal: 0,
									paddingVertical: 0,
								}
							: {
									paddingHorizontal: 16,
									paddingVertical: 0,
								}
					}
				/>
			</View>
		);
	},
	(prevProps, nextProps) => {
		// For "Liked products" section, always re-render to show updates immediately
		// This ensures optimistic updates are visible without page refresh
		if (prevProps.title === "Liked products" || nextProps.title === "Liked products") {
			// Compare all product IDs to detect any changes
			const prevData = prevProps?.data || [];
			const nextData = nextProps?.data || [];
			
			// If lengths differ, definitely re-render
			if (prevData.length !== nextData.length) {
				return false;
			}
			
			// Extract all product IDs and compare
			const prevIds = prevData.map((item: any) => extractProductId(item)).filter(Boolean).sort();
			const nextIds = nextData.map((item: any) => extractProductId(item)).filter(Boolean).sort();
			
			// If IDs don't match, re-render
			if (prevIds.length !== nextIds.length) {
				return false;
			}
			
			// Check if all IDs match
			const idsMatch = prevIds.every((id, index) => id === nextIds[index]);
			
			// Also check other props
			const otherPropsMatch = 
				prevProps.title === nextProps?.title &&
				prevProps?.sectionId === nextProps?.sectionId &&
				prevProps?.onLikeProduct === nextProps?.onLikeProduct &&
				prevProps?.isLoading === nextProps?.isLoading;
			
			// Re-render if IDs don't match or other props changed
			return idsMatch && otherPropsMatch;
		}
		
		// For other sections, use simpler comparison
		const prevDataLength = prevProps?.data?.length || 0;
		const nextDataLength = nextProps?.data?.length || 0;
		const prevFirstId = extractProductId(prevProps?.data?.[0]);
		const nextFirstId = extractProductId(nextProps?.data?.[0]);
		
		return (
			prevProps.title === nextProps?.title &&
			prevProps?.sectionId === nextProps?.sectionId &&
			prevDataLength === nextDataLength &&
			prevFirstId === nextFirstId &&
			prevProps?.onLikeProduct === nextProps?.onLikeProduct &&
			prevProps?.isLoading === nextProps?.isLoading
		);
	}
);

HorizontalProductsSection.displayName = "HorizontalProductsSection";

export default React.memo(HorizontalProductsSection);


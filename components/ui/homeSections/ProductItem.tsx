import React, { memo, useCallback } from "react";
import ProductCardWithoutCart from "@/components/ui/homeModules/ProductCardWithoutCart";
import useCheckLikeStatus from "@/hooks/products/useCheckLikeStatus";
import { extractProductId } from "@/utils/productUtils";

interface ProductItemProps {
	item: any;
	onLikeProduct?: (id: string) => void;
	navigate?: (params: any) => void;
}

/**
 * ProductItem component for displaying products in horizontal lists
 * Handles like/unlike functionality with proper state management
 */
const ProductItem = memo(
	({ item, onLikeProduct, navigate }: ProductItemProps) => {
		// Use utility function for consistent ID extraction
		const productId = extractProductId(item);
		const { data: likedStatus } = useCheckLikeStatus(productId);

		const handleLike = useCallback(() => {
			if (onLikeProduct && productId) {
				onLikeProduct(productId);
			}
		}, [onLikeProduct, productId]);

		const handlePress = useCallback(() => {
			if (navigate && productId) {
				const storeName =
					item?.store?.name ||
					item?.store_name ||
					item?.product?.store?.name ||
					item?.product?.store_name ||
					item?.store_name ||
					"";

				navigate({
					pathname: "/(call)/VendorProfileProductView",
					params: {
						id: productId,
						product: JSON.stringify(item),
						storeName: storeName,
					},
				});
			}
		}, [navigate, item, productId]);

		// Don't render if no valid product ID
		if (!productId) {
			return null;
		}

		return (
			<ProductCardWithoutCart
				data={item}
				backgroundColor="#141414"
				likedStatus={(likedStatus as any)?.data?.is_liked}
				onLikeProduct={handleLike}
				onPress={handlePress}
				otherStyles={{ width: 180, marginRight: 12, flex: 0 }}
			/>
		);
	},
	(prevProps, nextProps) => {
		// Use utility function for consistent ID comparison
		const prevProductId = extractProductId(prevProps.item);
		const nextProductId = extractProductId(nextProps.item);
		
		// Re-render if:
		// - Product ID changed
		// - Like handler changed
		// - Navigate handler changed
		// Note: We don't check likedStatus here because it's managed by useCheckLikeStatus hook
		// which will trigger re-renders when the query data changes
		return (
			prevProductId === nextProductId &&
			prevProps.onLikeProduct === nextProps.onLikeProduct &&
			prevProps.navigate === nextProps.navigate
		);
	}
);

ProductItem.displayName = "ProductItem";

export default ProductItem;


import { apiCall, handleError } from "@/helpers/utils/request";
import showToast from "@/helpers/utils/showToast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { normalizeProductId, extractProductId } from "@/utils/productUtils";

/**
 * Hook to like/unlike a product
 * Handles optimistic UI updates for smooth user experience without visible refreshes
 * 
 * @returns Object containing mutate function and loading state
 */
const useLikeProduct = () => {
  const queryClient = useQueryClient();

  const { mutate, isPending } = useMutation({
    mutationFn: async (productId: string | number) => {
      const normalizedId = normalizeProductId(productId);
      if (!normalizedId) {
        throw new Error("Invalid product ID");
      }
      return apiCall(`/products/${normalizedId}/like`, "POST");
    },

    // ⚡ Optimistic UI update for immediate feedback without visible refresh
    onMutate: async (productId: string | number) => {
      const normalizedId = normalizeProductId(productId);
      if (!normalizedId) return null;

      // Cancel any outgoing queries to prevent race conditions
      await queryClient.cancelQueries({ queryKey: ["productLikeStatus", normalizedId] });
      await queryClient.cancelQueries({ queryKey: ["likedProducts"] });

      // Get the current like status before changing it
      const previousLikeStatus = queryClient.getQueryData<{ data: { is_liked: boolean } }>([
        "productLikeStatus",
        normalizedId,
      ]);

      // Get current likedProducts query data for optimistic update
      const previousLikedProductsQueries = queryClient.getQueriesData({ queryKey: ["likedProducts"] });
      

      // Immediately update like status UI optimistically
      const currentStatus = previousLikeStatus?.data?.is_liked ?? false;
      queryClient.setQueryData<{ data: { is_liked: boolean } }>(
        ["productLikeStatus", normalizedId],
        {
          data: { is_liked: !currentStatus },
        }
      );

      // Optimistically update likedProducts list
      // If unliking, remove from list immediately. If liking, we'll add it after API confirms
      if (currentStatus) {
        // Unliking - optimistically remove product from likedProducts list
        previousLikedProductsQueries.forEach(([queryKey, queryData]: [any, any]) => {
          if (queryData?.pages) {
            // Handle infinite query structure
            const updatedPages = queryData.pages.map((page: any) => {
              const pageProducts = page?.data?.products || [];
              const updatedProducts: any[] = [];
              
              // Filter out the product with matching ID
              for (const product of pageProducts) {
                const prodId = extractProductId(product);
                
                // Skip products that match the target ID (the one being unliked)
                // Use strict string comparison after normalization
                if (prodId && normalizedId && prodId === normalizedId) {
                  // This is the product we want to remove - skip it
                  continue;
                }
                
                // Keep all other products (including those without valid IDs for safety)
                updatedProducts.push(product);
              }
              

              // Only update if products actually changed
              const actualRemoved = pageProducts.length - updatedProducts.length;
              if (actualRemoved > 0) {
                return {
                  ...page,
                  data: {
                    ...page.data,
                    products: updatedProducts,
                    total_count: Math.max(0, (page.data?.total_count || 0) - actualRemoved),
                  },
                };
              }
              
              // No changes, return original page
              return page;
            });

            // Check if any pages changed by comparing product counts
            const hasChanges = updatedPages.some((page: any, index: number) => {
              const originalPage = queryData.pages[index];
              const originalCount = originalPage?.data?.products?.length || 0;
              const updatedCount = page.data.products.length;
              return updatedCount !== originalCount;
            });

            if (hasChanges) {
              // Update the query data using function updater to ensure we work with latest data
              // This ensures the optimistic update is immediately visible and React Query properly notifies subscribers
              queryClient.setQueryData(queryKey, (oldData: any) => {
                if (!oldData || !oldData.pages) return oldData;
                
                // Return the updated pages
                return {
                  ...oldData,
                  pages: updatedPages,
                };
              });
            }
          }
        });
      }

      // Return previous values for rollback
      return { previousLikeStatus, previousLikedProductsQueries, normalizedId };
    },

    // ❌ If it fails, roll back optimistic updates
    onError: (error, productId, context) => {
      // Roll back like status
      if (context?.previousLikeStatus && context?.normalizedId) {
        queryClient.setQueryData(
          ["productLikeStatus", context.normalizedId],
          context.previousLikeStatus
        );
      }

      // Roll back likedProducts list
      if (context?.previousLikedProductsQueries) {
        context.previousLikedProductsQueries.forEach(([queryKey, queryData]: [any, any]) => {
          queryClient.setQueryData(queryKey, queryData);
        });
      }

      handleError(error);
    },

    // ✅ On success, show feedback
    onSuccess: (data) => {
      const message = data?.data?.message || data?.message || "Product liked successfully";
      showToast("success", message);
    },

    // ✅ When mutation settles, silently sync with server in background
    onSettled: (data, error, productId, context) => {
      // Only proceed if mutation was successful
      if (error) return;

      const normalizedId = normalizeProductId(productId);
      if (!normalizedId) return;

      // Invalidate queries to mark as stale
      queryClient.invalidateQueries({
        queryKey: ["productLikeStatus", normalizedId],
      });

      // Check if we were liking (not unliking) by checking if previous status was false
      // When liking, we need to reset and refetch to get the newly liked product
      // When unliking, optimistic update already handled removal, but we still refetch to sync
      const wasLiking = context?.previousLikeStatus?.data?.is_liked === false;
      
      if (wasLiking) {
        // When liking, reset query to start fresh and get the newly liked product
        // This ensures the correct product appears in the list
        queryClient.resetQueries({
          queryKey: ["likedProducts"],
        });
        
        // Immediately refetch to get the newly liked product
        queryClient.refetchQueries({
          queryKey: ["likedProducts"],
          type: "all",
        }).catch(() => {
          // Silently handle any refetch errors
        });
      } else {
        // When unliking, optimistic update already removed the product from the UI correctly
        // Don't refetch immediately to avoid stale server data overwriting the optimistic update
        // The optimistic update is correct, so we trust it until the next natural refetch
        // Just mark as stale - it will refetch naturally on next mount/focus/reconnect
        queryClient.invalidateQueries({
          queryKey: ["likedProducts"],
        });
        
        // Don't refetch immediately - let the optimistic update stay visible
        // The query will refetch naturally when the component remounts or window gains focus
        // This prevents stale server data from overwriting the correct optimistic update
      }
    },
  });

  return { mutate, isPending };
};

export default useLikeProduct;

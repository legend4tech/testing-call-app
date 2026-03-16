import { apiCall } from '@/helpers/utils/request';
import { useInfiniteQuery } from '@tanstack/react-query';
import { extractProductId } from '@/utils/productUtils';
import { useMemo } from 'react';

/**
 * Hook to fetch liked products with pagination support
 * Automatically flattens products from all pages and deduplicates by product ID
 * 
 * @returns Object containing liked products data, loading states, and pagination helpers
 */
const useGetLikedProducts = () => {
  const {
    data,
    isPending,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetching,
  } = useInfiniteQuery({
    queryKey: ["likedProducts"],
    queryFn: ({ pageParam = 1 }) => 
      apiCall(`/products/liked?page=${pageParam}&per_page=6`, "GET"),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      // Check if there are more pages based on the API response
      const currentPage = lastPage?.data?.page || 1;
      const totalPages = lastPage?.data?.total_pages || 1;
      
      if (currentPage < totalPages) {
        return currentPage + 1;
      }
      return undefined; // No more pages
    },
    staleTime: 0, // Always consider data stale to allow immediate updates when products are liked/unliked
    refetchOnWindowFocus: true, // Refetch when app comes to foreground
    refetchOnMount: true, // Refetch when component mounts
    refetchOnReconnect: true, // Refetch when connection is restored
    // Don't show loading states during background refetches (only show on initial load)
    notifyOnChangeProps: ['data', 'error'], // Only notify on data/error changes, not on isFetching
  });

  // Flatten and deduplicate products from all pages
  const products = useMemo(() => {
    // Flatten all products from all pages
    const allProducts = data?.pages?.flatMap((page) => {
      // Safely extract products from each page
      if (!page?.data) return [];
      return Array.isArray(page.data.products) ? page.data.products : [];
    }) || [];

    // Deduplicate products by product ID
    // Use a Map to track seen product IDs and keep the first occurrence
    const seenIds = new Set<string>();
    const uniqueProducts: any[] = [];

    for (const product of allProducts) {
      const productId = extractProductId(product);
      
      // Skip if no valid ID
      if (!productId) continue;
      
      // Only add if we haven't seen this ID before
      if (!seenIds.has(productId)) {
        seenIds.add(productId);
        uniqueProducts.push(product);
      }
    }

    return uniqueProducts;
  }, [data?.pages]);
  
  // Get total count from first page - safely handle undefined
  // Use the actual products array length if total_count doesn't match (for consistency)
  const firstPageData = data?.pages?.[0]?.data;
  const totalCount = firstPageData?.total_count || 0;
  const actualProductsLength = products.length;
  
  // Use the larger of the two to ensure consistency
  // This handles cases where total_count might be updated but products array isn't fully loaded yet
  const finalTotalCount = Math.max(totalCount, actualProductsLength);

  return {
    data: {
      ...(firstPageData || {}),
      products: Array.isArray(products) ? products : [],
      total_count: finalTotalCount,
    },
    isPending,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetching,
  };
};

export default useGetLikedProducts;
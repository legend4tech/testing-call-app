import { apiCall } from '@/helpers/utils/request'
import { useInfiniteQuery } from '@tanstack/react-query'

const useGetStoreItems = (options?: { enabled?: boolean, storeId?: string | undefined, page?: number, limit?: number }) => {
  const {
    data: getItems,
    isPending: isGettingItems,
    isFetching,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage,
    refetch,
    isError,
    error,
  } = useInfiniteQuery({
    queryKey: ['storesItems', options?.storeId],
    queryFn: ({ pageParam = 1 }) => {
      const params = new URLSearchParams();
      if (options?.storeId) {
        params.append('store_id', options.storeId);
      }
      params.append('page', pageParam.toString());
      params.append('limit', (options?.limit || 100).toString());
      const queryString = params.toString();
      return apiCall(`/items?${queryString}`, 'GET');
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      // Check if there are more items to fetch
      // The /items endpoint returns data grouped by category
      // We need to check if any category has items that might indicate more pages
      const itemsData = lastPage?.data?.items;
      if (!itemsData || typeof itemsData !== 'object') {
        return undefined;
      }
      
      // Count total items across all categories
      let totalItems = 0;
      Object.values(itemsData).forEach((categoryData: any) => {
        const products = categoryData?.products || [];
        const services = categoryData?.services || [];
        totalItems += products.length + services.length;
      });
      
      // If we got a full page (limit items), there might be more
      const limit = options?.limit || 100;
      if (totalItems >= limit) {
        return allPages.length + 1;
      }
      
      // If we got fewer items than the limit, we've reached the end
      return undefined;
    },
    enabled: options?.enabled ?? true,
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60,
  })

  // Merge items from all pages, combining categories
  const mergedItems = getItems?.pages?.reduce((acc, page) => {
    const pageItems = page?.data?.items || {};
    
    // Merge each category from this page into the accumulator
    Object.entries(pageItems).forEach(([categoryName, categoryData]: [string, any]) => {
      if (!acc[categoryName]) {
        // First time seeing this category, initialize it
        acc[categoryName] = {
          products: [],
          services: [],
          count: 0,
        };
      }
      
      // Merge products and services arrays
      acc[categoryName].products = [
        ...acc[categoryName].products,
        ...(categoryData?.products || [])
      ];
      acc[categoryName].services = [
        ...acc[categoryName].services,
        ...(categoryData?.services || [])
      ];
      
      // Update count
      acc[categoryName].count = acc[categoryName].products.length + acc[categoryName].services.length;
    });
    
    return acc;
  }, {} as Record<string, any>) || {};

  // Create a merged response structure that matches the original format
  const mergedData = {
    ...getItems?.pages?.[0]?.data,
    items: mergedItems,
  };

  return { 
    getItems: { data: mergedData },
    isGettingItems,
    isFetching,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage,
    refetch,
    isError,
    error,
  }
}


export default useGetStoreItems



import { apiCall } from '@/helpers/utils/request';
import { useInfiniteQuery } from '@tanstack/react-query';

const useGetStoreDetails = (storeId: string, search?: string) => {
  const { 
    data, 
    isPending, 
    isFetching,
    isError, 
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch
  } = useInfiniteQuery({
    queryKey: ['storeDetail', storeId, search || ''],
    enabled: !!storeId,
    queryFn: async ({ pageParam = 1 }) => {
      // Build query parameters
      const params = new URLSearchParams({
        all_page: pageParam.toString(),
        all_limit: '25',
        category_page: '1',
        category_limit: '8',
        products_per_category_page: '1',
        products_per_category_limit: '6',
        review_page: '1',
        review_limit: '20',
      });
      
      // Add search parameter if provided
      if (search && search.trim()) {
        params.append('search', search.trim());
      }
      
      const response = await apiCall(
        `/stores/${storeId}/details?${params.toString()}`,
        "GET"
      );
      

      return response;
    },
    getNextPageParam: (lastPage) => {
      const pagination = lastPage?.data?.pagination?.all;
      if (pagination?.has_next_page) {
        return pagination?.current_page + 1;
      }
      return undefined;
    },
    initialPageParam: 1,
  });
  
  // Flatten all products and services from all pages
  const flattenedData = data?.pages?.reduce((acc, page) => {
    return {
      ...page,
      data: {
        ...page?.data,
        all: {
          ...page?.data.all,
          products: [
            ...(acc?.data?.all?.products || []),
            ...(page?.data?.all?.products || [])
          ]
        },
        all_services: {
          ...page?.data.all_services,
          services: [
            ...(acc?.data?.all_services?.services || []),
            ...(page?.data?.all_services?.services || [])
          ]
        }
      }
    };
  }, {} as any);

  // Get store info from first page (it's the same across all pages)
  const storeInfo = data?.pages?.[0]?.data?.store;
  const categories = data?.pages?.[0]?.data?.categories;
  const reviews = data?.pages?.[0]?.data?.reviews;
  
  // Check if services have more pages (they might share pagination with products)
  const hasMoreServices = data?.pages?.[data.pages.length - 1]?.data?.all_services?.has_more_services ?? false;
  const servicesHasNextPage = hasMoreServices || hasNextPage;

  // console.log("storeInfo ls",JSON.stringify(storeInfo, null, 2))

  return { 
    data: flattenedData, 
    storeInfo,
    categories,
    reviews,
    isPending, 
    isError, 
    error,
    isFetching,
    fetchNextPage,
    hasNextPage,
    servicesHasNextPage, // Separate pagination for services
    isFetchingNextPage,
    refetch
  };
}

export default useGetStoreDetails;
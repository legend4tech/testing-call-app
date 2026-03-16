import { useInfiniteQuery } from '@tanstack/react-query';
import { apiCall } from '@/helpers/utils/request';

const useGetStoreReviews = (storeId: string) => {
  const {
    data: getStoreReviews,
    isPending: isGettingReviews,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
  queryKey: ['storeReviews', storeId],
  queryFn: ({ pageParam = 1 }) =>
    apiCall(`/stores/${storeId}/reviews?page=${pageParam}&limit=10`, 'GET'),
  initialPageParam: 1, // ✅ Required when using pageParam
  getNextPageParam: (lastPage, allPages) => {
    if (!lastPage?.data?.length) return undefined; // No more pages
    return allPages.length + 1; // or calculate based on lastPage
  },
  refetchOnWindowFocus: false,
  staleTime: 1000 * 60 * 5,
  gcTime: 1000 * 60 * 10,
});


  return {
    getStoreReviews,
    isGettingReviews,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  };
};

export default useGetStoreReviews;

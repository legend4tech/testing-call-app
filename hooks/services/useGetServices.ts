import { apiCall } from "@/helpers/utils/request";
import { useInfiniteQuery } from "@tanstack/react-query";

const useGetServices = ( options?: { enabled?: boolean,storeId: string|undefined }) => {

  const {
    data: storeServices,
    isPending: isGettingServices,
    isFetching,
    isFetchingNextPage,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    refetch,
    isError,
    error,
  } = useInfiniteQuery({
    queryKey: ["storesServices",options?.storeId],
    enabled:options?.enabled??true,

    queryFn: ({ pageParam = 1 }) =>
      apiCall(
        `/services?page=${pageParam}&limit=6&store_id=${options?.storeId}`,
        "GET"
      ),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      // Check if the services array exists and has the full limit (6 items)
      // If we get fewer than 6 items, it means we've reached the last page
      const services = lastPage?.data?.services ?? [];
      if (services.length > 0 && services.length >= 6) {
        // Return the next page number only if we got a full page
        return allPages.length + 1;
      }
      // If the services array is empty or less than limit, there are no more services
      return undefined;
    },
  });
  return {
    storeServices,
    isGettingServices,
    fetchNextPage,
    isFetching,
    isFetchingNextPage,
    isRefetching,
    hasNextPage,
    refetch,
    isError,
    error,
  };
};

export default useGetServices;

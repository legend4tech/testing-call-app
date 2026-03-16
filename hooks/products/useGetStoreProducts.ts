
import { apiCall } from '@/helpers/utils/request';
import { useInfiniteQuery } from '@tanstack/react-query';

const useGetStoreProducts = (options?: { enabled?: boolean,storeId:string|undefined }) => {

    const {
        data: storeProducts,
        isPending: isGettingProducts,
        isFetching,
        isFetchingNextPage,
        isRefetching,
        fetchNextPage,
        hasNextPage,
        refetch,
        isError,
        error,
    } = useInfiniteQuery({
        queryKey: ['storesProducts',options?.storeId],
        queryFn: ({ pageParam = 1 }) => apiCall(`/products?page=${pageParam}&limit=4&store_id=${options?.storeId}`, 'GET'),
        initialPageParam: 1,
        getNextPageParam: (lastPage, allPages) => {
            // Check if the products array exists and has the full limit (4 items)
            // If we get fewer than 4 items, it means we've reached the last page
            const products = lastPage?.data?.products ?? [];
            if (products.length > 0 && products.length >= 4) {
                // Return the next page number only if we got a full page
                return allPages.length + 1;
            }
            // If the products array is empty or less than limit, there are no more products
            return undefined;
        },
        staleTime: 1000 * 60 * 60,
        enabled: options?.enabled ?? true,
        gcTime: 1000 * 60 * 60,
    });



    return { storeProducts, isGettingProducts, isFetching, isFetchingNextPage, isRefetching, fetchNextPage, hasNextPage, refetch, isError, error };
};

export default useGetStoreProducts;
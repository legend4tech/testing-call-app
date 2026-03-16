import { apiCall } from '@/helpers/utils/request';
import { useInfiniteQuery } from '@tanstack/react-query';

interface UseGetTransactionHistoryOptions {
  limit?: number;
  transactionType?: string; // e.g., 'wallet_funding', 'transfer_in', 'transfer_out', etc.
}

const useGetTransactionHistory = (options: UseGetTransactionHistoryOptions | number = {}) => {
  // Support both old API (just limit number) and new API (options object)
  const limit = typeof options === 'number' ? options : options.limit ?? 50;
  const transactionType = typeof options === 'object' ? options.transactionType : undefined;

  // Build query params
  const buildUrl = (pageParam: number) => {
    const params = new URLSearchParams({
      page: String(pageParam),
      limit: String(limit),
    });
    
    // Add transaction_type filter if provided
    if (transactionType) {
      params.append('transaction_type', transactionType);
    }
    
    return `/wallets/transactions?${params.toString()}`;
  };

  const {
    data,
    isPending,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ['transactionHistory', limit, transactionType],
    queryFn: ({ pageParam = 1 }) =>
      apiCall(buildUrl(pageParam), 'GET'),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const pagination = lastPage?.data?.pagination;
      if (pagination && pagination.page < pagination.total_pages) {
        return pagination.page + 1;
      }
      return undefined;
    },
  })

  // Flatten all transactions from all pages
  const transactions = data?.pages?.flatMap((page) => page?.data?.transactions || []) || [];

  return {
    data: {
      ...data?.pages?.[0]?.data,
      transactions,
    },
    isPending,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  }
}

export default useGetTransactionHistory
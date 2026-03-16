import { apiCall } from '@/helpers/utils/request';
import { useQuery } from '@tanstack/react-query';
import { normalizeProductId } from '@/utils/productUtils';

/**
 * Hook to check if a product is liked by the current user
 * 
 * @param id - Product ID (can be string, number, or null/undefined)
 * @returns Object containing like status data and loading state
 */
const useCheckLikeStatus = (id: string | number | null | undefined) => {
  // Normalize the ID to ensure consistent query keys
  const normalizedId = normalizeProductId(id);
  
  const { data, isPending, refetch } = useQuery({
    queryKey: ["productLikeStatus", normalizedId],
    queryFn: () => {
      if (!normalizedId) {
        return Promise.resolve({ data: { is_liked: false } });
      }
      return apiCall(`/products/${normalizedId}/like/status`, "GET");
    },
    enabled: !!normalizedId,
    refetchOnWindowFocus: false,
    refetchOnMount: false, // Avoid N refetches when many products mount (e.g. vendor profile list)
    refetchOnReconnect: true, // Refetch when connection is restored
    staleTime: 5 * 60 * 1000, // 5 min - reduce request churn; like/unlike still invalidates via mutation
    gcTime: 10 * 60 * 1000, // Keep in cache for 10 minutes
  });
  
  return { data, isPending, refetch };
};

export default useCheckLikeStatus;
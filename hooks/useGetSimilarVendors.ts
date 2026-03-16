import { apiCall } from '@/helpers/utils/request';
import { useQuery } from '@tanstack/react-query';

const useGetSimilarVendors = ({ lat, lng, storeId }: { lat?: number; lng?: number; storeId?: string }) => {
  const { data, isPending } = useQuery({
    queryKey: ["similarVendors", lat, lng, storeId],
    enabled: !!lat && !!lng && !!storeId,
    queryFn: () =>
      apiCall(
        `/recommendations/vendors/similar?store_id=${storeId}&latitude=${lat}&longitude=${lng}&max_distance_km=20&limit=20&offset=0`,
        "GET"
      ),
    staleTime: 1000 * 60 * 5,
  });
  return { data, isPending };
};

export default useGetSimilarVendors;


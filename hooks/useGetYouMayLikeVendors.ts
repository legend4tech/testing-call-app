import { apiCall } from '@/helpers/utils/request';
import { useQuery } from '@tanstack/react-query';

const useGetYouMayLikeVendors = ({ lat, lng }: { lat?: number; lng?: number }) => {
  const { data, isPending } = useQuery({
    queryKey: ["youMayLikeVendors", lat, lng],
    enabled: !!lat && !!lng,
    queryFn: () =>
      apiCall(
        `/recommendations/vendors/you-may-like?latitude=${lat}&longitude=${lng}&max_distance_km=20&limit=20&offset=0`,
        "GET"
      ),
    staleTime: 1000 * 60 * 5,
  });
  return { data, isPending };
};

export default useGetYouMayLikeVendors;


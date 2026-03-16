import { apiCall } from '@/helpers/utils/request';
import { useQuery } from '@tanstack/react-query';

const useGetFastSellingProducts = ({ lat, lng }: { lat?: number; lng?: number }) => {
  const { data, isPending } = useQuery({
    queryKey: ["fastSellingProducts", lat, lng],
    enabled: !!lat && !!lng,
    queryFn: () =>
      apiCall(
        `/recommendations/products/fast-selling?latitude=${lat}&longitude=${lng}&max_distance_km=20&limit=20&offset=0`,
        "GET"
      ),
    staleTime: 1000 * 60 * 5,
  });
  return { data, isPending };
};

export default useGetFastSellingProducts;


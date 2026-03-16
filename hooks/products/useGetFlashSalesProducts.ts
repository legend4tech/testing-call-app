import { apiCall } from '@/helpers/utils/request';
import { useQuery } from '@tanstack/react-query';

const useGetFlashSalesProducts = ({ lat, lng }: { lat?: number; lng?: number }) => {
  const { data, isPending } = useQuery({
    queryKey: ["flashSalesProducts", lat, lng],
    enabled: !!lat && !!lng,
    queryFn: () =>
      apiCall(
        `/recommendations/products/flash-sales?latitude=${lat}&longitude=${lng}&max_distance_km=20&limit=20&offset=0`,
        "GET"
      ),
    staleTime: 1000 * 60 * 5,
  });
  return { data, isPending };
};

export default useGetFlashSalesProducts;


import { apiCall } from '@/helpers/utils/request';
import { useQuery } from '@tanstack/react-query';

const useGetBuyAgainProducts = () => {
  const { data, isPending } = useQuery({
    queryKey: ["buyAgainProducts"],
    queryFn: () =>
      apiCall(
        `/recommendations/products/buy-again?limit=20&offset=0`,
        "GET"
      ),
    staleTime: 1000 * 60 * 5,
  });
  return { data, isPending };
};

export default useGetBuyAgainProducts;


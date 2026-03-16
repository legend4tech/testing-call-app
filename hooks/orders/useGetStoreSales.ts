import { apiCall } from '@/helpers/utils/request';
import { useQuery } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { RootState } from '@/redux/store';
import { UserOrdersResponse } from './useGetUserOrders';

const useGetStoreSales = () => {
  const storeInfo = useSelector((state: RootState) => state.user.storeInfo);
  const hasStore = !!storeInfo?.id;

  const {
    data,
    isPending,
    refetch,
    isFetching,
    error,
  } = useQuery({
    queryKey: ['storeSales'],
    queryFn: async () => {
      const response = await apiCall<UserOrdersResponse>('/stores/me/sales', 'GET');
      return response;
    },
    enabled: hasStore,
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5,
  });

  return {
    orders: data?.data?.orders || [],
    isPending: hasStore ? isPending : false,
    refetch,
    isFetching,
    error,
  };
};

export default useGetStoreSales;
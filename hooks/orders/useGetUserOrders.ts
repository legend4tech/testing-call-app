import { apiCall, ApiResponse } from '@/helpers/utils/request';
import { useQuery } from '@tanstack/react-query';

export interface OrderItem {
  product_id: number;
  product_name: string;
  price: number;
  quantity: number;
  line_total: number;
}

export interface StatusHistoryEntry {
  status: string;
  timestamp: string;
}

export interface Order {
  order_id: string;
  checkout_id: string;
  store_id: string;
  store_name: string;
  store_image: string;
  status: string;
  status_history: StatusHistoryEntry[];
  currency: string;
  total_amount: number;
  delivery_address: string;
  additional_notes: string;
  items: OrderItem[];
  paystack_reference: string;
  created_at: string;
  paid_at: string;
}

export interface UserOrdersResponse {
  orders?: Order[];
}

const useGetUserOrders = () => {
  const {
    data,
    isPending,
    refetch,
    isFetching,
    error,
  } = useQuery<ApiResponse<UserOrdersResponse> | null>({
    queryKey: ['userOrders'],
    queryFn: async () => {
      const response = await apiCall<UserOrdersResponse>('/users/me/orders', 'GET');
      return response;
    },
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  // console.log("data",JSON.stringify(data, null, 2))

  return {
    orders: data?.data?.orders || [],
    isPending,
    refetch,
    isFetching,
    error,
  };
};

export default useGetUserOrders;


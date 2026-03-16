import { apiCall } from '@/helpers/utils/request';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import showToast from '@/helpers/utils/showToast';
import { handleError } from '@/helpers/utils/request';

export type OrderStatus = 
  | 'packaged' 
  | 'service_in_progress' 
  | 'ready_for_delivery' 
  | 'delivered' 
  | 'cancelled';

interface UpdateOrderStatusRequest {
  status: OrderStatus;
}

interface UpdateOrderStatusResponse {
  success: boolean;
  message: string;
  data: null;
}

const useUpdateOrderStatus = () => {
  const queryClient = useQueryClient();

  const { mutate: updateStatus, isPending: isUpdating } = useMutation({
    mutationFn: async ({ orderId, status }: { orderId: string; status: OrderStatus }) => {
      const response = await apiCall<UpdateOrderStatusResponse>(
        `/orders/${orderId}/status`,
        'PUT',
        { status } as UpdateOrderStatusRequest
      );
      
      if (!response?.success) {
        throw new Error(response?.message || 'Failed to update order status');
      }
      
      return response;
    },
    onSuccess: (data, variables) => {
      // Invalidate order queries to refetch updated data
      queryClient.invalidateQueries({ queryKey: ['storeSales'] });
      queryClient.invalidateQueries({ queryKey: ['userOrders'] });
      queryClient.invalidateQueries({ queryKey: ['order', variables.orderId] });
      
      showToast('success', data.message || 'Order status updated successfully');
    },
    onError: (error: any) => {
      handleError(error);
    },
  });

  return {
    updateStatus,
    isUpdating,
  };
};

export default useUpdateOrderStatus;


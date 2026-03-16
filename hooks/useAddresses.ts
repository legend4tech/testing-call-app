import { apiCall } from '@/helpers/utils/request';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export interface Address {
  id: string;
  full_name: string;
  phone_number: string;
  address: string;
  state: string;
  city: string;
  is_default: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CreateAddressRequest {
  full_name: string;
  phone_number: string;
  address: string;
  state: string;
  city: string;
  is_default?: boolean;
}

export interface AddressResponse {
  addresses: Address[];
}

/**
 * Hook to fetch user addresses
 */
export const useGetAddresses = () => {
  return useQuery<AddressResponse, Error>({
    queryKey: ['addresses'],
    queryFn: async () => {
      const response = await apiCall<AddressResponse>('/addresses', 'GET');
      if (!response?.data) {
        throw new Error('Failed to fetch addresses');
      }
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

/**
 * Hook to create a new address
 */
export const useCreateAddress = () => {
  const queryClient = useQueryClient();

  return useMutation<Address, Error, CreateAddressRequest>({
    mutationFn: async (data: CreateAddressRequest) => {
      const response = await apiCall<Address>('/addresses', 'POST', data);
      if (!response?.data) {
        throw new Error('Failed to create address');
      }
      return response.data;
    },
    onSuccess: () => {
      // Invalidate addresses query to refetch
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
    },
  });
};

/**
 * Hook to update an existing address
 */
export const useUpdateAddress = () => {
  const queryClient = useQueryClient();

  return useMutation<Address, Error, { id: string; data: Partial<CreateAddressRequest> }>({
    mutationFn: async ({ id, data }) => {
      const response = await apiCall<Address>(`/addresses/${id}`, 'PUT', data);
      if (!response?.data) {
        throw new Error('Failed to update address');
      }
      return response.data;
    },
    onSuccess: () => {
      // Invalidate addresses query to refetch
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
    },
  });
};

/**
 * Hook to delete an address
 */
export const useDeleteAddress = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: async (id: string) => {
      const response = await apiCall<void>(`/addresses/${id}`, 'DELETE');
      if (!response?.success) {
        throw new Error('Failed to delete address');
      }
    },
    onSuccess: () => {
      // Invalidate addresses query to refetch
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
    },
  });
};





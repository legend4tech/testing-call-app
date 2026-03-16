
// import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
// import React, { JSX } from 'react';

// const queryClient = new QueryClient();

// type QueryProviderProps = {
// 	children: JSX.Element | JSX.Element[];
// };

// export const QueryProvider = ({ children }: QueryProviderProps) => (
//   <QueryClientProvider client={queryClient}>
//     {children}
//   </QueryClientProvider>
// );










import { mmkvPersister } from '@/helpers/utils/mmkvStorage';
import { apiCall, ApiResponse } from '@/helpers/utils/request';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';

import { useNetInfo } from '@react-native-community/netinfo';
import { QueryClient, useMutation, useQuery } from '@tanstack/react-query';
import { Method } from 'axios';
import React, { JSX, useEffect } from 'react';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 60, // 1 hour
      gcTime: 1000 * 60 * 60 * 24 * 7, // 7 days
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});

type QueryProviderProps = {
  children: JSX.Element | JSX.Element[];
};


export const QueryProvider = ({ children }: QueryProviderProps) => {
  const { isConnected } = useNetInfo();

  // Invalidate queries when back online
  useEffect(() => {
    if (isConnected) {

      queryClient.invalidateQueries({ queryKey: ['wallet'] });
      queryClient.invalidateQueries({ queryKey: ['storesProducts'] });
      queryClient.invalidateQueries({ queryKey: ['storesServices'] });
      queryClient.invalidateQueries({ queryKey: ['vendorunder10k'] });
      queryClient.invalidateQueries({ queryKey: ['productCategory'] });
      queryClient.invalidateQueries({ queryKey: ['nearbyVendor'] });
      queryClient.invalidateQueries({ queryKey: ['newStores'] });
    }
  }, [isConnected]);

  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{
        persister: mmkvPersister,
        maxAge: 1000 * 60 * 60 * 24 * 2, // Persist for 2 days
        dehydrateOptions: {
          shouldDehydrateQuery: (query) => {
            // Persist multiple query keys
            const queryKey = query.queryKey[0] as string;
            const persistedKeys = ['storesProducts', "wallet","contactsSync", "storesServices", 'vendorunder10k', "nearbyVendor", "newStores", "productCategory", "keywords", "storeDetail", "regions", "states", "messages"];

            return (
              persistedKeys.includes(queryKey) &&
              query.state.status === 'success'
            );
          },
        },
      }}
      onSuccess={() => {
        queryClient.resumePausedMutations().then(() => {
          queryClient.invalidateQueries({ queryKey: ['wallet'] });
          queryClient.invalidateQueries({ queryKey: ['storesProducts'] });
          queryClient.invalidateQueries({ queryKey: ['productCategory'] });
          queryClient.invalidateQueries({ queryKey: ['vendorunder10k'] });
          queryClient.invalidateQueries({ queryKey: ['nearbyVendor'] });
          queryClient.invalidateQueries({ queryKey: ['newStores'] });
        });
      }}
    >
      {children}
    </PersistQueryClientProvider>
  );
};
// Custom hook for GET requests
export function useApiQuery<T>(
  queryKey: string[],
  url: string,
  options = {}
) {
  return useQuery<ApiResponse<T>, Error>({
    queryKey,

    queryFn: async () => {
      const response = await apiCall<T>(url, 'GET');
      if (response === null) {
        throw new Error('Failed to fetch data');
      }
      return response;
    },
    ...options
  });
}

// Custom hook for mutations (POST, PUT, DELETE, etc.)
export function useApiMutation<T, V>(
  url: string,
  method: Method,
  options = {}
) {
  return useMutation<ApiResponse<T>, Error, V>({
    mutationFn: async (variables: V) => {
      const response = await apiCall<T>(url, method, variables);
      if (response === null) {
        throw new Error('Failed to perform mutation');
      }
      return response;
    },
    ...options
  });
}

import { apiCall } from '@/helpers/utils/request';
import { useQuery } from '@tanstack/react-query';

const useGetProductById = (id:string) => {
  const { data,isPending } = useQuery({
    queryKey: ["perProduct",id],
    refetchOnWindowFocus: false,
   enabled:!!id,
    queryFn: () => apiCall(`/products/${id}`, "GET"),
  });
  return {data,isPending}
}

export default useGetProductById


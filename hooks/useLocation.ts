import { apiCall } from '@/helpers/utils/request';
import { useQuery } from '@tanstack/react-query';

const useLocationData = () => {
    const { data, isPending } = useQuery({
    queryKey: ['location'],
    queryFn: () => apiCall(`https://api.kudicall.com/v1/regions?include=states,lgas,cities`, "GET"),
    enabled: true,
  });
  return { data, isPending };
}

export default useLocationData

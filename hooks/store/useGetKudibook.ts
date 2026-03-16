
import { apiCall } from '@/helpers/utils/request'
import { useQuery } from '@tanstack/react-query'

const useGetKudibook = () => {
 const {data:getKudibook,isPending:isGettingKudibook}= useQuery({
    queryKey: ['kudibook'],
    queryFn: () => apiCall('/stores/kudibook', 'GET'),
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 60,
//  staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 60,
  })
  return {getKudibook,isGettingKudibook}
}

export default useGetKudibook


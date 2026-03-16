import { apiCall } from "@/helpers/utils/request"
import { useQuery } from "@tanstack/react-query"

const useGetSavedCrads = () => {
 const {data, isPending, error} = useQuery({
  queryKey: ['savedCrads'],
  queryFn: () => apiCall('/wallets/saved-cards', 'GET'),
 })
 return {data, isPending, error}
}

export default useGetSavedCrads
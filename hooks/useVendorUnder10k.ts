import { apiCall } from '@/helpers/utils/request'
import { useQuery } from '@tanstack/react-query'

const useVendorUnder10k = ({lat,lng}:{lng?:number,lat?:number}) => {

 const {data,isPending}=useQuery({
    queryKey:["vendorunder10k", lat, lng],
      enabled: !!lat && !!lng, 
    queryFn:()=>apiCall(`/recommendations/vendors/under-price?max_price=10000&latitude=${lat}&longitude=${lng}&max_distance_km=10&limit=20&offset=0`,"GET"),
    staleTime: 1000 * 60 * 5,
 })
 return {data,isPending}
}

export default useVendorUnder10k


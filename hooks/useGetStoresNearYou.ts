import { apiCall } from '@/helpers/utils/request'
import { useQuery } from '@tanstack/react-query'

const useGetStoresNearYou = ({lat,lng}:{lng:number,lat:number}) => {

  const {data,isPending}=useQuery({
    queryKey:["nearbyVendor", lat, lng], // Include lat/lng in query key for proper caching
         enabled: !!lat && !!lng, 
    queryFn:()=>apiCall(`/recommendations/vendors/nearby?latitude=${lat}&longitude=${lng}&max_distance_km=15&limit=20&offset=0`,"GET"),
    staleTime: 1000 * 60 * 5,
 })
 return {data,isPending}
}

export default useGetStoresNearYou


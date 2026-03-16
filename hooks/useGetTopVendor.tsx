import { apiCall } from '@/helpers/utils/request'
import { useQuery } from '@tanstack/react-query'

const useGetTopVendor = ({lat,lng}:{lng:number,lat:number}) => {

 const {data,isPending}=useQuery({
    queryKey:["topVendors", lat, lng],
     enabled: !!lat && !!lng, 
    queryFn:()=>apiCall(`/recommendations/vendors/keywords?keywords=food,restaurant,pizza&latitude=${lat}&longitude=${lng}&max_distance_km=10&limit=20&offset=0`,"GET"),
    staleTime: 1000 * 60 * 5,
 })
 return {data,isPending}
}

export default useGetTopVendor


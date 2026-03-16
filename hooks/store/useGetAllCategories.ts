import { apiCall } from '@/helpers/utils/request'
import { useQuery } from '@tanstack/react-query'

const useGetAllCategories = () => {
    const {data,isPending}=useQuery({
    queryKey:["productCategories"],
    queryFn:()=>apiCall("/stores/categories?sort_by_stores=true","GET"),
       staleTime: 1000 * 60 * 60,
})
  return {data,isPending}
   

}

export default useGetAllCategories


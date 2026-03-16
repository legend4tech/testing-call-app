import { apiCall } from '@/helpers/utils/request'
import { useQuery } from '@tanstack/react-query'

const useGetCategoryDetails = (category_id:string) => {
    const {data,isPending}=useQuery({
            queryKey:["category", category_id],
            queryFn:()=>apiCall(`/stores/category/${category_id}/vendors?page=1&limit=20&review_limit=10`,"GET"),
            enabled: !!category_id, // Only run if category_id exists
        })
        return {data,isPending}

}

export default useGetCategoryDetails
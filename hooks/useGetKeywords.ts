import { apiCall } from "@/helpers/utils/request";
import { useQuery } from "@tanstack/react-query";

interface UseGetKeywordsOptions {
    sortByStores?: string;
    longitude?: number;
    latitude?: number;
}

const useGetKeywords = (options?: UseGetKeywordsOptions) => {
    const { sortByStores } = options || {};
    const {data, isPending} = useQuery({
        queryKey: ["keywords", sortByStores],
        queryFn: () => {
            const params = new URLSearchParams({ sort_by_stores: "true" });
            if (sortByStores && sortByStores !== "all") {
                params.append("category_id", sortByStores);
            }
            return apiCall(`/keywords?${params.toString()}`, "GET");
        },
    })
    
    return {data, isPending}
};

export default useGetKeywords;

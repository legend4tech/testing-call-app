import { apiCall } from '@/helpers/utils/request';
import { useQuery } from '@tanstack/react-query';

const useNaturalLangProductSearch = ({lng,lat,query}:{lng:number|undefined,lat:number|undefined,query:string}) => {
const { data, isPending } = useQuery({
    queryKey: ["naturalSearch", query],
    // queryFn: () => apiCall(`/search/products?natural_query=${query}&category_id=1&limit=10&lat=${lat}&lng=${lng}&radius_km=5`, "GET"),
    queryFn: () => apiCall(`/search/products/enhanced?keyword=${encodeURIComponent(query)}&category_id=1&limit=20&lat=${lat}&lng=${lng}&radius_km=15`, "GET"),
   enabled:!!lat && !!lng && !!query && query.trim().length > 0 // Only enable when query has content
  });
  return  { data, isPending }
}

export default useNaturalLangProductSearch


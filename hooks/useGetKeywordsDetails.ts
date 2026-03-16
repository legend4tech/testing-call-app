import { apiCall } from "@/helpers/utils/request";
import { useQuery } from "@tanstack/react-query";

const useGetKeywordsDetails = ({id,lat,lng}:{id:string,lat:number|undefined,lng:number|undefined}) => {
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ["keywordsDetails", id],
    queryFn: () =>
      apiCall(
        `/keywords/${id}?lat=${lat}&lng=${lng}&stores_limit=50&products_limit=20`,
        "GET"
      ),
    enabled: !!id,
  });
  return { data, isPending, isError, error, refetch };
};

export default useGetKeywordsDetails;



import { apiCall } from "@/helpers/utils/request";
import { useQuery } from "@tanstack/react-query";

const useGetProductCategories = () => {
  const { data,isPending } = useQuery({
    queryKey: ["productCategory"],
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60,
    queryFn: () => apiCall("/user-categories", "GET"),
  });
  return {data,isPending}
};

export default useGetProductCategories;


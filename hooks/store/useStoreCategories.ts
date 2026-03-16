import { apiCall } from "@/helpers/utils/request";
import { RootState } from "@/redux/store";
import { useQuery } from "@tanstack/react-query";
import { useDispatch, useSelector } from "react-redux";

const useStoreCategories = () => {
  const dispatch = useDispatch();
  const { storeCategories } = useSelector(
    (state: RootState) => state.userStore
  );
  const {
    data: StoresCategory,
    isPending: isgettingStoresCategory,
    isFetching,
    isPaused,
  } = useQuery({
    queryKey: ["storesCategory"],
    queryFn: () => apiCall("/stores/categories?sort_by_stores=true", "GET"),
    // queryFn: () => apiCall("/products/categories", "GET"),
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 60,
    initialData: storeCategories
      ? { data: { categories: storeCategories }, message: "", success: true }
      : undefined,
    gcTime: 1000 * 60 * 60,
  });
  // useEffect(() => {
  //   if (StoresCategory) {
  //     dispatch(
  //       setState({
  //         key: "storeCategories",
  //         value: StoresCategory?.data?.categories,
  //       })
  //     );
  //   }
  // }, [StoresCategory]);

  return { StoresCategory, isgettingStoresCategory, isFetching, isPaused };
};

export default useStoreCategories;

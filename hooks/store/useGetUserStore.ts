import { StoreData } from "@/helpers/types/store/store.types";
import { apiCall } from "@/helpers/utils/request";
import { setState } from "@/redux/reducers/userSlice";
import { RootState, store } from "@/redux/store";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

type StoreApiResponse = {
	data: StoreData[];
	message: string;
	success: boolean;
};
const useGetUserStore = () => {
	const { storeInfo } = useSelector((state: RootState) => state.user);
	const dispatch = useDispatch();
	const {
		data: userStores,
		isPending: isgettingStores,
		isRefetching,
		isFetching,
		refetch,
	} = useQuery<StoreApiResponse>({
		queryKey: ["stores"],
		queryFn: async () => {
			const res = await apiCall("/stores", "GET");
			if (!res) throw new Error("No response from API");
			return res;
		},
		refetchOnWindowFocus: true, // Enable refetch on focus to get latest stores
		staleTime: 1000 * 60 * 1,
		gcTime: 1000 * 60 * 60,
		// Remove initialData to always fetch fresh data from API
	});

	useEffect(() => {
		if (userStores?.data && userStores.data.length > 0) {
			// Get current storeInfo from Redux state at the time of effect execution
			const currentStoreInfo = store.getState().user.storeInfo;

			// If there's a current storeInfo, try to preserve it by finding it in the list
			if (currentStoreInfo?.id) {
				const currentStore = userStores.data.find((store) => store.id === currentStoreInfo.id);
				if (currentStore) {
					// Update the current store with latest data from API
					dispatch(setState({ key: "storeInfo", value: currentStore }));
					return;
				}
			}
			// If no current store or current store not found, set to first store
			dispatch(setState({ key: "storeInfo", value: userStores.data[0] }));
		}
	}, [userStores]);
	return { userStores, isgettingStores, isFetching, refetch, isRefetching };
};

export default useGetUserStore;

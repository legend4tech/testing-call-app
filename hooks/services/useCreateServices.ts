import { handleError } from "@/helpers/utils/request";
import showToast from "@/helpers/utils/showToast";
import { setState } from "@/redux/reducers/storeSlice";
import { storeServiceType, uploadStoreServices } from "@/services/storeServices";
import { conditionalRemove } from "@/utils/helpers";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
// import { StyleSheet } from "react-native";
import { useDispatch } from "react-redux";

const useCreateServices = () => {
	const queryClient = useQueryClient();
	const dispatch = useDispatch();
	const { mutate: addServices, isPending: isAddingServices } = useMutation({
		mutationFn: (data: storeServiceType) => uploadStoreServices(data),
		onSuccess: async (data) => {
			// console.log("🎯 [SERVICE HOOK] onSuccess called with data:", JSON.stringify(data, null, 2));

			if (data?.success) {
				// Check if images are in response (but don't block if they're not - API might not return them)
				// const serviceData = data?.data?.service || data?.data;
				// const imagesCount = serviceData?.images?.length || 0;


				// Only log a warning if images aren't in response, but don't block success flow
				// The API might successfully upload images but not include them in the response
				// We trust the API response success status and message
				// if (serviceData && (!serviceData.images || serviceData.images.length === 0)) {
				// 	console.warn("⚠️ [SERVICE HOOK] Images not found in response, but service was created successfully.");
				// 	console.warn("⚠️ [SERVICE HOOK] This may be normal if the API doesn't return images in the response.");
				// 	// Don't block success flow - trust the API success response
				// } else {
				// 	console.log("✅ [SERVICE HOOK] Images confirmed in response");
				// }

				dispatch(setState({ key: "selectedProductImages", value: null }));

				// Invalidate and refetch all services queries (with or without storeId)
				queryClient.invalidateQueries({ queryKey: ["storesServices"], exact: false });
				queryClient.refetchQueries({ queryKey: ["storesServices"], exact: false });
				// Invalidate and refetch store detail queries (used by customer view - UsersProfile)
				// Use exact: false to match all storeId and search variations
				queryClient.invalidateQueries({ queryKey: ["storeDetail"], exact: false });
				queryClient.refetchQueries({ queryKey: ["storeDetail"], exact: false });
				// Invalidate and refetch store items queries (used by ItemSection)
				// Use exact: false to match all storeId variations
				queryClient.invalidateQueries({ queryKey: ["storesItems"], exact: false });
				queryClient.refetchQueries({ queryKey: ["storesItems"], exact: false });

				// Clear complementary items BEFORE navigation to ensure they're cleared
				await conditionalRemove("extras");
				await conditionalRemove("complementaryItem");
				await conditionalRemove("categoryData");
				await conditionalRemove("servicePackages");

				// Go back one step instead of showing success page
				router.back();

				showToast("success", "service sucessfully added to store");
			}
		},
		onError: (error: any) => {
			handleError(error);
		},
	});
	return { addServices, isAddingServices };
};

export default useCreateServices;

import { apiCall, handleError } from "@/helpers/utils/request";
import showToast from "@/helpers/utils/showToast";
import { removeAllStoreData } from "@/helpers/utils/storage";
import { setState as setStoreState } from "@/redux/reducers/storeSlice";
import { setState } from "@/redux/reducers/userSlice";
import { RootState } from "@/redux/store";
import { storeProductType, uploadStoreProducts } from "@/services/storeServices";
import { conditionalRemove } from "@/utils/helpers";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { useDispatch, useSelector } from "react-redux";

type payload = {
	name: string;
	description: string;
	logo_image_id: string;
	banner_image_id: string;
	contact_email: string;
	store_type: string;
	location: string[];
	address: string;
	latitude: number | undefined;
	longitude: number | undefined;
};
interface categoryType {
	storeId: string;
	category_ids: number[];
}
type RemoveImagesVariables = {
	image_ids: string[];
	product_id: string;
	store_id: string;
};
interface editType {
	data: any;
	id: string;
}
export type PartialPayload = Partial<payload>;

export function useGetStoreById(id: string) {
	return useQuery({
		queryKey: ["stores", id],
		queryFn: () => apiCall(`/stores/${id}`, "GET"),
		refetchOnWindowFocus: false,
		staleTime: 1000 * 60 * 10,
		gcTime: 1000 * 60 * 60,
	});
}
export const useStore = () => {
	const dispatch = useDispatch();
	const { userInfo } = useSelector((state: RootState) => state.user);
	const queryClient = useQueryClient();

	const { data: storeGroups, isPending: isgettingGroups } = useQuery({
		queryKey: ["storesGroups"],
		queryFn: () => apiCall("/groups", "GET"),
		refetchOnWindowFocus: false,
		staleTime: 1000 * 60 * 60,

		gcTime: 1000 * 60 * 60,
	});

	const { mutate: createStore, isPending } = useMutation({
		mutationFn: (data: payload) => apiCall("/stores", "POST", data),
		onSuccess: async (data) => {
			if (data?.success) {
				await removeAllStoreData();

				// Clear previous store's product/service data from Redux
				dispatch(setStoreState({ key: "productDatas", value: null }));
				dispatch(setStoreState({ key: "selectedProductImages", value: null }));
				dispatch(setStoreState({ key: "storeFormData", value: null }));
				dispatch(setStoreState({ key: "storeCategories", value: null }));

				// Update store info with new store data
				dispatch(setState({ key: "storeInfo", value: data.data }));
				dispatch(
					setState({
						key: "userInfo",
						value: {
							...userInfo,
							store_id: data.data.id,
							store_name: data.data.name,
						},
					})
				);

				// Invalidate all product and service queries to fetch new store's data
				queryClient.invalidateQueries({ queryKey: ["storesProducts"] });
				queryClient.invalidateQueries({ queryKey: ["storesServices"] });
				queryClient.invalidateQueries({ queryKey: ["stores"] });

				router.dismissAll();
				router.push("/VendorsProfile");
			}
		},
		onError: (error: any) => {
			console.error("Store creation error:", error);
			handleError(error);
		},
	});

	const { mutate: addProducts, isPending: isAddingProducts } = useMutation({
		mutationFn: (data: storeProductType) => uploadStoreProducts(data),
		onSuccess: async (data) => {
			
			// console.log("🎯 [PRODUCT HOOK] onSuccess called with data:", JSON.stringify(data, null, 2));

		if (data?.success) {
			// Check if images are in response (but don't block if they're not - API might not return them)
			// const productData = data?.data?.product || data?.data;
			// const imagesCount = productData?.images?.length || 0;

			// console.log("🔍 [PRODUCT HOOK] Verifying product creation:", {
			// 	productId: productData?.id,
			// 	productName: productData?.product_name || productData?.name,
			// 	imagesCount,
			// 	hasImages: imagesCount > 0,
			// });

			// Only log a warning if images aren't in response, but don't block success flow
			// The API might successfully upload images but not include them in the response
			// We trust the API response success status and message
			// if (productData && (!productData.images || productData.images.length === 0)) {
			// 	console.warn("⚠️ [PRODUCT HOOK] Images not found in response, but product was created successfully.");
			// 	console.warn("⚠️ [PRODUCT HOOK] This may be normal if the API doesn't return images in the response.");
			// 	// Don't block success flow - trust the API success response
			// } else {
			// 	console.log("✅ [PRODUCT HOOK] Images confirmed in response");
			// }

			queryClient.invalidateQueries({ queryKey: ["storesProducts"], exact: false });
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

				// Go back one step instead of showing success page
				router.back();
				dispatch(
					setStoreState({
						key: "selectedProductImages",
						value: null,
					})
				);
				dispatch(
					setStoreState({
						key: "storeFormData",
						value: null,
					})
				);
				showToast("success", "Product sucessfully added to store");
			}
		},
		onError: (error: any) => {
			handleError(error);
		},
	});
	const { mutate: updateProducts, isPending: isUpdatingProducts } = useMutation({
		mutationFn: (data: storeProductType) => uploadStoreProducts(data),
		onSuccess: async (data) => {
			if (data?.success) {
				queryClient.invalidateQueries({ queryKey: ["storesProducts"] });

				// Clear complementary items BEFORE navigation to ensure they're cleared
				await conditionalRemove("extras");
				await conditionalRemove("complementaryItem");

				router.replace("/(account)/VendorsProfile");
				dispatch(
					setStoreState({
						key: "selectedProductImages",
						value: [],
					})
				);

				dispatch(
					setStoreState({
						key: "productDatas",
						value: null,
					})
				);
				dispatch(
					setStoreState({
						key: "storeFormData",
						value: null,
					})
				);
				showToast("success", "Product sucesffully updated ");
			}
		},
		onError: (error: any) => {
			handleError(error);
			throw error;
		},
	});
	const { mutate: updateStoreCategory, isPending: isUpdatingStoreCategory } = useMutation({
		mutationFn: ({ storeId, category_ids }: categoryType) => apiCall(`/stores/${storeId}`, "PUT", { category_ids }),
		onSuccess: async (data) => {
			if (data?.success) {
				dispatch(
					setState({
						key: "storeInfo",
						value: data.data,
					})
				);
				showToast("success", "Category sucesfully updated ");
			}
		},
		onError: (error: any) => {
			console.error("error:", error);
			showToast("error", error?.message || "Failed to update category");
			throw error;
		},
	});

	const { mutate: deleteProductImage, isPending: isDeletingProductsImage } = useMutation({
		mutationFn: ({ image_ids, product_id, store_id }: RemoveImagesVariables) =>
			apiCall(`/products/${product_id}/images?store_id=${store_id}`, "DELETE", { image_ids }),
		onSuccess: (data) => {
			if (data?.success) {
				dispatch(setStoreState({ key: "selectedProductImages", value: [] }));
			}
		},
		onError: (error: any) => {
			console.error("error:", error);
			handleError(error);
			throw error;
		},
	});
	const { mutate: deleteProducts, isPending: isDeletingProducts } = useMutation({
		mutationFn: (id: any) => apiCall(`/products/${id}`, "DELETE", id),
		onSuccess: (data) => {
			if (data?.success) {
				// Invalidate both storesProducts and storesItems queries
				// storesItems is used in ItemSection to show items grouped by category
				queryClient.invalidateQueries({ queryKey: ["storesProducts"], exact: false });
				queryClient.invalidateQueries({ queryKey: ["storesItems"], exact: false });

				showToast("success", "Product sucessfully deleted ");
			}
		},
		onError: (error: any) => {
			console.error("error:", error);
			showToast("error", error?.message || "Failed to delete product");
			throw error;
		},
	});
	const { mutate: deleteItem, isPending: isDeletingItem } = useMutation({
		mutationFn: (id: string) => apiCall(`/items/${id}`, "DELETE", id),
		onSuccess: (data) => {
			if (data?.success) {
				queryClient.invalidateQueries({ queryKey: ["storesItems"] });

				showToast("success", "item sucessfully deleted ");
			}
		},
		onError: (error: any) => {
			console.error("error:", error);
			showToast("error", error?.message || "Failed to delete product");
			throw error;
		},
	});
	const { mutate: deleteProductCategory, isPending: isDeletingProductCategory } = useMutation({
		mutationFn: (id: string) => apiCall(`/user-categories/${id}`, "DELETE", id),
		onSuccess: (data) => {
			if (data?.success) {
				queryClient.invalidateQueries({ queryKey: ["productCategory"] });
				showToast("success", "Category sucessfully deleted ");
			}
		},
		onError: (error: any) => {
			console.error("error:", error);
			showToast("error", error?.message || "Failed to delete category");
			handleError(error);
			throw error;
		},
	});
	const { mutate: deleteGroupItem, isPending: isDeletingGroupItem } = useMutation({
		mutationFn: (id: string) => apiCall(`/groups/${id}`, "DELETE"),
		onSuccess: (data) => {
			if (data?.success) {
				queryClient.invalidateQueries({ queryKey: ["storesGroups"] });

				showToast("success", "Group sucesffully deleted ");
			}
		},
		onError: (error: any) => {
			console.error("error:", error);
			handleError(error);
			throw error;
		},
	});

	const { mutate: editGroupItem, isPending: isEditingGroupItem } = useMutation({
		mutationFn: (data: editType) => apiCall(`/groups/${data.id}`, "PUT", data.data),
		onSuccess: (data) => {
			if (data?.success) {
				queryClient.invalidateQueries({ queryKey: ["storesGroups"] });
				router.back();
				showToast("success", "Group sucesffully edited ");
			}
		},
		onError: (error: any) => {
			console.error("error:", error);
			handleError(error);
			throw error;
		},
	});

	const { mutate: updateStore, isPending: isUpdating } = useMutation({
		mutationFn: ({ id, data }: { id: string | undefined; data: PartialPayload }) => apiCall(`/stores/${id}`, "PUT", data),
		onSuccess: (data, variables) => {
			if (data?.success) {
				// const oldStoreInfo = store.getState().user.storeInfo;
				const newStoreInfo = data.data;
				// const storeTypeChanged =
				//   oldStoreInfo?.store_type !== newStoreInfo?.store_type;

				// Invalidate all store-related queries
				queryClient.invalidateQueries({ queryKey: ["stores", variables.id] });
				queryClient.invalidateQueries({ queryKey: ["stores"] });
				queryClient.invalidateQueries({ queryKey: ["storesProducts"] });
				queryClient.invalidateQueries({ queryKey: ["storesServices"] });

				// Update store info in Redux
				dispatch(setState({ key: "storeInfo", value: newStoreInfo }));

				// If store type changed, clear product/service specific state
				// if (storeTypeChanged) {
				//   // Clear selected product images (from storeSlice, not userSlice)
				//   dispatch(
				//     setStoreState({ key: "selectedProductImages", value: null })
				//   );
				//   // Clear product data
				//   dispatch(setStoreState({ key: "productDatas", value: null }));
				//   // Clear store form data
				//   dispatch(setStoreState({ key: "storeFormData", value: null }));

				//   // Clear all cached queries for products/services
				//   queryClient.removeQueries({ queryKey: ["storesProducts"] });
				//   queryClient.removeQueries({ queryKey: ["storesServices"] });

				//   console.log(
				//     `🔄 Store type changed from ${oldStoreInfo?.store_type} to ${newStoreInfo?.store_type}`
				//   );
				// }

				showToast(
					"success",

					"Store updated successfully"
				);
			}
		},

		onError: (error: any) => {
			console.error("Store update error:", error);
			handleError(error);
		},
	});
	const { mutate: updateStoreReview, isPending: isUpdatingStoreReview } = useMutation({
		mutationFn: (data: { store_id: string; review_text: string; rating: number; review_type?: "order" | "call" }) => {
			// According to API docs: POST /v1/stores/{store_id}/reviews
			// Body should be: { store_id, rating, review_text, review_type }
			const payload = {
				store_id: data.store_id,
				rating: data.rating,
				review_text: data.review_text,
				review_type: data.review_type || "order", // Default to "order" for backwards compatibility
			};
			return apiCall(`/stores/${data.store_id}/reviews`, "POST", payload);
		},
		onSuccess: (data) => {
			if (data?.success) {
				router.dismissAll();
				router.push("/(tabs)/Home");
				// Invalidate store reviews queries to refresh the data
				queryClient.invalidateQueries({ queryKey: ["storeReviews"] });
				queryClient.invalidateQueries({ queryKey: ["stores", data.data?.store_id] });
				showToast("success", "Your Review has been updated");
			}
		},
		onError: (error: any) => {
			console.error("Store review update error:", error);
			handleError(error);
		},
	});
	const { mutate: createStoreItem, isPending: isCreatingItem } = useMutation({
		mutationFn: (data: any) => apiCall(`/items`, "POST", data),
		onSuccess: (data) => {
			if (data?.success) {
				queryClient.invalidateQueries({ queryKey: ["storesItems"] });
				dispatch(setState({ key: "newItemUnsavedChnages", value: null }));
				router.replace("/(product)/NewExtraGroup");
			}
			showToast("success", "Item sucesfully created");
		},
		onError: (error: any) => {
			console.error("Store update error:", error);
			showToast("error", error?.message || "Failed to update store");
		},
	});
	const { mutate: createGroupItem, isPending: isCreatingGroupItem } = useMutation({
		mutationFn: (data: any) => apiCall(`/groups`, "POST", data),
		onSuccess: async (data) => {
			if (data?.success) {
				queryClient.invalidateQueries({ queryKey: ["storesGroups"] });
				dispatch(setState({ key: "NewGroupUnsavedChnages", value: "" }));
				// Clear additional items when group is created
				await conditionalRemove("extras");
				await conditionalRemove("complementaryItem");
				router.back();
			}
			showToast("success", "Group sucesfully created");
		},
		onError: (error: any) => {
			console.error("Store update error:", error);
			handleError(error);
		},
	});

	return {
		createStore,
		createStoreItem,
		createGroupItem,
		deleteItem,
		deleteProducts,
		updateStoreCategory,
		updateProducts,
		editGroupItem,
		isEditingGroupItem,
		storeGroups,
		isDeletingItem,
		deleteProductCategory,
		deleteGroupItem,
		isDeletingGroupItem,
		isPending,
		updateStore,
		updateStoreReview,
		isUpdatingStoreReview,
		isCreatingGroupItem,
		isUpdating,
		isCreatingItem,
		isUpdatingProducts,
		deleteProductImage,
		isUpdatingStoreCategory,
		isDeletingProductsImage,
		isDeletingProducts,
		isgettingGroups,
		isDeletingProductCategory,
		addProducts,
		isAddingProducts,
	};
};

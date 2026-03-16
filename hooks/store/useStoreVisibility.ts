import { apiCall, handleError } from "@/helpers/utils/request";
import showToast from "@/helpers/utils/showToast";
import { useMutation, useQueryClient } from "@tanstack/react-query";

interface ToggleStoreVisibilityResponse {
	success: boolean;
	data: {
		id: string;
		name: string;
		is_hidden: boolean;
		[key: string]: any;
	};
	message: string;
}

export const useToggleStoreVisibility = () => {
	const queryClient = useQueryClient();

	const { mutate: toggleVisibility, isPending: isToggling } = useMutation({
		mutationFn: async ({ storeId, isHidden }: { storeId: string; isHidden: boolean }) => {
			const response = await apiCall<ToggleStoreVisibilityResponse>(
				`/stores/${storeId}/visibility`,
				"PUT",
				{ is_hidden: isHidden }
			);
			if (!response || !response.success) {
				throw new Error(response?.message || "Failed to update store visibility");
			}
			return response;
		},
		onSuccess: (data) => {
			if (data?.success) {
				showToast("success", data.message || "Store visibility updated successfully");
				// Invalidate store queries to refresh store data
				queryClient.invalidateQueries({ queryKey: ["stores"] });
				queryClient.invalidateQueries({ queryKey: ["storeInfo"] });
			}
		},
		onError: (error: any) => {
			handleError(error);
		},
	});

	return {
		toggleVisibility,
		isToggling,
	};
};


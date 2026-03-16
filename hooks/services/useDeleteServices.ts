import { apiCall, handleError } from "@/helpers/utils/request";
import showToast from "@/helpers/utils/showToast";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const useDeleteServices = () => {
	const queryClient = useQueryClient();
	const { mutate: deleteServices, isPending: isDeletingServices } = useMutation({
		mutationFn: (id: string) => apiCall(`/services/${id}`, "DELETE", id),
		onSuccess: (data) => {
			if (data?.success) {
				// Invalidate all services queries (with or without storeId)
				queryClient.invalidateQueries({ queryKey: ["storesServices"], exact: false });
				// Also invalidate storesItems since services are shown in ItemSection
				queryClient.invalidateQueries({ queryKey: ["storesItems"], exact: false });

				showToast("success", "Service successfully deleted ");
			}
		},
		onError: (error: any) => {
			console.error("error:", error);
			handleError(error);
			throw error;
		},
	});
	return { deleteServices, isDeletingServices };
};

export default useDeleteServices;

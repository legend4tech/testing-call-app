import { apiCall, handleError } from "@/helpers/utils/request";
import showToast from "@/helpers/utils/showToast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export interface RoutingRule {
	owner: boolean;
	team_member_ids: string[];
}

export interface CallRoutingSettings {
	store_id: string;
	routing_rules: {
		ready_to_buy?: RoutingRule;
		enquiry?: RoutingRule;
		browsing_inquiry?: RoutingRule;
	};
}

export interface UpdateCallRoutingPayload {
	store_id: string;
	routing_rules: {
		ready_to_buy?: RoutingRule;
		enquiry?: RoutingRule;
		browsing_inquiry?: RoutingRule;
	};
}

interface CallRoutingResponse {
	success: boolean;
	data: CallRoutingSettings;
	message: string;
}

export const useGetCallRouting = (storeId: string | undefined) => {
	return useQuery({
		queryKey: ["callRouting", storeId],
		queryFn: async () => {
			if (!storeId) {
				throw new Error("Store ID is required");
			}

			const response = await apiCall<CallRoutingSettings>(`/call-settings/routing?store_id=${storeId}`, "GET");

			if (!response || !response.success) {
				throw new Error(response?.message || "Failed to fetch call routing settings");
			}

			return response.data;
		},
		enabled: !!storeId,
		refetchOnWindowFocus: false,
		retry: 1,
	});
};

export const useUpdateCallRouting = (onSuccessCallback?: () => void) => {
	const queryClient = useQueryClient();

	const { mutate: updateCallRouting, isPending: isUpdatingRouting } = useMutation({
		mutationFn: async (data: UpdateCallRoutingPayload) => {
			const response = await apiCall<CallRoutingResponse>(`/call-settings/routing`, "PUT", data);
			if (!response || !response.success) {
				throw new Error(response?.message || "Failed to update call routing settings");
			}
			return response;
		},
		onSuccess: (data) => {
			if (data?.success) {
				showToast("success", data.message || "Call routing settings updated successfully");
				queryClient.invalidateQueries({ queryKey: ["callRouting"] });
				if (onSuccessCallback) {
					onSuccessCallback();
				}
			}
		},
		onError: (error: any) => {
			handleError(error);
		},
	});

	return {
		updateCallRouting,
		isUpdatingRouting,
	};
};

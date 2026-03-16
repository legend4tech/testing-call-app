import { apiCall, handleError } from "@/helpers/utils/request";
import showToast from "@/helpers/utils/showToast";
import { setState } from "@/redux/reducers/userSlice";
import { store } from "@/redux/store";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export interface ScheduleSlot {
	id?: string;
	day_of_week: string;
	start_time: string;
	end_time: string;
}

export interface StoreHoursData {
	id?: string;
	store_id?: string;
	hours_enabled: boolean;
	timezone?: string;
	auto_close_chats?: boolean;
	schedule_slots?: ScheduleSlot[];
}

export interface UpdateStoreHoursPayload {
	hours_enabled?: boolean;
	timezone?: string;
	auto_close_chats?: boolean;
	schedule_slots?: Omit<ScheduleSlot, "id">[];
}

interface StoreHoursResponse {
	success: boolean;
	data: StoreHoursData;
	message: string;
}

export const useGetStoreHours = (storeId: string | undefined) => {
	return useQuery({
		queryKey: ["storeHours", storeId],
		queryFn: async () => {
			if (!storeId) {
				throw new Error("Store ID is required");
			}

			const response = await apiCall<StoreHoursData>(`/stores/${storeId}/hours`, "GET");

			if (!response || !response.success) {
				throw new Error(response?.message || "Failed to fetch store hours");
			}

			return response.data || null;
		},
		enabled: !!storeId,
		refetchOnWindowFocus: false,
		retry: 1,
	});
};

export const useUpdateStoreHours = (onSuccessCallback?: () => void) => {
	const queryClient = useQueryClient();

	const { mutate: updateStoreHours, isPending: isUpdatingHours } = useMutation({
		mutationFn: async ({ storeId, data }: { storeId: string; data: UpdateStoreHoursPayload }) => {
			const response = await apiCall<StoreHoursResponse>(`/stores/${storeId}/hours`, "PUT", data);
			if (!response || !response.success) {
				throw new Error(response?.message || "Failed to update store hours");
			}
			return response;
		},
		onSuccess: (data, variables) => {
			if (data?.success) {
				showToast("success", data.message || "Business hours updated successfully");
				queryClient.invalidateQueries({ queryKey: ["storeHours", variables.storeId] });
				// Update Redux storeInfo with new opening_hours so SeeMore displays immediately
				const currentStoreInfo = store.getState().user.storeInfo;
				if (currentStoreInfo?.id === variables.storeId && data?.data) {
					store.dispatch(
						setState({
							key: "storeInfo",
							value: {
								...currentStoreInfo,
								opening_hours: {
									...(currentStoreInfo?.opening_hours || {}),
									...data.data,
									schedule_slots: data.data.schedule_slots || [],
								},
							},
						})
					);
				}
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
		updateStoreHours,
		isUpdatingHours,
	};
};

import { apiCall, handleError } from "@/helpers/utils/request";
import showToast from "@/helpers/utils/showToast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export interface CallScheduleSlot {
	id?: string;
	day_of_week: string;
	start_time: string;
	end_time: string;
}

export interface CallSettingsData {
	id?: string;
	user_id?: string;
	queue_enabled?: boolean;
	availability_mode?: string;
	calls_muted?: boolean;
	call_waiting_enabled?: boolean;
	max_queue_size?: number;
	queue_timeout_seconds?: number;
	schedule_slots?: CallScheduleSlot[];
	created_at?: string;
	updated_at?: string;
}

export interface UpdateCallSettingsPayload {
	queue_enabled?: boolean;
	availability_mode?: string;
	calls_muted?: boolean;
	call_waiting_enabled?: boolean;
	max_queue_size?: number;
	queue_timeout_seconds?: number;
	schedule_slots?: Omit<CallScheduleSlot, "id">[];
}

interface CallSettingsResponse {
	success: boolean;
	data: CallSettingsData | null;
	message: string;
}

export const useGetCallSettings = () => {
	return useQuery({
		queryKey: ["callSettings"],
		queryFn: async () => {
			const response = await apiCall<CallSettingsData>(`/call-settings`, "GET");

			if (!response || !response.success) {
				throw new Error(response?.message || "Failed to fetch call settings");
			}
			// console.log("callSettings", JSON.stringify(response.data, null, 2));
			return response.data || null;
		},
		refetchOnWindowFocus: false,
		retry: 1,
	});
};

export const useUpdateCallSettings = (onSuccessCallback?: () => void) => {
	const queryClient = useQueryClient();

	const { mutate: updateCallSettings, isPending: isUpdatingSettings } = useMutation({
		mutationFn: async (data: UpdateCallSettingsPayload) => {
			const response = await apiCall<CallSettingsResponse>(`/call-settings`, "PUT", data);
			if (!response || !response.success) {
				throw new Error(response?.message || "Failed to update call settings");
			}
			return response;
		},
		onSuccess: (data) => {
			if (data?.success) {
				showToast("success", data.message || "Call settings updated successfully");
				queryClient.invalidateQueries({ queryKey: ["callSettings"] });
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
		updateCallSettings,
		isUpdatingSettings,
	};
};

export const useToggleCallMute = () => {
	const queryClient = useQueryClient();

	const { mutate: toggleMute, isPending: isTogglingMute } = useMutation({
		mutationFn: async (muted: boolean) => {
			const response = await apiCall<CallSettingsResponse>(`/call-settings/mute`, "PUT", { muted });
			if (!response || !response.success) {
				throw new Error(response?.message || "Failed to toggle call mute");
			}
			return response;
		},
		onSuccess: (data) => {
			if (data?.success) {
				const isMuted = (data.data as CallSettingsData | null)?.calls_muted || false;
				showToast("success", data.message || (isMuted ? "Calls muted successfully" : "Calls unmuted successfully"));
				queryClient.invalidateQueries({ queryKey: ["callSettings"] });
			}
		},
		onError: (error: any) => {
			handleError(error);
		},
	});

	return {
		toggleMute,
		isTogglingMute,
	};
};

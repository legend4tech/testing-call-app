import { apiCall, handleError } from "@/helpers/utils/request";
import showToast from "@/helpers/utils/showToast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { AddTeamMemberPayload, DeleteTeamMemberPayload, TeamMember, UpdateTeamMemberPermissionsPayload } from "@/helpers/types/store/store.types";

interface TeamMembersResponse {
	members: TeamMember[];
	total_count: number;
}

interface TeamMemberResponse {
	member: TeamMember;
}

export const useGetTeamMembers = (storeId: string | undefined) => {
	return useQuery({
		queryKey: ["teamMembers", storeId],
		queryFn: async () => {
			if (!storeId) {
				throw new Error("Store ID is required");
			}

			// console.log("🔍 Fetching team members for store:", storeId);
			const response = await apiCall<TeamMembersResponse>(`/team/members?store_id=${storeId}`, "GET");

			// console.log("📦 API Response:", JSON.stringify(response, null, 2));

			if (!response || !response.success) {
				throw new Error(response?.message || "Failed to fetch team members");
			}

			// API returns: { success: true, data: { members: [...], total_count: number } }
			// Transform to: { success: true, data: [...], total_count: number }
			const members = response?.data?.members || [];
			const totalCount = response?.data?.total_count || 0;

			// console.log("✅ Parsed members:", members.length, "members");

			return {
				...response,
				data: members,
				total_count: totalCount,
			};
		},
		enabled: !!storeId,
		refetchOnWindowFocus: false,
		retry: 1,
	});
};

export const useAddTeamMember = (onSuccessCallback?: () => void) => {
	const queryClient = useQueryClient();

	const { mutate: addTeamMember, isPending: isAddingMember } = useMutation({
		mutationFn: (data: AddTeamMemberPayload) => apiCall<TeamMemberResponse>("/team/members", "POST", data),
		onSuccess: (data) => {
			if (data?.success) {
				showToast("success", data.message || "Team member added successfully");
				queryClient.invalidateQueries({ queryKey: ["teamMembers"] });
				// Call the callback before navigating back
				if (onSuccessCallback) {
					onSuccessCallback();
				}
				router.back();
			}
		},
		onError: (error: any) => {
			handleError(error);
		},
	});

	return {
		addTeamMember,
		isAddingMember,
	};
};

export const useUpdateTeamMemberPermissions = (onSuccessCallback?: () => void) => {
	const queryClient = useQueryClient();

	const { mutate: updatePermissions, isPending: isUpdatingPermissions } = useMutation({
		mutationFn: (data: UpdateTeamMemberPermissionsPayload) => apiCall<TeamMemberResponse>("/team/permissions", "PUT", data),
		onSuccess: (data) => {
			if (data?.success) {
				showToast("success", data.message || "Permissions updated successfully");
				queryClient.invalidateQueries({ queryKey: ["teamMembers"] });
				onSuccessCallback?.();
			}
		},
		onError: (error: any) => {
			handleError(error);
		},
	});

	return {
		updatePermissions,
		isUpdatingPermissions,
	};
};

export const useDeleteTeamMember = () => {
	const queryClient = useQueryClient();

	const { mutate: deleteTeamMember, isPending: isDeletingMember } = useMutation({
		mutationFn: (data: DeleteTeamMemberPayload) => apiCall("/team/members", "DELETE", data),
		onSuccess: (data) => {
			if (data?.success) {
				showToast("success", data.message || "Team member removed successfully");
				queryClient.invalidateQueries({ queryKey: ["teamMembers"] });
			}
		},
		onError: (error: any) => {
			handleError(error);
		},
	});

	return {
		deleteTeamMember,
		isDeletingMember,
	};
};

// Legacy hook for backward compatibility
export const useStoreTeam = () => {
	const { addTeamMember, isAddingMember } = useAddTeamMember();

	return {
		sendInvitation: addTeamMember,
		isSendingInvitation: isAddingMember,
	};
};

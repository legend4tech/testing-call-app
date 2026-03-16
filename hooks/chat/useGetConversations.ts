import { ConversationDto } from "@/helpers/types/chats/chat.type";
import { apiCall } from "@/helpers/utils/request";
import { RootState } from "@/redux/store";
import { chatDB } from "@/services/database/chatDatabase";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { useSelector } from "react-redux";

interface ConversationsResponse {
	conversations?: ConversationDto[];
	total_count?: number;
}

const useGetConversations = () => {
	const userInfo = useSelector((state: RootState) => state.user.userInfo);
	const userId = userInfo?.id || "";
	const hasSyncedRef = useRef(false); // Track if we've synced from API

	// Query that ONLY loads from SQLite
	const { data, isPending, error, refetch } = useQuery({
		queryKey: ["conversations"],
		queryFn: async () => {
			try {
				// ALWAYS load from SQLite only
				await chatDB.initialize();
				const localConversations = await chatDB.getConversations(userId);
				return localConversations;
			} catch (initError) {
				console.error("❌ Failed to initialize database in useGetConversations:", initError);
				// Return empty array instead of crashing
				return [];
			}
		},
		enabled: !!userId,
		staleTime: 0, // Always consider stale to allow refetch
		gcTime: 1000 * 60 * 60 * 24, // Keep in cache for 24 hours
		refetchOnMount: true, // Refetch from SQLite on mount
		refetchOnWindowFocus: false,
		refetchOnReconnect: false,
		retry: 2, // Retry up to 2 times on failure
		retryDelay: 1000, // Wait 1 second between retries
	});

	// Background sync from API (ALWAYS sync to get latest conversation previews)
	useEffect(() => {
		if (!userId || hasSyncedRef.current) return;

		const syncFromAPI = async () => {
			try {
				await chatDB.initialize();

				const response = await apiCall<ConversationsResponse | ConversationDto[]>("/chat/conversations", "GET");
				let serverConversations: ConversationDto[] = [];

				if (response?.data) {
					// Handle both response formats: array or object with conversations property
					if (Array.isArray(response.data)) {
						serverConversations = response.data;
					} else if (response.data.conversations && Array.isArray(response.data.conversations)) {
						serverConversations = response.data.conversations;
					}
				}

				if (serverConversations.length > 0) {
					// Get existing local conversations for comparison
					const localConversations = await chatDB.getConversations(userId);
					const localConvMap = new Map(localConversations.map(c => [c.id, c]));

					let updatedCount = 0;
					// Update/save conversations from server
					for (const serverConv of serverConversations) {
						const localConv = localConvMap.get(serverConv.id);
						
						// Always update if server has newer data (check last_message_at)
						const serverTime = new Date(serverConv.last_message_at || serverConv.updated_at || 0).getTime();
						const localTime = localConv ? new Date(localConv.last_message_at || localConv.updated_at || 0).getTime() : 0;
						
						if (!localConv || serverTime > localTime) {
							// Preserve local unread_count if it's higher (user might have received messages via WebSocket)
							const mergedConv = {
								...serverConv,
								unread_count: Math.max(serverConv.unread_count || 0, localConv?.unread_count || 0),
							};
							await chatDB.saveConversation(mergedConv, userId);
							updatedCount++;
						}
					}

					if (updatedCount > 0) {
						// Refetch from SQLite to update UI
						refetch();
					}
				}

				hasSyncedRef.current = true;
			} catch (err) {
				console.error("❌ Failed to sync conversations from API:", err);
				hasSyncedRef.current = true; // Don't retry on error
			}
		};

		syncFromAPI();
	}, [userId, refetch]);

	// Reset sync flag when user changes
	useEffect(() => {
		hasSyncedRef.current = false;
	}, [userId]);

	return {
		conversations: data || [],
		isPending: false, // Never show loading - SQLite is instant
		error,
		refetch, // Refetch from SQLite
	};
};

export default useGetConversations;

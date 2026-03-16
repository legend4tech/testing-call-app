import Typography from "@/components/formatting/Typography";
import { IncomingCallIcon } from "@/components/icons/IncomingCallIcon";
import { MissedCallIcon } from "@/components/icons/MissedCallIcon";
import { OutgoingCallIcon } from "@/components/icons/OutgoingCallIcon";
import { Colors } from "@/constants/Colors";
import images from "@/constants/images";
import showToast from "@/helpers/utils/showToast";
import useGetConversations from "@/hooks/chat/useGetConversations";
import { useCallLogs } from "@/hooks/useCallLogs";
import { RootState } from "@/redux/store";
import { router } from "expo-router";
import React, { useCallback } from "react";
import { ActivityIndicator, FlatList, Image, TouchableOpacity, Text, View } from "react-native";
import { useSelector } from "react-redux";
import { CallIcon } from "../icons/CallIcon";
import { ChatSvg } from "../icons/Chat";

interface CallLogsListProps {
	emptyState?: React.ReactNode;
	limit?: number; // Optional limit for number of items to display
	onHasMore?: (hasMore: boolean) => void; // Callback to notify parent if there are more items
	filterType?: "all" | "missed" | "incoming" | "outgoing"; // Filter by call type
}

export const CallLogsList: React.FC<CallLogsListProps> = ({ emptyState, limit, onHasMore, filterType = "all" }) => {
	const { callLogs, isLoading, refreshLogs } = useCallLogs();
	const { conversations } = useGetConversations();

	// Filter call logs by type
	const filteredLogs = React.useMemo(() => {
		if (filterType === "all") {
			return callLogs;
		} else if (filterType === "missed") {
			// Missed calls: use call_status if available, otherwise fallback to duration check
			return callLogs.filter(
				(log) =>
					log.call_status === "missed" ||
					log.call_status === "timeout" ||
					log.call_status === "declined" ||
					(log.call_type === "incoming" && (!log.call_duration || log.call_duration === 0))
			);
		} else if (filterType === "incoming") {
			return callLogs.filter((log) => log.call_type === "incoming");
		} else if (filterType === "outgoing") {
			return callLogs.filter((log) => log.call_type === "outgoing");
		}
		return callLogs;
	}, [callLogs, filterType]);

	// Helper function to get date string (YYYY-MM-DD) from timestamp
	const getDateString = (timestamp: number): string => {
		const date = new Date(timestamp);
		return date.toISOString().split("T")[0];
	};

	// Helper function to format date for display
	const getDateLabel = (dateString: string): string => {
		const date = new Date(dateString);
		return date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
	};

	// Group consecutive calls to the same participant (WhatsApp-style grouping)
	interface GroupedCallLog {
		type: "single" | "group";
		participant_id: string;
		participant_name: string;
		participant_full_name?: string;
		participant_image_url?: string;
		call_type: "incoming" | "outgoing";
		call_status?: "answered" | "missed" | "declined" | "timeout";
		items: typeof filteredLogs; // Array of call logs in the group
		latestTimestamp: number; // Most recent call timestamp in the group
		count: number; // Number of calls in the group
	}

	interface DateGroup {
		date: string; // YYYY-MM-DD
		dateLabel: string; // "Today", "Yesterday", or formatted date
		outgoingCount: number;
		incomingCount: number;
		groups: GroupedCallLog[];
	}

	const groupedLogs = React.useMemo(() => {
		// Group ALL calls by participant and call type (not just consecutive ones)
		// Key format: "participant_id|call_type|call_status_category"
		const participantGroups = new Map<string, typeof filteredLogs>();

		filteredLogs.forEach((log) => {
			const isOutgoing = log.call_type === "outgoing";
			const isMissed =
				log.call_status === "missed" ||
				log.call_status === "timeout" ||
				log.call_status === "declined" ||
				(log.call_type === "incoming" && (!log.call_duration || log.call_duration === 0));

			// Create a key that groups by participant, call type, and status category
			const statusCategory = isMissed ? "missed" : isOutgoing ? "outgoing" : "incoming";
			const groupKey = `${log.participant_id}|${log.call_type}|${statusCategory}`;

			if (!participantGroups.has(groupKey)) {
				participantGroups.set(groupKey, []);
			}
			participantGroups.get(groupKey)!.push(log);
		});

		// Convert grouped calls to GroupedCallLog format
		const groups: GroupedCallLog[] = [];

		participantGroups.forEach((calls, groupKey) => {
			// Sort calls by timestamp (most recent first)
			const sortedCalls = [...calls].sort((a, b) => b.timestamp - a.timestamp);
			const firstCall = sortedCalls[0];

			groups.push({
				type: "group",
				participant_id: firstCall.participant_id,
				participant_name: firstCall.participant_name,
				participant_full_name: firstCall.participant_full_name,
				participant_image_url: firstCall.participant_image_url,
				call_type: firstCall.call_type,
				call_status: firstCall.call_status,
				items: sortedCalls,
				latestTimestamp: sortedCalls[0].timestamp, // Most recent call
				count: sortedCalls.length, // Total count of calls in this group
			});
		});

		// Sort groups by most recent timestamp (descending)
		groups.sort((a, b) => b.latestTimestamp - a.latestTimestamp);

		// Group by date for date headers (optional, but keeping structure)
		const logsByDate = new Map<string, GroupedCallLog[]>();

		groups.forEach((group) => {
			const dateStr = getDateString(group.latestTimestamp);
			if (!logsByDate.has(dateStr)) {
				logsByDate.set(dateStr, []);
			}
			logsByDate.get(dateStr)!.push(group);
		});

		const dateGroups: DateGroup[] = [];
		const sortedDates = Array.from(logsByDate.keys()).sort((a, b) => b.localeCompare(a));

		sortedDates.forEach((dateStr) => {
			dateGroups.push({
				date: dateStr,
				dateLabel: getDateLabel(dateStr),
				outgoingCount: 0,
				incomingCount: 0,
				groups: logsByDate.get(dateStr)!,
			});
		});

		return dateGroups;
	}, [filteredLogs]);

	// Flatten date groups into a single list with date headers
	interface DisplayItem {
		type: "dateHeader" | "callLog";
		dateGroup?: DateGroup;
		callGroup?: GroupedCallLog;
	}

	const displayItems = React.useMemo(() => {
		const items: DisplayItem[] = [];

		groupedLogs.forEach((dateGroup) => {
			// Add all call groups for this date (no date header)
			dateGroup.groups.forEach((callGroup) => {
				items.push({ type: "callLog", callGroup });
			});
		});

		// Apply limit if specified
		if (limit) {
			return items.slice(0, limit);
		}

		return items;
	}, [groupedLogs, limit]);

	const userInfo = useSelector((state: RootState) => state.user.userInfo);

	/**
	 * Determine ID type based on participant ID format (same logic as ChatBoard and BeforeYouCall)
	 * UUID format (contains hyphens) = store_id or callee_id
	 * Integer format = product_id or keyword_id
	 * Default to callee_id for UUIDs (user call)
	 */
	const determineIdType = useCallback((participantId: string): "store_id" | "product_id" | "keyword_id" | "callee_id" => {
		// UUID format (contains hyphens) = store_id or callee_id
		// Example: "fce7dfed-b91e-44ac-a3fa-ebccc6ea3649"
		if (participantId.includes("-") && participantId.length > 30) {
			// Default to callee_id for user calls (most common case from call logs)
			return "callee_id";
		}
		// Integer format = product_id or keyword_id
		// Example: "482", "559"
		else if (/^\d+$/.test(participantId)) {
			// Default to product_id for integers (most common case)
			return "product_id";
		}

		// Default fallback
		return "callee_id";
	}, []);

	/**
	 * Navigate to BeforeYouCall screen to initiate a call
	 * This ensures the questionnaire is shown for store/product/keyword calls
	 */
	const handleCallPress = useCallback(
		(participantId: string) => {
			if (!userInfo?.id) {
				showToast("error", "Please log in to make a call");
				return;
			}

			if (!participantId) {
				showToast("error", "Unable to initiate call: Missing participant information");
				return;
			}

			// Prevent user from calling themselves
			if (participantId === userInfo.id) {
				showToast("error", "Cannot call yourself");
				return;
			}

			// Determine ID type based on participant ID format
			const idType = determineIdType(participantId);

			// Determine source based on ID type
			let source: "store" | "product" | "keyword" | "user" = "user";
			if (idType === "store_id") {
				source = "store";
			} else if (idType === "product_id") {
				source = "product";
			} else if (idType === "keyword_id") {
				source = "keyword";
			} else {
				source = "user";
			}

			// Navigate to BeforeYouCall screen first
			// This will show the questionnaire for store/product/keyword calls
			router.push({
				pathname: "/(buy)/BeforeYouCall",
				params: {
					callee_id: participantId,
					call_type: "audio",
					id_type: idType,
					source: source,
				},
			});
		},
		[userInfo, determineIdType]
	);

	const formatRelativeTime = (timestamp: number): string => {
		const now = new Date();
		const callDate = new Date(timestamp);
		const diffInMs = now.getTime() - callDate.getTime();
		const diffInSeconds = Math.floor(diffInMs / 1000);
		const diffInMinutes = Math.floor(diffInSeconds / 60);
		const diffInHours = Math.floor(diffInMinutes / 60);
		const diffInDays = Math.floor(diffInHours / 24);
		const diffInWeeks = Math.floor(diffInDays / 7);
		const diffInMonths = Math.floor(diffInDays / 30);
		const diffInYears = Math.floor(diffInDays / 365);

		// Check if it's today
		const isToday = callDate.toDateString() === now.toDateString();
		if (isToday) {
			return "Today";
		}

		// Check if it's yesterday
		const yesterday = new Date(now);
		yesterday.setDate(yesterday.getDate() - 1);
		const isYesterday = callDate.toDateString() === yesterday.toDateString();
		if (isYesterday) {
			return "Yesterday";
		}

		// Format based on time difference
		if (diffInYears > 0) {
			return `${diffInYears} ${diffInYears === 1 ? "year" : "years"} ago`;
		} else if (diffInMonths > 0) {
			return `${diffInMonths} ${diffInMonths === 1 ? "month" : "months"} ago`;
		} else if (diffInWeeks > 0) {
			return `${diffInWeeks} ${diffInWeeks === 1 ? "week" : "weeks"} ago`;
		} else if (diffInDays > 0) {
			return `${diffInDays} ${diffInDays === 1 ? "day" : "days"} ago`;
		} else if (diffInHours > 0) {
			return `${diffInHours} ${diffInHours === 1 ? "hour" : "hours"} ago`;
		} else if (diffInMinutes > 0) {
			return `${diffInMinutes} ${diffInMinutes === 1 ? "minute" : "minutes"} ago`;
		} else {
			return "Just now";
		}
	};

	const formatTime = (timestamp: number) => {
		const date = new Date(timestamp);
		const relativeDate = formatRelativeTime(timestamp);

		// Format time as "5.00pm" (with dot, lowercase, no space)
		const hours = date.getHours();
		const minutes = date.getMinutes();
		const ampm = hours >= 12 ? "pm" : "am";
		const displayHours = hours % 12 || 12; // Convert to 12-hour format
		const timeStr = `${displayHours}.${minutes.toString().padStart(2, "0")}${ampm}`;

		// Return day first, then time with bullet separator: "Today • 5.00pm"
		return `${relativeDate} • ${timeStr}`;
	};

	const formatDuration = (seconds?: number) => {
		if (!seconds) return "";
		const mins = Math.floor(seconds / 60);
		const secs = seconds % 60;
		return `${mins}:${secs.toString().padStart(2, "0")}`;
	};

	if (isLoading && displayItems.length === 0) {
		return (
			<View className="p-4 items-center justify-center" style={{ minHeight: 200 }}>
				<ActivityIndicator size="large" color={Colors.white.main} />
				<Typography color={Colors.gray.medium} style={{ marginTop: 10 }}>
					Loading call logs...
				</Typography>
			</View>
		);
	}

	if (displayItems.length === 0) {
		if (emptyState) {
			return <>{emptyState}</>;
		}
		return (
			<View className="p-4 items-center justify-center" style={{ minHeight: 200 }}>
				<Typography color={Colors.gray.medium} size={16}>
					No call logs yet
				</Typography>
				<Typography color={Colors.gray.dark} size={14} style={{ marginTop: 10 }}>
					Your call history will appear here
				</Typography>
			</View>
		);
	}

	return (
		<FlatList
			data={displayItems}
			keyExtractor={(item, index) => {
				return `call-${item.callGroup?.participant_id}-${item.callGroup?.latestTimestamp}-${index}`;
			}}
			onRefresh={refreshLogs}
			scrollEnabled={!limit}
			refreshing={isLoading}
			contentContainerStyle={{ paddingBottom: 20, paddingTop: 0 }}
			renderItem={({ item, index }) => {
				if (item.type === "callLog" && item.callGroup) {
					const group = item.callGroup;
					const imageSource = group.participant_image_url ? { uri: group.participant_image_url } : images.avatar5;

					// Determine if call is missed
					const isMissedCall =
						group.call_status === "missed" ||
						group.call_status === "timeout" ||
						group.call_status === "declined" ||
						(group.call_type === "incoming" && group.items[0] && (!group.items[0].call_duration || group.items[0].call_duration === 0));
					const isOutgoingCall = group.call_type === "outgoing";

					// Get the most recent call for display
					const latestCall = group.items[0]; // Items are already sorted by timestamp DESC

					// Check if this is the last item in the list
					const isLastItem = index === displayItems.length - 1;

					return (
						<TouchableOpacity
							activeOpacity={0.6}
							className="flex-row justify-between items-center py-3"
							onPress={() =>
								router.push({
									pathname: "/(call)/AboutCall",
									params: {
										callLogGroup: JSON.stringify({
											participant_id: group.participant_id,
											participant_name: group.participant_name,
											participant_full_name: group.participant_full_name,
											participant_image_url: group.participant_image_url,
											items: group.items,
										}),
									},
								})
							}
							style={{ borderBottomWidth: isLastItem ? 0 : 1, borderBottomColor: "#1F1F1F" }}>
							<View className="flex-row items-center flex-1" >
								<Image source={imageSource} className="w-14 h-14 rounded-full mr-3" resizeMode="cover" />
								<View className="flex-1" >
									<Typography size={16} weight="500" color={Colors.white.light}>
										{group.participant_full_name || group.participant_name}
										<Text style={{ color: Colors.gray.medium, fontWeight: "400" }}> ({group.count})</Text>
									</Typography>
									<View className="flex-row items-center mt-1">
										<View className="flex-row items-center" style={{ marginRight: 8 }}>
											{isOutgoingCall ? (
												<OutgoingCallIcon width={11} height={11} color={Colors.gray.medium} />
											) : isMissedCall ? (
												<MissedCallIcon width={11} height={11} />
											) : (
												<IncomingCallIcon width={11} height={11} color={Colors.gray.medium} />
											)}
										</View>
										<Typography size={12} color={Colors.gray.medium}>
											{formatTime(latestCall.timestamp)}
											{latestCall.call_duration && latestCall.call_duration > 0 ? (
												<Text style={{ color: Colors.gray.medium }}> • {formatDuration(latestCall.call_duration)}</Text>
											) : null}
										</Typography>
									</View>
								</View>
							</View>
							<View className="flex-row items-center gap-6">
								<TouchableOpacity
									activeOpacity={0.6}
									onPress={() => {
										// Find existing conversation with this participant
										// Check both other_participant_id (for user chats) and store_id (for store chats)
										const existingChat = conversations?.find(
											(conv: any) => conv.other_participant_id === group.participant_id || conv.store_id === group.participant_id
										);

										if (existingChat) {
											// Existing chat found - navigate with conversationId
											router.push({
												pathname: "/(chats)/ChatBoard",
												params: {
													chatId: existingChat.other_participant_id || group.participant_id,
													chatType: existingChat.conversation_type || "user",
													conversationId: existingChat.id,
													recipientId: existingChat.other_participant_id,
													recipientName: existingChat.other_participant_name || group.participant_full_name || group.participant_name,
													storeId: existingChat.store_id || undefined,
													data: JSON.stringify({
														id: existingChat.other_participant_id,
														name: existingChat.other_participant_name || group.participant_name,
														full_name: existingChat.other_participant_full_name || group.participant_full_name,
														profile_image_url: existingChat.other_participant_profile_image_url || group.participant_image_url,
													}),
												},
											});
										} else {
											// No existing chat - create new one (ChatBoard will create conversation on first message)
											router.push({
												pathname: "/(chats)/ChatBoard",
												params: {
													chatId: group.participant_id,
													chatType: "user",
													recipientId: group.participant_id,
													recipientName: group.participant_full_name || group.participant_name,
													data: JSON.stringify({
														id: group.participant_id,
														name: group.participant_name,
														full_name: group.participant_full_name,
														profile_image_url: group.participant_image_url,
													}),
												},
											});
										}
									}}>
									<ChatSvg width={24} height={24} fillColor={Colors.gray.medium} strokeColor={Colors.gray.medium} />
								</TouchableOpacity>
								<TouchableOpacity activeOpacity={0.6} onPress={() => handleCallPress(group.participant_id)}>
									<CallIcon />
								</TouchableOpacity>
							</View>
						</TouchableOpacity>
					);
				}

				return null;
			}}
		/>
	);
};

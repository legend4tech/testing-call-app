import messaging from "@react-native-firebase/messaging";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Alert, Linking, Platform } from "react-native";

// Firebase auto-initializes from native config files
// We don't check initialization upfront - just call messaging() directly like useFcmNotification

// Firebase auto-initializes from native config files
// All Firebase calls are wrapped in try-catch for safety

// Configure how notifications are handled when app is in foreground
Notifications.setNotificationHandler({
	handleNotification: async (notification) => {
		// Check if this is an incoming call with native_call_ui flag
		const data = notification.request.content.data;
		const isIncomingCall = data?.type === "INCOMING_CALL";
		const nativeCallUIValue = data?.native_call_ui;
		const shouldShowNativeUI =
			(typeof nativeCallUIValue === "string" && nativeCallUIValue === "true") ||
			(typeof nativeCallUIValue === "boolean" && nativeCallUIValue === true) ||
			(typeof nativeCallUIValue === "number" && nativeCallUIValue === 1);

		// Suppress default notification if native UI should be shown on Android
		if (isIncomingCall && shouldShowNativeUI && Platform.OS === "android") {
			console.log("🔇 Suppressing default notification - native call UI will be displayed");
			return {
				shouldShowAlert: false, // Don't show default notification
				shouldPlaySound: true, // Still play sound
				shouldSetBadge: true,
				shouldShowBanner: false, // Don't show banner
				shouldShowList: false, // Don't add to notification list
			};
		}

		// Default behavior for other notifications
		return {
			shouldShowAlert: true,
			shouldPlaySound: true,
			shouldSetBadge: true,
			shouldShowBanner: true,
			shouldShowList: true,
		};
	},
});

// Handle navigation based on notification data
function handleNotificationNavigation(data: any) {
	if (!data) return;

	const {
		type,
		notification_id,
		store_id,
		conversation_id,
		recipient_id,
		recipient_name,
		chat_store_id,
		// Call-specific fields
		channel_id,
		call_uuid,
		caller_id,
		call_type,
		call_ui_type,
		caller_name,
		caller_full_name,
		caller_profile_image_url,
		call_request,
		token,
		native_call_ui,
		// Metadata (for cases where backend sends data in metadata)
		metadata,
	} = data;

	// Parse metadata if it's a string (JSON)
	let parsedMetadata: any = null;
	if (metadata) {
		try {
			parsedMetadata = typeof metadata === "string" ? JSON.parse(metadata) : metadata;
		} catch (e) {
			console.warn("⚠️ Failed to parse notification metadata:", e);
		}
	}

	switch (type) {
		case "WALLET_DEPOSIT":
		case "WALLET_WITHDRAWAL":
		case "WALLET_TRANSFER_SENT":
		case "WALLET_TRANSFER_RECEIVED":
		case "WALLET_LOW_BALANCE":
			router.push("/(wallet)/Wallet");
			break;

		// Chat message push notifications
		case "CHAT_MESSAGE":
		case "NEW_MESSAGE":
		case "MESSAGE_RECEIVED":
			if (conversation_id) {
				// Navigate to ChatBoard with conversation ID
				router.push({
					pathname: "/(chats)/ChatBoard",
					params: {
						conversationId: conversation_id,
						recipientId: recipient_id || undefined,
						recipientName: recipient_name || undefined,
						storeId: chat_store_id || store_id || undefined,
						chatId: recipient_id || conversation_id,
						chatType: chat_store_id || store_id ? "store" : "user",
					},
				});
			} else {
				// Fallback to chat list if no conversation_id
				console.warn("⚠️ Chat message notification received but no conversation_id");
				router.push("/(tabs)/Chat");
			}
			break;

		case "INCOMING_CALL":
			/**
			 * Handle incoming call push notifications
			 *
			 * Expected FCM data payload structure:
			 * {
			 *   type: "INCOMING_CALL",
			 *   channel_id: "uuid", // Required
			 *   caller_id: "uuid", // Optional
			 *   call_type: "audio" | "video", // Optional, defaults to "audio"
			 *   call_ui_type: "store" | "keyword", // Optional, defaults to "store"
			 *   caller_name: "string", // Optional
			 *   caller_full_name: "string", // Optional
			 *   caller_profile_image_url: "string", // Optional
			 *   call_request: "string", // Optional
			 *   token: "string", // Optional (may come later)
			 *   conversation_id: "uuid", // Optional (for fallback navigation)
			 * }
			 *
			 * Alternatively, backend can send data in metadata field (JSON string or object)
			 */
			console.log("📲 INCOMING_CALL notification received:", {
				channel_id,
				caller_id,
				call_type,
				call_ui_type,
				caller_name,
				caller_full_name,
				hasMetadata: !!parsedMetadata,
			});

			// Extract call data - prioritize direct fields, then metadata
			const callChannelId = channel_id || parsedMetadata?.channel_id;
			const callUuid = call_uuid || parsedMetadata?.call_uuid || callChannelId; // Use call_uuid if available
			const callCallerId = caller_id || parsedMetadata?.caller_id;
			const callType = call_type || parsedMetadata?.call_type || "audio"; // Default to 'audio'
			// Use 'store' as default (same as KitchenCard on home page)
			const callUiType = call_ui_type || parsedMetadata?.call_ui_type || "store";
			const callCallerName = caller_name || parsedMetadata?.caller_name;
			const callCallerFullName = caller_full_name || parsedMetadata?.caller_full_name;
			const callCallerProfileImage = caller_profile_image_url || parsedMetadata?.caller_profile_image_url;
			const callRequest = call_request || parsedMetadata?.call_request;
			const callToken = token || parsedMetadata?.token;
			const shouldShowNativeUI =
				native_call_ui === "true" || native_call_ui === true || parsedMetadata?.native_call_ui === "true" || parsedMetadata?.native_call_ui === true;

			// Validate required fields
			if (!callChannelId) {
				console.error("❌ INCOMING_CALL notification missing channel_id:", data);
				// Fallback to chat if we have conversation_id
				if (conversation_id) {
					router.push({
						pathname: "/(chats)/ChatBoard",
						params: {
							conversationId: conversation_id,
							recipientId: recipient_id || undefined,
							recipientName: recipient_name || undefined,
							storeId: chat_store_id || store_id || undefined,
							chatId: recipient_id || conversation_id,
							chatType: chat_store_id || store_id ? "store" : "user",
						},
					});
				} else {
					router.push("/(tabs)/Chat");
				}
				return;
			}

			// For Android: Display full-screen notification before navigating (only if native_call_ui flag is true)
			if (shouldShowNativeUI && Platform.OS === "android") {
				try {
					const RNNotificationCall = require("react-native-full-screen-notification-incoming-call");
					const fullScreenModule = RNNotificationCall.default || RNNotificationCall;

					if (fullScreenModule && typeof fullScreenModule.displayNotification === "function") {
						const displayName = callCallerName || callCallerFullName || "Unknown";
						const uuidToUse = callUuid || callChannelId; // Use call_uuid if available
						const avatarUrl = callCallerProfileImage || null;
						const isVideoCall = callType === "video" || data?.has_video === "true";

						// Use displayNotification with correct parameters
						fullScreenModule.displayNotification(
							uuidToUse, // uuid
							avatarUrl, // avatar (can be null)
							30000, // timeout in milliseconds
							{
								channelId: "call_notifications",
								channelName: "Incoming Calls",
								notificationIcon: "ic_launcher", // mipmap icon name
								notificationTitle: displayName,
								notificationBody: callRequest || "Incoming call",
								answerText: "Answer",
								declineText: "Decline",
								notificationColor: "#0B5297",
								isVideo: isVideoCall,
								payload: JSON.stringify({
									channel_id: callChannelId,
									call_uuid: callUuid,
									caller_id: callCallerId,
									caller_name: callCallerName,
									call_type: callType,
									...data,
								}),
							}
						);
						console.log("✅ Android full-screen call UI displayed from push notification");
					} else {
						console.warn("⚠️ displayNotification method not found in full-screen notification library");
					}
				} catch (error) {
					console.error("❌ Error displaying full-screen call UI from push notification:", error);
				}
			} else if (!shouldShowNativeUI) {
				console.log("ℹ️ native_call_ui flag is false, skipping full-screen UI");
			}

			// Navigate to IncomingCall screen with all call parameters
			console.log("✅ Navigating to IncomingCall screen with params:", {
				channel_id: callChannelId,
				caller_id: callCallerId,
				call_type: callType,
				call_ui_type: callUiType,
				hasToken: !!callToken,
			});

			router.push({
				pathname: "/(call)/IncomingCall",
				params: {
					channel_id: callChannelId,
					...(callCallerId && { caller_id: callCallerId }),
					call_type: callType,
					call_ui_type: callUiType,
					...(callToken && { token: callToken }),
					...(callCallerName && { caller_name: callCallerName }),
					...(callCallerFullName && { caller_full_name: callCallerFullName }),
					...(callCallerProfileImage && { caller_profile_image_url: callCallerProfileImage }),
					...(callRequest && { call_request: callRequest }),
				},
			});
			break;

		case "TEAM_INVITE":
		case "ROLE_CHANGE":
		case "PERMISSION_CHANGE":
			// Navigate to account screen
			router.push("/(tabs)/Account");
			break;

		case "STORE_UPDATE":
		case "STORE_CLONED":
			if (store_id) {
				router.push({
					pathname: "/(call)/UsersProfile",
					params: { vendor: store_id, id: store_id },
				});
			}
			break;

		case "MEMBER_REMOVED":
			router.push("/(tabs)/Account");
			break;

		case "SYSTEM_ALERT":
			// Navigate to notifications or home
			router.push("/(tabs)/Home");
			break;

		default:
			// Navigate to home or notifications list
			router.push("/(tabs)/Home");
			break;
	}
}

export const usePushNotifications = () => {
	const [fcmToken, setFcmToken] = useState<string>("");
	const [notification, setNotification] = useState<any | null>(null);
	const notificationListener = useRef<(() => void) | null>(null);
	const tokenRefreshListener = useRef<(() => void) | null>(null);
	const isHandlingNotification = useRef(false); // Prevent duplicate navigation

	useEffect(() => {
		console.log("🚀 Starting push notification setup...");

		// Configure notification categories for iOS (with action buttons)
		if (Platform.OS === "ios") {
			Notifications.setNotificationCategoryAsync("INCOMING_CALL", [
				{
					identifier: "ACCEPT_CALL",
					buttonTitle: "Accept",
					options: {
						opensAppToForeground: true,
					},
				},
				{
					identifier: "DECLINE_CALL",
					buttonTitle: "Decline",
					options: {
						opensAppToForeground: false,
					},
				},
			])
				.then(() => {
					console.log("✅ iOS notification category configured");
				})
				.catch((error) => {
					console.error("❌ Error configuring iOS notification category:", error);
				});
		}

		// Handle notification responses (when user taps notification or action buttons)
		const responseSubscription = Notifications.addNotificationResponseReceivedListener((response) => {
			console.log("👆 Notification response received:", response);

			// Prevent duplicate handling
			if (isHandlingNotification.current) {
				console.log("⏳ Already handling a notification response, skipping...");
				return;
			}

			const { notification, actionIdentifier } = response;
			const data = notification.request.content.data;

			// Handle action button clicks for incoming calls
			if (data?.type === "INCOMING_CALL") {
				isHandlingNotification.current = true;
				const channelId = typeof data.channel_id === "string" ? data.channel_id : null;

				if (actionIdentifier === "ACCEPT_CALL" || actionIdentifier === Notifications.DEFAULT_ACTION_IDENTIFIER) {
					// Accept button or notification body clicked
					if (actionIdentifier === "ACCEPT_CALL") {
						// Accept button - use accept deep link (should already have query params from notification data)
						const acceptLink =
							typeof data.accept_deep_link === "string"
								? data.accept_deep_link
								: (() => {
										// Fallback: build deep link with query params if not provided
										if (!channelId) return null;
										const callUiType = typeof data.call_ui_type === "string" ? data.call_ui_type : "store";
										const queryParamsObj: Record<string, string> = {
											call_ui_type: callUiType,
										};
										if (data.caller_id) queryParamsObj.caller_id = String(data.caller_id);
										if (data.caller_name) queryParamsObj.caller_name = String(data.caller_name);
										if (data.caller_full_name) queryParamsObj.caller_full_name = String(data.caller_full_name);
										if (data.caller_profile_image_url) queryParamsObj.caller_profile_image_url = String(data.caller_profile_image_url);
										if (data.call_type) queryParamsObj.call_type = String(data.call_type);
										if (data.call_request) queryParamsObj.call_request = String(data.call_request);
										const queryParams = new URLSearchParams(queryParamsObj).toString();
										return `kudicall://call/accept/${channelId}?${queryParams}`;
									})();
						if (acceptLink) {
							console.log("✅ Accept button clicked, opening deep link:", acceptLink);
							Linking.openURL(acceptLink);
							// Reset after delay
							setTimeout(() => {
								isHandlingNotification.current = false;
							}, 2000);
							return;
						}
					} else {
						// Notification body clicked - use default deep link (should already have query params)
						const defaultLink =
							typeof data.default_deep_link === "string"
								? data.default_deep_link
								: (() => {
										// Fallback: build deep link with query params if not provided
										if (!channelId) return null;
										const callUiType = typeof data.call_ui_type === "string" ? data.call_ui_type : "store";
										const queryParamsObj: Record<string, string> = {
											call_ui_type: callUiType,
										};
										if (data.caller_id) queryParamsObj.caller_id = String(data.caller_id);
										if (data.caller_name) queryParamsObj.caller_name = String(data.caller_name);
										if (data.caller_full_name) queryParamsObj.caller_full_name = String(data.caller_full_name);
										if (data.caller_profile_image_url) queryParamsObj.caller_profile_image_url = String(data.caller_profile_image_url);
										if (data.call_type) queryParamsObj.call_type = String(data.call_type);
										if (data.call_request) queryParamsObj.call_request = String(data.call_request);
										const queryParams = new URLSearchParams(queryParamsObj).toString();
										return `kudicall://call/${channelId}?${queryParams}`;
									})();
						if (defaultLink) {
							console.log("📞 Notification body clicked, opening deep link:", defaultLink);
							Linking.openURL(defaultLink);
							// Reset after delay
							setTimeout(() => {
								isHandlingNotification.current = false;
							}, 2000);
							return;
						}
					}
				} else if (actionIdentifier === "DECLINE_CALL") {
					// Decline button clicked - use end deep link
					const endLink =
						typeof data.end_deep_link === "string"
							? data.end_deep_link
							: (() => {
									// Fallback: build deep link with query params if not provided
									if (!channelId) return null;
									const callUiType = typeof data.call_ui_type === "string" ? data.call_ui_type : "store";
									return `kudicall://call/end/${channelId}?call_ui_type=${callUiType}`;
								})();
					if (endLink) {
						console.log("❌ Decline button clicked, opening deep link:", endLink);
						Linking.openURL(endLink);
						// Reset after delay
						setTimeout(() => {
							isHandlingNotification.current = false;
						}, 2000);
						return;
					}
				}

				// Reset flag if we didn't handle the call notification
				isHandlingNotification.current = false;
			}

			// Fallback: handle normal notification navigation
			if (data && !isHandlingNotification.current) {
				handleNotificationNavigation(data);
			}
		});

		// Check for pending call actions from background handler
		const checkPendingCallAction = async () => {
			try {
				const AsyncStorage = require("@react-native-async-storage/async-storage").default;
				const pendingAction = await AsyncStorage.getItem("pendingCallAction");
				if (pendingAction) {
					const actionData = JSON.parse(pendingAction);
					console.log("📞 Found pending call action:", actionData);

					// Clear the pending action
					await AsyncStorage.removeItem("pendingCallAction");

					// Handle the action
					if (actionData.action === "accept" && actionData.channelId) {
						const acceptLink = `kudicall://call/accept/${actionData.channelId}`;
						console.log("✅ Opening accept deep link from pending action:", acceptLink);
						Linking.openURL(acceptLink);
					} else if (actionData.action === "end" && actionData.channelId) {
						const endLink = `kudicall://call/end/${actionData.channelId}`;
						console.log("❌ Opening end deep link from pending action:", endLink);
						Linking.openURL(endLink);
					}
				}
			} catch (error) {
				console.error("❌ Error checking pending call action:", error);
			}
		};

		checkPendingCallAction();

		// Register for push notifications
		registerForPushNotificationsAsync()
			.then((token) => {
				if (token) {
					setFcmToken(token);
					console.log("✅ FCM token obtained and set:", token);
				} else {
					console.warn("⚠️ No FCM token returned");
				}
			})
			.catch((error) => {
				console.error("❌ Error registering for push notifications:", error);
				console.error("Error details:", JSON.stringify(error, null, 2));
			});

		// Set up Firebase messaging listeners (wrapped in try-catch for safety)
		// Note: React Native Firebase auto-initializes from native config files
		// We'll catch errors if Firebase isn't ready
		try {
			const messagingInstance = messaging();

			// Listen for FCM token refresh
			tokenRefreshListener.current = messagingInstance.onTokenRefresh(async (token) => {
				console.log("🔄 FCM token refreshed:", token);
				setFcmToken(token);
				// Token will be re-registered in _layout.tsx when it changes
			});

			// Listen for notifications received while app is foregrounded
			notificationListener.current = messagingInstance.onMessage(async (remoteMessage) => {
				console.log("📬 Notification received (foreground):", remoteMessage);
				console.log("📬 Notification type:", remoteMessage.data?.type);
				console.log("📬 Full notification data:", JSON.stringify(remoteMessage.data, null, 2));

				setNotification(remoteMessage);

				// Check if it's a chat message or call notification
				const notificationType = remoteMessage.data?.type;
				const nativeCallUIValue = remoteMessage.data?.native_call_ui;
				const shouldShowNativeUI =
					(typeof nativeCallUIValue === "string" && nativeCallUIValue === "true") ||
					(typeof nativeCallUIValue === "boolean" && nativeCallUIValue === true) ||
					(typeof nativeCallUIValue === "number" && nativeCallUIValue === 1);

				if (
					notificationType === "CHAT_MESSAGE" ||
					notificationType === "NEW_MESSAGE" ||
					notificationType === "MESSAGE_RECEIVED" ||
					notificationType === "INCOMING_CALL"
				) {
					console.log("💬 Chat message or call push notification received in foreground");
					// Note: WebSocket will also handle it, but this ensures we show the notification
				}

				// Show local notification when app is in foreground
				// BUT: Skip showing notification if native_call_ui is true (native UI will handle it)
				if (remoteMessage.notification && !(notificationType === "INCOMING_CALL" && shouldShowNativeUI && Platform.OS === "android")) {
					const isIncomingCall = notificationType === "INCOMING_CALL";
					const channelId = remoteMessage.data?.channel_id;

					if (isIncomingCall && channelId) {
						// Create persistent notification with action buttons for incoming calls
						const channelIdStr = typeof channelId === "string" ? channelId : String(channelId);

						// Extract call data for query parameters
						// Use 'store' as default (same as KitchenCard on home page)
						const callUiType = typeof remoteMessage.data?.call_ui_type === "string" ? remoteMessage.data.call_ui_type : "store";
						const callerId = typeof remoteMessage.data?.caller_id === "string" ? encodeURIComponent(remoteMessage.data.caller_id) : "";
						const callerName = typeof remoteMessage.data?.caller_name === "string" ? encodeURIComponent(remoteMessage.data.caller_name) : "";
						const callerFullName =
							typeof remoteMessage.data?.caller_full_name === "string" ? encodeURIComponent(remoteMessage.data.caller_full_name) : "";
						const callerProfileImage =
							typeof remoteMessage.data?.caller_profile_image_url === "string" ? encodeURIComponent(remoteMessage.data.caller_profile_image_url) : "";
						const callType = typeof remoteMessage.data?.call_type === "string" ? remoteMessage.data.call_type : "audio";
						const callRequest = typeof remoteMessage.data?.call_request === "string" ? encodeURIComponent(remoteMessage.data.call_request) : "";

						// Build query string with call data
						const queryParamsObj: Record<string, string> = {
							call_ui_type: callUiType,
							call_type: callType,
						};
						if (callerId) queryParamsObj.caller_id = decodeURIComponent(callerId);
						if (callerName) queryParamsObj.caller_name = decodeURIComponent(callerName);
						if (callerFullName) queryParamsObj.caller_full_name = decodeURIComponent(callerFullName);
						if (callerProfileImage) queryParamsObj.caller_profile_image_url = decodeURIComponent(callerProfileImage);
						if (callRequest) queryParamsObj.call_request = decodeURIComponent(callRequest);

						const queryParams = new URLSearchParams(queryParamsObj).toString();

						// Build deep links with query parameters
						// If backend provides deep links, use them; otherwise build with query params
						const acceptLink =
							typeof remoteMessage.data?.accept_deep_link === "string"
								? remoteMessage.data.accept_deep_link
								: `kudicall://call/accept/${channelIdStr}?${queryParams}`;
						const endLink =
							typeof remoteMessage.data?.end_deep_link === "string"
								? remoteMessage.data.end_deep_link
								: `kudicall://call/end/${channelIdStr}?call_ui_type=${callUiType}`;
						const defaultLink =
							typeof remoteMessage.data?.default_deep_link === "string"
								? remoteMessage.data.default_deep_link
								: `kudicall://call/${channelIdStr}?${queryParams}`;

					// Schedule notification with high priority for calls
					// When app is closed, this ensures the notification is shown prominently
					// The call_notifications channel (HIGH importance) ensures it shows even when app is closed
					await Notifications.scheduleNotificationAsync({
						content: {
							title: remoteMessage.notification.title || "Incoming Call",
							body: remoteMessage.notification.body || "Incoming call",
							data: {
								...remoteMessage.data,
								// Include deep links for action buttons
								accept_deep_link: acceptLink,
								end_deep_link: endLink,
								default_deep_link: defaultLink,
							},
							sound: "default", // Will ring continuously
						},
						trigger: null, // Show immediately
						identifier: `call_${channelIdStr}`, // Unique ID to update/cancel later
						// Use call_notifications channel for Android (HIGH importance = shows even when app closed)
						...(Platform.OS === "android" && { 
							channelId: "call_notifications",
						}),
					});
					console.log("✅ Local call notification scheduled - will show even when app is closed");
					} else {
						// Regular notification
						await Notifications.scheduleNotificationAsync({
							content: {
								title: remoteMessage.notification.title || "Notification",
								body: remoteMessage.notification.body || "",
								data: remoteMessage.data || {},
							},
							trigger: null, // Show immediately
						});
					}
				} else if (notificationType === "INCOMING_CALL" && shouldShowNativeUI && Platform.OS === "android") {
					console.log("ℹ️ Skipping default FCM notification - native call UI will be displayed");
				}
			});

			// Listen for user tapping on notification (when app is in background)
			messagingInstance.onNotificationOpenedApp((remoteMessage) => {
				console.log("👆 Notification opened app:", remoteMessage);
				console.log("👆 Notification type:", remoteMessage.data?.type);
				console.log("👆 Full notification data:", JSON.stringify(remoteMessage.data, null, 2));

				// Prevent duplicate handling
				if (isHandlingNotification.current) {
					console.log("⏳ Already handling a notification, skipping...");
					return;
				}

				const data = remoteMessage.data;

				// Check if this is a call notification with deep link action
				if (data?.type === "INCOMING_CALL") {
					isHandlingNotification.current = true;
					// Check if there's a deep link action (from button press)
					const action = typeof data?.action === "string" ? data.action : typeof data?.click_action === "string" ? data.click_action : null;

					if (action) {
						console.log("🔗 Handling notification action:", action);
						// Handle deep link from action button
						if (typeof action === "string" && action.includes("accept")) {
							// Extract channel_id and navigate with autoAccept
							const channelId = typeof data.channel_id === "string" ? data.channel_id : typeof action === "string" ? action.split("/").pop() : null;
							if (channelId && typeof channelId === "string") {
								router.push({
									pathname: "/(call)/IncomingCall",
									params: {
										channel_id: channelId,
										autoAccept: "true",
										...(typeof data.caller_id === "string" && { caller_id: data.caller_id }),
										...(typeof data.call_type === "string" && { call_type: data.call_type }),
										...(typeof data.caller_name === "string" && { caller_name: data.caller_name }),
										...(typeof data.caller_full_name === "string" && { caller_full_name: data.caller_full_name }),
										...(typeof data.caller_profile_image_url === "string" && { caller_profile_image_url: data.caller_profile_image_url }),
									},
								});
								return;
							}
						} else if (typeof action === "string" && (action.includes("end") || action.includes("decline"))) {
							// Handle decline action
							const channelId = typeof data.channel_id === "string" ? data.channel_id : typeof action === "string" ? action.split("/").pop() : null;
							if (channelId && typeof channelId === "string") {
								// Send decline message via WebSocket
								const ws = require("@/services/websocketManager").default;
								if (ws.isConnected()) {
									ws.send({
										type: "update_call_status",
										channel_id: channelId,
										status: "ended",
									});
								}
								router.replace("/(tabs)/Home");
								return;
							}
						}
					}

					// Check for deep link URLs in data
					const acceptDeepLink = typeof data?.accept_deep_link === "string" ? data.accept_deep_link : null;
					const endDeepLink = typeof data?.end_deep_link === "string" ? data.end_deep_link : null;
					const defaultDeepLink = typeof data?.default_deep_link === "string" ? data.default_deep_link : null;

					// If deep links are present, use them (they will be handled by deep link handler)
					if (acceptDeepLink) {
						console.log("🔗 Opening accept deep link:", acceptDeepLink);
						Linking.openURL(acceptDeepLink);
						// Reset after delay
						setTimeout(() => {
							isHandlingNotification.current = false;
						}, 2000);
						return;
					} else if (endDeepLink) {
						console.log("🔗 Opening end deep link:", endDeepLink);
						Linking.openURL(endDeepLink);
						// Reset after delay
						setTimeout(() => {
							isHandlingNotification.current = false;
						}, 2000);
						return;
					} else if (defaultDeepLink) {
						console.log("🔗 Opening default deep link:", defaultDeepLink);
						Linking.openURL(defaultDeepLink);
						// Reset after delay
						setTimeout(() => {
							isHandlingNotification.current = false;
						}, 2000);
						return;
					}

					// No action button or deep link - user tapped notification body
					// Navigate directly to IncomingCall screen
					const channelId = typeof data.channel_id === "string" ? data.channel_id : null;
					if (channelId) {
						console.log("📱 Navigating to IncomingCall from notification tap (app opened from background)");
						router.push({
							pathname: "/(call)/IncomingCall",
							params: {
								channel_id: channelId,
								autoAccept: "false",
								...(typeof data.caller_id === "string" && { caller_id: data.caller_id }),
								...(typeof data.call_type === "string" && { call_type: data.call_type }),
								...(typeof data.call_ui_type === "string" && { call_ui_type: data.call_ui_type }),
								...(typeof data.caller_name === "string" && { caller_name: data.caller_name }),
								...(typeof data.caller_full_name === "string" && { caller_full_name: data.caller_full_name }),
								...(typeof data.caller_profile_image_url === "string" && { caller_profile_image_url: data.caller_profile_image_url }),
								...(typeof data.call_request === "string" && { call_request: data.call_request }),
							},
						});
						setTimeout(() => {
							isHandlingNotification.current = false;
						}, 1000);
						return;
					} else {
						console.warn("⚠️ INCOMING_CALL notification missing channel_id");
						// Reset flag and fall through to handleNotificationNavigation
						isHandlingNotification.current = false;
					}
				}

				// Fallback to normal navigation for other notification types
				if (!isHandlingNotification.current) {
					handleNotificationNavigation(data);
				}
			});

			// Check if app was opened from a notification (when app was quit)
			messagingInstance
				.getInitialNotification()
				.then((remoteMessage) => {
					if (remoteMessage) {
						// Prevent duplicate handling
						if (isHandlingNotification.current) {
							console.log("⏳ Already handling a notification, skipping getInitialNotification...");
							return;
						}

						console.log("👆 App opened from notification:", remoteMessage);
						console.log("👆 Notification type:", remoteMessage.data?.type);
						console.log("👆 Full notification data:", JSON.stringify(remoteMessage.data, null, 2));

						const data = remoteMessage.data;

						// Check if this is a call notification with deep link action
						if (data?.type === "INCOMING_CALL") {
							isHandlingNotification.current = true;
							console.log("📱 INCOMING_CALL notification when app was closed");
							
							// Check if there's a deep link action (from button press)
							const action = typeof data?.action === "string" ? data.action : typeof data?.click_action === "string" ? data.click_action : null;

							if (action && typeof action === "string") {
								console.log("🔗 Handling notification action from quit state:", action);
								// Handle deep link from action button
								if (action.includes("accept")) {
									const channelId = typeof data.channel_id === "string" ? data.channel_id : action.split("/").pop() || null;
									if (channelId && typeof channelId === "string") {
										router.push({
											pathname: "/(call)/IncomingCall",
											params: {
												channel_id: channelId,
												autoAccept: "true",
												...(typeof data.caller_id === "string" && { caller_id: data.caller_id }),
												...(typeof data.call_type === "string" && { call_type: data.call_type }),
												...(typeof data.call_ui_type === "string" && { call_ui_type: data.call_ui_type }),
												...(typeof data.caller_name === "string" && { caller_name: data.caller_name }),
												...(typeof data.caller_full_name === "string" && { caller_full_name: data.caller_full_name }),
												...(typeof data.caller_profile_image_url === "string" && { caller_profile_image_url: data.caller_profile_image_url }),
												...(typeof data.call_request === "string" && { call_request: data.call_request }),
											},
										});
										setTimeout(() => {
											isHandlingNotification.current = false;
										}, 1000);
										return;
									}
								} else if (action.includes("end") || action.includes("decline")) {
									const channelId = typeof data.channel_id === "string" ? data.channel_id : action.split("/").pop() || null;
									if (channelId && typeof channelId === "string") {
										const ws = require("@/services/websocketManager").default;
										if (ws.isConnected()) {
											ws.send({
												type: "update_call_status",
												channel_id: channelId,
												status: "ended",
											});
										}
										router.replace("/(tabs)/Home");
										setTimeout(() => {
											isHandlingNotification.current = false;
										}, 1000);
										return;
									}
								}
							}

							// Check for deep link URLs in data
							const acceptDeepLink = typeof data?.accept_deep_link === "string" ? data.accept_deep_link : null;
							const endDeepLink = typeof data?.end_deep_link === "string" ? data.end_deep_link : null;
							const defaultDeepLink = typeof data?.default_deep_link === "string" ? data.default_deep_link : null;

							if (acceptDeepLink) {
								console.log("🔗 Opening accept deep link from quit state:", acceptDeepLink);
								Linking.openURL(acceptDeepLink);
								// Reset after delay
								setTimeout(() => {
									isHandlingNotification.current = false;
								}, 2000);
								return;
							} else if (endDeepLink) {
								console.log("🔗 Opening end deep link from quit state:", endDeepLink);
								Linking.openURL(endDeepLink);
								// Reset after delay
								setTimeout(() => {
									isHandlingNotification.current = false;
								}, 2000);
								return;
							} else if (defaultDeepLink) {
								console.log("🔗 Opening default deep link from quit state:", defaultDeepLink);
								Linking.openURL(defaultDeepLink);
								// Reset after delay
								setTimeout(() => {
									isHandlingNotification.current = false;
								}, 2000);
								return;
							}

							// No action button or deep link - user tapped notification body
							// Navigate directly to IncomingCall screen
							const channelId = typeof data.channel_id === "string" ? data.channel_id : null;
							if (channelId) {
								console.log("📱 Navigating to IncomingCall from notification tap (no action button)");
								router.push({
									pathname: "/(call)/IncomingCall",
									params: {
										channel_id: channelId,
										autoAccept: "false",
										...(typeof data.caller_id === "string" && { caller_id: data.caller_id }),
										...(typeof data.call_type === "string" && { call_type: data.call_type }),
										...(typeof data.call_ui_type === "string" && { call_ui_type: data.call_ui_type }),
										...(typeof data.caller_name === "string" && { caller_name: data.caller_name }),
										...(typeof data.caller_full_name === "string" && { caller_full_name: data.caller_full_name }),
										...(typeof data.caller_profile_image_url === "string" && { caller_profile_image_url: data.caller_profile_image_url }),
										...(typeof data.call_request === "string" && { call_request: data.call_request }),
									},
								});
								setTimeout(() => {
									isHandlingNotification.current = false;
								}, 1000);
								return;
							} else {
								console.warn("⚠️ INCOMING_CALL notification missing channel_id");
								// Reset flag and fall through to handleNotificationNavigation
								isHandlingNotification.current = false;
							}
						}

						// Fallback to normal navigation for other notification types
						if (!isHandlingNotification.current) {
							handleNotificationNavigation(data);
						}
					}
				})
				.catch((error) => {
					console.warn("⚠️ Error checking initial notification:", error);
				});
		} catch (error) {
			console.warn("⚠️ Firebase messaging not available:", error);
			console.error("Firebase error details:", JSON.stringify(error, null, 2));
			// App will continue to work without push notifications
		}

		return () => {
			if (notificationListener.current) {
				notificationListener.current();
			}
			if (tokenRefreshListener.current) {
				tokenRefreshListener.current();
			}
			responseSubscription.remove();
		};
	}, []);

	return {
		fcmToken,
		notification,
	};
};

// Default export for compatibility
export default usePushNotifications;

async function registerForPushNotificationsAsync(): Promise<string | undefined> {
	let token: string | undefined;

	try {
		console.log("📱 Platform:", Platform.OS);
		console.log("📱 Is device:", Device.isDevice);

		// Check if running on a physical device
		if (!Device.isDevice) {
			console.warn("⚠️ Push notifications only work on physical devices");
			Alert.alert("Physical Device Required", "Push notifications only work on physical devices, not simulators or emulators.", [{ text: "OK" }]);
			return undefined;
		}

		// Step 1: Request Expo Notifications permission first (needed for both platforms)
		console.log("🔔 Step 1: Requesting Expo Notifications permission...");
		const { status: existingStatus } = await Notifications.getPermissionsAsync();
		console.log("📊 Current notification permission status:", existingStatus);

		let finalStatus = existingStatus;

		if (existingStatus !== "granted") {
			console.log("📝 Requesting notification permission...");
			const { status } = await Notifications.requestPermissionsAsync();
			finalStatus = status;
			console.log("📊 New notification permission status:", finalStatus);
		}

		if (finalStatus !== "granted") {
			console.warn("❌ Notification permission not granted:", finalStatus);
			Alert.alert("Permission Required", "Push notifications require permission. Please enable them in your device settings.", [{ text: "OK" }]);
			return undefined;
		}

		console.log("✅ Expo Notifications permission granted");

		// Step 2: Request Firebase permission on iOS (CRITICAL for iOS!)
		if (Platform.OS === "ios") {
			console.log("🍎 Step 2: Requesting Firebase messaging permission on iOS...");
			try {
				const messagingInstance = messaging();
				const authStatus = await messagingInstance.requestPermission();
				const enabled = authStatus === messaging.AuthorizationStatus.AUTHORIZED || authStatus === messaging.AuthorizationStatus.PROVISIONAL;

				if (!enabled) {
					console.warn("❌ Firebase permission not granted on iOS:", authStatus);
					Alert.alert("Permission Required", "Firebase push notifications require permission. Please enable them in your device settings.", [
						{ text: "OK" },
					]);
					return undefined;
				}
				console.log("✅ Firebase permission granted on iOS");
			} catch (error: any) {
				console.error("❌ Error requesting Firebase permission on iOS:", error);
				return undefined;
			}
		}

		// Step 3: Configure Android notification channels (Android only)
		if (Platform.OS === "android") {
			console.log("🤖 Step 3: Configuring Android notification channels...");

			// Default channel for regular notifications
			await Notifications.setNotificationChannelAsync("default", {
				name: "Default Notifications",
				importance: Notifications.AndroidImportance.DEFAULT,
				vibrationPattern: [0, 250, 250, 250],
				lightColor: "#FF231F7C",
				sound: "default",
				enableVibrate: true,
				showBadge: true,
			});

			// Call notifications channel - persistent with high priority for incoming calls
			// CRITICAL: HIGH importance ensures notifications show even when app is closed
			await Notifications.setNotificationChannelAsync("call_notifications", {
				name: "Incoming Calls",
				importance: Notifications.AndroidImportance.HIGH, // HIGH = Heads-up notification, plays sound, shows on lock screen
				vibrationPattern: [0, 250, 250, 250],
				lightColor: "#FF231F7C",
				sound: "default", // Will use custom ringtone if configured
				enableVibrate: true,
				showBadge: true,
				// Note: ongoing/persistent notifications are set per notification, not channel
			});
			console.log("✅ Call notifications channel configured with HIGH importance");

			console.log("✅ Android notification channels configured");
		}

		// Step 4: Get FCM token directly (like useFcmNotification does)
		// iOS permission is now requested above, Android doesn't need explicit permission
		console.log("🔑 Step 4: Getting FCM token...");
		try {
			const messagingInstance = messaging();
			token = await messagingInstance.getToken();
			// console.log('📱 FCM token received:', token ? 'Yes' : 'No');

			if (!token) {
				console.warn("⚠️ FCM token is empty");
				return undefined;
			}

			// console.log('✅ FCM Token obtained successfully');
			return token;
		} catch (error: any) {
			console.error("❌ Error getting FCM token:", error);
			console.error("Error message:", error.message);
			console.error("Error code:", error.code);

			// Handle Firebase initialization errors
			if (error.message?.includes("Firebase App") || error.message?.includes("initializeApp") || error.message?.includes("No Firebase App")) {
				console.error("❌ Firebase not initialized. The native app needs to be rebuilt.");
				console.error("Try: 1. Stop the app completely 2. Clean Xcode build folder (Cmd+Shift+K)");
				console.error("3. Rebuild with: npx expo run:ios --clean");
				// Don't show alert - just log and return undefined
				// The app can continue without push notifications
				return undefined;
			}
			throw error;
		}
	} catch (error: any) {
		console.error("❌ Error in registerForPushNotificationsAsync:", error);
		console.error("Error details:", JSON.stringify(error, null, 2));

		// Handle specific errors
		if (error.code === "messaging/not-registered" || error.message?.includes("Firebase App") || error.message?.includes("No Firebase App")) {
			console.error("⚠️ Firebase messaging not available. Rebuild native app to enable push notifications.");
			console.error("Try: npx expo run:ios --clean");
			// Don't show alert - just log and return undefined
			// The app can continue without push notifications
			return undefined;
		} else {
			Alert.alert("Error", `Failed to get push notification token: ${error.message || "Unknown error"}`, [{ text: "OK" }]);
		}
		return undefined;
	}
}

import { apiCall } from "@/helpers/utils/request";
import { RootState } from "@/redux/store";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { useCallback, useEffect, useRef } from "react";
import { Platform } from "react-native";
import { useSelector } from "react-redux";

// iOS VoIP Push - try multiple import methods
let VoIPPushNotification: any = null;
let RNVoipPushNotificationModule: any = null;
let VoIPEventEmitter: any = null;

if (Platform.OS === "ios") {
	try {
		// Method 1: Try direct require
		const voipModule = require("react-native-voip-push-notification");
		VoIPPushNotification = voipModule.default || voipModule.RNVoipPushNotification || voipModule || null;

		// Method 2: Try NativeModules directly
		const { NativeModules, NativeEventEmitter } = require("react-native");
		RNVoipPushNotificationModule = NativeModules.RNVoipPushNotification;

		// Method 3: Create NativeEventEmitter if native module exists
		if (RNVoipPushNotificationModule) {
			VoIPEventEmitter = new NativeEventEmitter(RNVoipPushNotificationModule);
			console.log("✅ Created NativeEventEmitter for VoIP");
		}

		// If VoIPPushNotification is a function without methods, try native module
		if (typeof VoIPPushNotification === "function" && !VoIPPushNotification.addEventListener) {
			if (RNVoipPushNotificationModule) {
				// Use NativeEventEmitter approach
				VoIPPushNotification = VoIPEventEmitter;
				console.log("✅ Using NativeEventEmitter for VoIP push");
			} else {
				VoIPPushNotification = null;
			}
		}

		// console.log('📱 VoIP module loaded:', {
		//   hasVoIPPushNotification: !!VoIPPushNotification,
		//   hasNativeModule: !!RNVoipPushNotificationModule,
		//   hasEventEmitter: !!VoIPEventEmitter,
		//   voipType: typeof VoIPPushNotification,
		// });
	} catch (e) {
		console.warn("⚠️ react-native-voip-push-notification not available:", e);
	}
}

// iOS CallKit - for native incoming call UI when app is killed
let RNCallKeep: any = null;
if (Platform.OS === "ios") {
	try {
		RNCallKeep = require("react-native-callkeep").default;
	} catch (e) {
		console.warn("⚠️ react-native-callkeep not available:", e);
	}
}

// Android Full-Screen Notification - conditionally import
let RNNotificationCall: any = null;
if (Platform.OS === "android") {
	try {
		const fullScreenModule = require("react-native-full-screen-notification-incoming-call");
		RNNotificationCall = fullScreenModule.default || fullScreenModule || null;
	} catch (e) {
		console.warn("⚠️ react-native-full-screen-notification-incoming-call not available:", e);
	}
}

interface VoIPCallData {
	channel_id: string;
	call_uuid?: string;
	caller_id?: string;
	caller_name?: string;
	caller_full_name?: string;
	caller_profile_image_url?: string;
	call_type?: string;
	call_ui_type?: string;
	call_request?: string;
	token?: string;
	native_call_ui?: string | boolean;
}

/**
 * VoIP Push Notifications Hook
 * Works alongside existing FCM notifications without interfering
 * iOS: Uses PushKit for native call UI
 * Android: Uses full-screen intent for native call UI
 */
export const useVoIPPushNotifications = () => {
	const userInfo = useSelector((state: RootState) => state.user.userInfo);
	const voipTokenRef = useRef<string>("");
	const isHandlingVoIPCall = useRef(false);
	const registerListenerRef = useRef<any>(null);
	const notificationListenerRef = useRef<any>(null);
	const eventsListenerRef = useRef<any>(null);
	const answerListenerRef = useRef<any>(null);
	const declineListenerRef = useRef<any>(null);
	const callKeepAnswerRef = useRef<any>(null);
	const callKeepEndRef = useRef<any>(null);
	const hasSentTokenRef = useRef(false); // Track if token was already sent to backend
	const VOIP_TOKEN_STORAGE_KEY = "@voip_token"; // AsyncStorage key

	/**
	 * Send VoIP token to backend with retry logic
	 * POST v1/user/voip-token
	 */
	const sendVoIPTokenToBackend = useCallback(
		async (token: string, retries = 3) => {
			if (!userInfo?.id) {
				console.warn("⚠️ Cannot send VoIP token: User not logged in");
				console.warn("⚠️ User ID:", userInfo?.id);
				return;
			}

			for (let attempt = 0; attempt < retries; attempt++) {
				try {
					console.log(`📤 Sending VoIP token to backend (attempt ${attempt + 1}/${retries})...`);
					console.log("📤 Endpoint: POST /user/voip-token");
					console.log("📤 Payload:", {
						voip_token: token.substring(0, 20) + "...", // Log first 20 chars for security
						platform: Platform.OS,
						user_id: userInfo.id,
					});

					const response = await apiCall("/user/voip-token", "POST", {
						voip_token: token,
						platform: Platform.OS,
					});

					console.log("📥 Backend response received:", {
						success: response?.success,
						message: response?.message || "No message",
						data: response?.data || "No data",
					});

					if (response?.success) {
						console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
						console.log("✅ VoIP TOKEN REGISTERED SUCCESSFULLY!");
						console.log("✅ Backend has received and stored your VoIP token");
						console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

						// Store token in AsyncStorage for future app refreshes
						try {
							await AsyncStorage.setItem(VOIP_TOKEN_STORAGE_KEY, token);
							console.log("💾 VoIP token saved to AsyncStorage for future sessions");
						} catch (storageError) {
							console.warn("⚠️ Failed to save token to AsyncStorage:", storageError);
						}

						hasSentTokenRef.current = true;
						return; // Success - exit retry loop
					} else {
						console.warn(`⚠️ VoIP token registration failed (attempt ${attempt + 1})`);
						console.warn("⚠️ Response:", JSON.stringify(response, null, 2));
					}

					// If not last attempt, wait before retrying
					if (attempt < retries - 1) {
						const delay = 1000 * (attempt + 1); // Exponential backoff: 1s, 2s, 3s
						console.log(`⏳ Retrying in ${delay}ms...`);
						await new Promise((resolve) => setTimeout(resolve, delay));
					}
				} catch (error: any) {
					console.error(`❌ Error sending VoIP token (attempt ${attempt + 1}/${retries}):`, error?.message);

					// If last attempt, log full error
					if (attempt === retries - 1) {
						console.error("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
						console.error("❌ FAILED TO SEND VoIP TOKEN AFTER ALL RETRIES");
						console.error("❌ Error:", error?.message || error);
						console.error("❌ Stack:", error?.stack);
						console.error("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
					} else {
						// Wait before retrying
						const delay = 1000 * (attempt + 1);
						console.log(`⏳ Retrying in ${delay}ms...`);
						await new Promise((resolve) => setTimeout(resolve, delay));
					}
				}
			}
		},
		[userInfo?.id]
	);

	/**
	 * Check for stored VoIP token and re-send to backend on app refresh
	 */
	const checkAndResendStoredToken = useCallback(async () => {
		try {
			// Check AsyncStorage for stored token
			const storedToken = await AsyncStorage.getItem(VOIP_TOKEN_STORAGE_KEY);

			if (storedToken && storedToken.length > 0) {
				console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
				console.log("🔄 FOUND STORED VoIP TOKEN FROM PREVIOUS SESSION");
				console.log("📱 Token:", storedToken.substring(0, 20) + "...");
				console.log("🔄 Re-registering with backend...");
				console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

				// Update ref
				voipTokenRef.current = storedToken;

				// Re-send to backend after a short delay
				setTimeout(async () => {
					try {
						await sendVoIPTokenToBackend(storedToken);
						hasSentTokenRef.current = true;
					} catch (error) {
						console.error("❌ Error re-sending stored token:", error);
					}
				}, 2000);
			} else {
				console.log("ℹ️ No stored VoIP token found. Waiting for PushKit registration...");
				console.log('ℹ️ Token will be received via "register" event when PushKit registers');
			}
		} catch (error) {
			console.error("❌ Error checking stored VoIP token:", error);
		}
	}, [sendVoIPTokenToBackend]);

	useEffect(() => {
		// Only setup VoIP if user is logged in
		if (!userInfo?.id) {
			console.log("ℹ️ User not logged in, skipping VoIP setup");
			return;
		}

		console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
		console.log("🚀 INITIALIZING VoIP PUSH NOTIFICATIONS");
		console.log("👤 User ID:", userInfo.id);
		console.log("📱 Platform:", Platform.OS);
		console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

		// Setup VoIP push notifications
		// Note: We're NOT calling registerVoipToken() explicitly to avoid crashes
		// iOS will auto-register when listeners are added, or when the app needs it
		if (Platform.OS === "ios") {
			setupIOSVoIP();

			// Check if we have a stored token from previous session
			// If yes, re-send it to backend to ensure it's up to date
			checkAndResendStoredToken();
		} else if (Platform.OS === "android") {
			setupAndroidFullScreen();
		}

		return () => {
			// Cleanup iOS listeners
			if (Platform.OS === "ios") {
				try {
					const cleanupModule = VoIPEventEmitter || VoIPPushNotification;
					const removeMethod = cleanupModule?.removeListener || cleanupModule?.removeEventListener || cleanupModule?.off;

					if (removeMethod && typeof removeMethod === "function") {
						if (registerListenerRef.current) {
							try {
								removeMethod.call(cleanupModule, "register", registerListenerRef.current);
							} catch (e) {
								if (registerListenerRef.current?.remove) {
									registerListenerRef.current.remove();
								}
							}
							registerListenerRef.current = null;
						}
						if (notificationListenerRef.current) {
							try {
								removeMethod.call(cleanupModule, "notification", notificationListenerRef.current);
							} catch (e) {
								if (notificationListenerRef.current?.remove) {
									notificationListenerRef.current.remove();
								}
							}
							notificationListenerRef.current = null;
						}
						if (eventsListenerRef.current) {
							try {
								removeMethod.call(cleanupModule, "didLoadWithEvents", eventsListenerRef.current);
							} catch (e) {
								if (eventsListenerRef.current?.remove) {
									eventsListenerRef.current.remove();
								}
							}
							eventsListenerRef.current = null;
						}
					} else {
						// Fallback: try to remove subscriptions directly
						[registerListenerRef.current, notificationListenerRef.current, eventsListenerRef.current].forEach((sub) => {
							if (sub?.remove) {
								try {
									sub.remove();
								} catch (e) {
									// Ignore cleanup errors
								}
							}
						});
					}
				} catch (error) {
					console.warn("⚠️ Error cleaning up iOS VoIP listeners:", error);
				}
			}

			// Cleanup CallKeep listeners (iOS)
			if (Platform.OS === "ios" && RNCallKeep?.removeEventListener) {
				try {
					if (callKeepAnswerRef.current?.remove) callKeepAnswerRef.current.remove();
					if (callKeepEndRef.current?.remove) callKeepEndRef.current.remove();
					callKeepAnswerRef.current = null;
					callKeepEndRef.current = null;
				} catch (error) {
					console.warn("⚠️ Error cleaning up CallKeep listeners:", error);
				}
			}

			// Cleanup Android listeners
			if (Platform.OS === "android" && RNNotificationCall) {
				try {
					if (answerListenerRef.current) {
						RNNotificationCall.removeEventListener("answer", answerListenerRef.current);
						answerListenerRef.current = null;
					}
					if (declineListenerRef.current) {
						RNNotificationCall.removeEventListener("decline", declineListenerRef.current);
						declineListenerRef.current = null;
					}
				} catch (error) {
					console.warn("⚠️ Error cleaning up Android listeners:", error);
				}
			}

			// Clear refs
			voipTokenRef.current = "";
			isHandlingVoIPCall.current = false;
		};
	}, [userInfo?.id]);

	/**
	 * Setup iOS VoIP Push Notifications (PushKit)
	 * This runs alongside FCM - doesn't interfere
	 */
	const setupIOSVoIP = () => {
		console.log("📱 Setting up iOS VoIP Push Notifications...");

		// Prefer NativeEventEmitter if available (more reliable)
		let eventEmitter: any = null;
		let nativeModule: any = null;

		if (VoIPEventEmitter) {
			eventEmitter = VoIPEventEmitter;
			nativeModule = RNVoipPushNotificationModule;
			console.log("✅ Using pre-created NativeEventEmitter");
		} else if (RNVoipPushNotificationModule) {
			try {
				const { NativeEventEmitter } = require("react-native");
				eventEmitter = new NativeEventEmitter(RNVoipPushNotificationModule);
				nativeModule = RNVoipPushNotificationModule;
				console.log("✅ Created NativeEventEmitter from native module");
			} catch (err) {
				console.error("❌ Failed to create NativeEventEmitter:", err);
			}
		}

		// Fallback to VoIPPushNotification if NativeEventEmitter not available
		if (!eventEmitter && VoIPPushNotification) {
			// Check if VoIPPushNotification is usable
			if (typeof VoIPPushNotification === "function" && !VoIPPushNotification.addEventListener && !VoIPPushNotification.addListener) {
				console.error("❌ VoIPPushNotification is a function without event methods");
				console.log("ℹ️ Trying NativeModules directly...");

				try {
					const { NativeModules, NativeEventEmitter } = require("react-native");
					const module = NativeModules.RNVoipPushNotification;
					if (module) {
						eventEmitter = new NativeEventEmitter(module);
						nativeModule = module;
						console.log("✅ Created NativeEventEmitter from NativeModules");
					}
				} catch (err) {
					console.error("❌ Failed to create from NativeModules:", err);
				}
			} else {
				eventEmitter = VoIPPushNotification;
				console.log("✅ Using VoIPPushNotification directly");
			}
		}

		if (!eventEmitter) {
			console.error("❌ No usable VoIP push notification module found");
			console.log("📱 VoIPPushNotification:", !!VoIPPushNotification, typeof VoIPPushNotification);
			console.log("📱 RNVoipPushNotificationModule:", !!RNVoipPushNotificationModule);
			console.log("📱 VoIPEventEmitter:", !!VoIPEventEmitter);
			return;
		}

		// Use eventEmitter for all operations
		const voipModule = eventEmitter;
		const voipNative = nativeModule;

		console.log("📱 VoIP module type:", typeof voipModule);
		console.log("📱 Has addListener:", typeof voipModule?.addListener === "function");
		console.log("📱 Has addEventListener:", typeof voipModule?.addEventListener === "function");

		const availableMethods = Object.keys(voipModule || {}).filter((key) => typeof voipModule[key] === "function");
		console.log("📱 Available methods:", availableMethods.join(", ") || "none");
		if (voipNative) {
			const nativeMethods = Object.keys(voipNative || {}).filter((key) => typeof voipNative[key] === "function");
			console.log("📱 Native module methods:", nativeMethods.join(", ") || "none");
		}

		// Register for VoIP push token (different from FCM token)
		const addListener = (event: string, handler: Function) => {
			try {
				// Try NativeEventEmitter addListener first (most reliable)
				if (typeof voipModule.addListener === "function") {
					console.log(`📱 Using addListener (NativeEventEmitter) for '${event}'`);
					const subscription = voipModule.addListener(event, handler);
					console.log(`✅ Successfully added listener for '${event}'`);
					return subscription;
				} else if (typeof voipModule.addEventListener === "function") {
					console.log(`📱 Using addEventListener for '${event}'`);
					const result = voipModule.addEventListener(event, handler);
					console.log(`✅ Successfully added listener for '${event}'`);
					return result;
				} else if (typeof voipModule.on === "function") {
					console.log(`📱 Using on for '${event}'`);
					voipModule.on(event, handler);
					console.log(`✅ Successfully added listener for '${event}'`);
					return handler;
				}
				throw new Error(`No event listener method available. Available methods: ${availableMethods.join(", ")}`);
			} catch (error: any) {
				console.error(`❌ Error adding listener for '${event}':`, error);
				console.error(`❌ Error message:`, error?.message);
				console.error(`❌ Error stack:`, error?.stack);
				throw error;
			}
		};

		try {
			// Create minimal callback - just log token, nothing else
			const tokenCallback = (token: any) => {
				// Absolute minimum - just log
				console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
				console.log("✅ VoIP TOKEN RECEIVED");
				console.log("TOKEN:", String(token || "NO TOKEN"));
				console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

				// Store token
				if (token && typeof token === "string") {
					voipTokenRef.current = token;
					hasSentTokenRef.current = false; // Reset flag when new token received

					// Store in AsyncStorage immediately
					AsyncStorage.setItem(VOIP_TOKEN_STORAGE_KEY, token).catch((error) => {
						console.warn("⚠️ Failed to save token to AsyncStorage:", error);
					});

					// Send to backend much later
					setTimeout(() => {
						(async () => {
							try {
								if (userInfo?.id && typeof sendVoIPTokenToBackend === "function") {
									await sendVoIPTokenToBackend(token);
								}
							} catch (e: any) {
								console.error("Error sending token:", e?.message);
							}
						})();
					}, 3000);
				}
			};

			registerListenerRef.current = addListener("register", tokenCallback);
			console.log("✅ Register listener set up successfully");
		} catch (error: any) {
			console.error("❌ Failed to set up register listener:", error);
			console.error("❌ Error details:", error?.message, error?.stack);
		}

		try {
			// Handle incoming VoIP push notification
			notificationListenerRef.current = addListener("notification", (notification: any) => {
				try {
					console.log("📞 VoIP Push Notification received:", notification);

					if (isHandlingVoIPCall.current) {
						console.log("⏳ Already handling a VoIP call, skipping...");
						return;
					}

					const data = notification?.payload || notification?.data || notification;

					if (data?.type === "INCOMING_CALL" || data?.channel_id) {
						isHandlingVoIPCall.current = true;
						handleIncomingVoIPCall(data);
					}
				} catch (error: any) {
					console.error("❌ Error in notification event callback:", error);
					console.error("❌ Error message:", error?.message);
					console.error("❌ Error stack:", error?.stack);
					isHandlingVoIPCall.current = false; // Reset flag on error
				}
			});
			console.log("✅ Notification listener set up successfully");
		} catch (error: any) {
			console.error("❌ Failed to set up notification listener:", error);
			console.error("❌ Error details:", error?.message, error?.stack);
		}

		try {
			// Handle queued VoIP push events (when app was terminated)
			eventsListenerRef.current = addListener("didLoadWithEvents", (events: any[]) => {
				try {
					console.log("📱 VoIP Push loaded events:", events?.length || 0);

					if (!Array.isArray(events)) {
						console.warn("⚠️ didLoadWithEvents received non-array:", events);
						return;
					}

					// Process queued events
					events.forEach((event: any) => {
						try {
							if (event?.name === "notification" && event?.data) {
								const data = event.data?.payload || event.data?.data || event.data;
								if (data?.type === "INCOMING_CALL" || data?.channel_id) {
									handleIncomingVoIPCall(data);
								}
							}
						} catch (error: any) {
							console.error("❌ Error processing queued event:", error);
						}
					});
				} catch (error: any) {
					console.error("❌ Error in didLoadWithEvents callback:", error);
					console.error("❌ Error message:", error?.message);
					console.error("❌ Error stack:", error?.stack);
				}
			});
			console.log("✅ didLoadWithEvents listener set up successfully");
		} catch (error: any) {
			console.error("❌ Failed to set up didLoadWithEvents listener:", error);
			console.error("❌ Error details:", error?.message, error?.stack);
		}

		// CallKeep: tell system app is reachable (required when displayCallReachabilityTimeout is set)
		if (RNCallKeep?.setReachable) {
			RNCallKeep.setReachable();
			console.log("✅ CallKeep setReachable() called");
		}

		// CallKeep: listen for answer/end from native CallKit UI (when user answers or declines from lock screen)
		if (RNCallKeep?.addEventListener) {
			callKeepAnswerRef.current = RNCallKeep.addEventListener("answerCall", ({ callUUID }: { callUUID: string }) => {
				console.log("📞 CallKeep: User answered from CallKit, callUUID:", callUUID);
				handleCallAnswer({ channel_id: callUUID });
			});
			callKeepEndRef.current = RNCallKeep.addEventListener("endCall", ({ callUUID }: { callUUID: string }) => {
				console.log("📞 CallKeep: User ended/declined from CallKit, callUUID:", callUUID);
				handleCallDecline({ channel_id: callUUID });
			});
			console.log("✅ CallKeep answer/end listeners set up");
		}

		// Call registerVoipToken() to trigger PushKit - AppDelegate now has PKPushRegistryDelegate
		try {
			const VoipModule = require("react-native-voip-push-notification").default;
			if (VoipModule?.registerVoipToken && typeof VoipModule.registerVoipToken === "function") {
				VoipModule.registerVoipToken();
				console.log("✅ registerVoipToken() called - PushKit registration triggered");
			}
		} catch (err: any) {
			console.error("❌ Failed to call registerVoipToken:", err?.message);
		}
		console.log("📱 Waiting for VoIP token from native PushKit...");
	};

	/**
	 * Setup Android Full-Screen Call Notification
	 * Listens for high-priority FCM notifications with full-screen intent
	 */
	const setupAndroidFullScreen = () => {
		if (!RNNotificationCall) {
			console.log("ℹ️ Full-screen notification not available (package not installed)");
			return;
		}

		console.log("📱 Setting up Android Full-Screen Call Notifications...");

		try {
			// Configure full-screen notification if needed
			if (typeof RNNotificationCall.configure === "function") {
				RNNotificationCall.configure({
					// Add configuration based on your library docs
				});
			}

			// Listen for answer events
			if (typeof RNNotificationCall.addEventListener === "function") {
				answerListenerRef.current = RNNotificationCall.addEventListener("answer", (data: any) => {
					console.log("📞 Android call answered:", data);
					handleCallAnswer(data);
				});

				// Listen for decline events (use 'endCall' not 'decline')
				declineListenerRef.current = RNNotificationCall.addEventListener("endCall", (data: any) => {
					console.log("📞 Android call declined:", data);
					handleCallDecline(data);
				});
			}

			console.log("✅ Android Full-Screen notifications configured");
		} catch (error) {
			console.error("❌ Error setting up Android Full-Screen:", error);
		}
	};

	/**
	 * Handle incoming VoIP call
	 * Shows native call UI and navigates to IncomingCall screen
	 */
	const handleIncomingVoIPCall = (data: VoIPCallData) => {
		console.log("📞 Handling incoming VoIP call:", data);

		if (!data.channel_id) {
			console.error("❌ Missing channel_id in VoIP call data");
			isHandlingVoIPCall.current = false;
			return;
		}

		// Extract call data
		const callUiType = data.call_ui_type || "store";
		const callerId = data.caller_id || "";
		const callerName = data.caller_name || data.caller_full_name || "Unknown";
		const callerFullName = data.caller_full_name || "";
		const callerProfileImage = data.caller_profile_image_url || "";
		const callType = data.call_type || "audio";
		const callRequest = data.call_request || "";
		const token = data.token || "";
		// Use call_uuid if available, otherwise channel_id
		const callUuid = data.call_uuid || data.channel_id;
		const shouldShowNativeUI = data.native_call_ui === "true" || data.native_call_ui === true;

		// For Android: Display full-screen notification (only if native_call_ui flag is true)
		if (shouldShowNativeUI && Platform.OS === "android" && RNNotificationCall) {
			try {
				console.log("📱 Displaying Android full-screen call UI");

				if (typeof RNNotificationCall.displayNotification === "function") {
					const avatarUrl = callerProfileImage || null;
					const isVideoCall = callType === "video";

					// Use displayNotification with correct parameters
					RNNotificationCall.displayNotification(
						callUuid, // uuid - Use call_uuid if available
						avatarUrl, // avatar (can be null)
						30000, // timeout in milliseconds (30 seconds)
						{
							channelId: "call_notifications",
							channelName: "Incoming Calls",
							notificationIcon: "ic_launcher", // mipmap icon name
							notificationTitle: callerName,
							notificationBody: callRequest || "Incoming call",
							answerText: "Answer",
							declineText: "Decline",
							notificationColor: "#0B5297",
							isVideo: isVideoCall,
							payload: JSON.stringify({
								channel_id: data.channel_id,
								call_uuid: callUuid,
								caller_id: callerId,
								caller_name: callerName,
								call_type: callType,
								call_ui_type: callUiType,
								call_request: callRequest,
								token: token,
							}),
						}
					);
					console.log("✅ Android full-screen call UI displayed via displayNotification");
				} else {
					console.warn("⚠️ displayNotification method not found in full-screen notification library");
					console.log("📱 Available methods:", Object.keys(RNNotificationCall || {}));
				}
			} catch (error) {
				console.error("❌ Error displaying Android full-screen call UI:", error);
			}
		} else if (!shouldShowNativeUI) {
			console.log("ℹ️ native_call_ui flag is false, skipping full-screen UI");
		}

		// Navigate to IncomingCall screen (native UI will be shown by CallKit on iOS)
		router.replace({
			pathname: "/(call)/IncomingCall",
			params: {
				channel_id: data.channel_id,
				autoAccept: "false",
				call_ui_type: callUiType,
				...(callerId && { caller_id: callerId }),
				...(callerName && { caller_name: callerName }),
				...(callerFullName && { caller_full_name: callerFullName }),
				...(callerProfileImage && { caller_profile_image_url: callerProfileImage }),
				...(callType && { call_type: callType }),
				...(callRequest && { call_request: callRequest }),
				...(token && { token }),
			},
		});

		// Reset after delay
		setTimeout(() => {
			isHandlingVoIPCall.current = false;
		}, 3000);
	};

	/**
	 * Handle call answer (Android)
	 */
	const handleCallAnswer = (data: any) => {
		console.log("📞 Call answered from notification:", data);
		// Navigate to active call screen or handle answer logic
		if (data?.channel_id) {
			router.replace({
				pathname: "/(call)/ActiveCall",
				params: {
					channel_id: data.channel_id,
					...data,
				},
			});
		}
	};

	/**
	 * Handle call decline (Android)
	 */
	const handleCallDecline = (data: any) => {
		console.log("📞 Call declined from notification:", data);
		// Handle decline logic - maybe send decline to backend
		if (data?.channel_id) {
			// Call your decline API here
			apiCall(`/call/${data.channel_id}/decline`, "POST", {}).catch(console.error);
		}
	};

	return {
		voipToken: voipTokenRef.current,
	};
};

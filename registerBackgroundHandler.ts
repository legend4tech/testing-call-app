/**
 * FCM Background Message Handler
 *
 * This file MUST be imported at the very top of app/_layout.tsx.
 * It registers the handler that runs when push notifications arrive
 * while the app is in background or closed.
 *
 * CRITICAL: With expo-router, package.json "main" is "expo-router/entry",
 * so index.js is never loaded. This file ensures the handler gets registered.
 */
import messaging from "@react-native-firebase/messaging";

messaging().setBackgroundMessageHandler(async (remoteMessage) => {
  console.log("📬 Background notification received (app closed/background):", remoteMessage?.messageId);
  console.log("📬 Notification type:", remoteMessage?.data?.type);
  console.log("📬 Full notification data:", JSON.stringify(remoteMessage?.data, null, 2));
  console.log("📬 Notification title:", remoteMessage?.notification?.title);
  console.log("📬 Notification body:", remoteMessage?.notification?.body);

  const notificationType = remoteMessage?.data?.type;

  // Persist last FCM received for debug verification (did backend send when app was closed?)
  try {
    const AsyncStorage = require("@react-native-async-storage/async-storage").default;
    await AsyncStorage.setItem(
      "lastFcmReceived",
      JSON.stringify({
        timestamp: Date.now(),
        type: notificationType,
        channel_id: remoteMessage?.data?.channel_id,
        caller_name: remoteMessage?.data?.caller_name,
        has_notification: !!remoteMessage?.notification,
      })
    );
  } catch (e) {
    // Ignore storage errors
  }

  // Handle incoming call notifications in background/closed state
  if (notificationType === "INCOMING_CALL") {
    console.log("📞 Incoming call notification received in background/closed state");
    const channelId = remoteMessage.data?.channel_id;
    const callUuid = remoteMessage.data?.call_uuid || channelId;
    const action = remoteMessage.data?.action || remoteMessage.data?.click_action;
    // Default to true for INCOMING_CALL - always show full-screen when app is closed
    // Backend may send native_call_ui: "true" but we don't require it
    const shouldShowNativeUI =
      remoteMessage.data?.native_call_ui === "false"
        ? false
        : true;

    // CRITICAL: When app is closed, FCM displays the notification ONLY if
    // the backend sends BOTH "notification" (title, body) AND "data" fields.
    if (!remoteMessage.notification) {
      console.error("❌ CRITICAL: Backend sent notification without 'notification' field!");
      console.error("❌ When app is closed, FCM requires: { notification: { title, body }, data: {...} }");
    } else {
      console.log("✅ Notification field present - FCM will display when app is closed");
    }

    // Display Android full-screen call UI (always for INCOMING_CALL when app is closed)
    if (shouldShowNativeUI) {
      try {
        const { Platform } = require("react-native");
        if (Platform.OS === "android") {
          const RNNotificationCall = require("react-native-full-screen-notification-incoming-call");
          const fullScreenModule = RNNotificationCall.default || RNNotificationCall;

          if (fullScreenModule && typeof fullScreenModule.displayNotification === "function") {
            const callerName =
              remoteMessage.data?.caller_name || remoteMessage.data?.caller_full_name || "Unknown";
            const callerProfileImage = remoteMessage.data?.caller_profile_image_url || null;
            const isVideoCall =
              remoteMessage.data?.has_video === "true" || remoteMessage.data?.call_type === "video";

            fullScreenModule.displayNotification(
              callUuid,
              callerProfileImage,
              30000,
              {
                channelId: "call_notifications",
                channelName: "Incoming Calls",
                notificationIcon: "ic_launcher",
                notificationTitle: callerName,
                notificationBody:
                  remoteMessage.notification?.body || remoteMessage.data?.call_request || "Incoming call",
                answerText: "Answer",
                declineText: "Decline",
                notificationColor: "#0B5297",
                isVideo: isVideoCall,
                payload: JSON.stringify(remoteMessage.data || {}),
              }
            );
            console.log("✅ Android full-screen call UI displayed from background/closed state");
          } else {
            console.warn("⚠️ displayNotification method not found in full-screen notification library");
          }
        }
      } catch (error: any) {
        console.error("❌ Error displaying full-screen call UI in background:", error?.message);
      }
    } else {
      console.log("ℹ️ native_call_ui is false - FCM will show standard notification");
    }

    // Store action for when app opens (user tapped Accept/Decline on notification)
    if (action && typeof action === "string") {
      console.log("🔗 Background action button pressed:", action);
      try {
        const AsyncStorage = require("@react-native-async-storage/async-storage").default;
        await AsyncStorage.setItem(
          "pendingCallAction",
          JSON.stringify({
            action: action.includes("accept") ? "accept" : "end",
            channelId,
            callUuid,
            timestamp: Date.now(),
            callerId: remoteMessage.data?.caller_id,
            callerName: remoteMessage.data?.caller_name,
            callerFullName: remoteMessage.data?.caller_full_name,
            callType: remoteMessage.data?.call_type || "audio",
            callUiType: remoteMessage.data?.call_ui_type || "store",
            callRequest: remoteMessage.data?.call_request,
          })
        );
        console.log("✅ Stored pending call action for when app opens");
      } catch (storageError: any) {
        console.error("❌ Error storing pending call action:", storageError?.message);
      }
    }

    console.log("✅ Background call notification processed");
  } else if (
    notificationType === "CHAT_MESSAGE" ||
    notificationType === "NEW_MESSAGE" ||
    notificationType === "MESSAGE_RECEIVED"
  ) {
    console.log("💬 Chat message push notification received in background/closed state");
  }
});

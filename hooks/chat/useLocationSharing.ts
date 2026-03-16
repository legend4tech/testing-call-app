import { useCallback, useEffect, useRef, useState } from "react";
import { Alert } from "react-native";
import * as Location from "expo-location";
import { GiftedChat, IMessage } from "react-native-gifted-chat";

import {
  LocationSharingSessionDto,
  MessageDto,
  SendMessageRequest,
} from "@/helpers/types/chats/chat.type";
import {
  getActiveLocationSessions,
  sendLocationUpdate,
  startLocationSharing,
  stopLocationSharing as stopLocationSharingApi,
} from "@/helpers/utils/chatApi";
import EventBus from "@/helpers/utils/eventBus";
import { chatDB } from "@/services/database/chatDatabase";
import { getMessageRecipient } from "@/utils/chat";

interface UseLocationSharingProps {
  messages: IMessage[];
  setMessages: React.Dispatch<React.SetStateAction<IMessage[]>>;
  currentUserId: string | undefined;
  conversationId: string | null;
  recipientId: string | string[] | undefined;
  storeId: string | string[] | undefined;
  chatId: string | string[] | undefined;
  userInfo: {
    id?: string;
    first_name?: string | null;
    last_name?: string | null;
    profile_image_url?: string | null;
  } | null;
  isLiveKitConnected: boolean;
  sendLiveKitMessage: ((message: MessageDto) => Promise<void>) | null;
  sendMessage: (request: SendMessageRequest) => Promise<MessageDto>;
  receivedMessageIdsRef: React.MutableRefObject<Set<string>>;
  locationSessionMap: React.MutableRefObject<Map<string, string>>;
}

interface UseLocationSharingReturn {
  activeLocationSessions: Map<string, LocationSharingSessionDto>;
  stopLocationSharing: (messageId: string) => Promise<void>;
}

export default function useLocationSharing({
  messages,
  setMessages,
  currentUserId,
  conversationId,
  recipientId,
  storeId,
  chatId,
  userInfo,
  isLiveKitConnected,
  sendLiveKitMessage,
  sendMessage,
  receivedMessageIdsRef,
  locationSessionMap,
}: UseLocationSharingProps): UseLocationSharingReturn {
  // State for countdown tick to force re-render for live location countdown
  const [, setCountdownTick] = useState(0);

  // Active location sharing sessions
  const [activeLocationSessions, setActiveLocationSessions] = useState<
    Map<string, LocationSharingSessionDto>
  >(new Map());

  // Location tracking refs
  const locationTrackingIntervalsRef = useRef<
    Map<string, ReturnType<typeof setInterval>>
  >(new Map());
  const timerIntervalsRef = useRef<Map<string, ReturnType<typeof setInterval>>>(
    new Map()
  );

  // Stop location sharing
  const stopLocationSharing = useCallback(
    async (messageId: string) => {
      // Get session_id from map first
      let sessionId = locationSessionMap.current.get(messageId);

      // If not found in map, try to extract from message data
      if (!sessionId) {
        try {
          const message = messages.find((m) => (m._id as string) === messageId);
          if (message) {
            const msgData = (message as any).messageData;
            if (msgData?.message_text) {
              const locationData = JSON.parse(msgData.message_text);
              if (
                locationData.session_id &&
                typeof locationData.session_id === "string"
              ) {
                sessionId = locationData.session_id;
                // Update the map for future reference
                locationSessionMap.current.set(
                  messageId,
                  locationData.session_id
                );
              }
            }
          }
        } catch (error) {
          console.error(
            "❌ Error extracting session_id from message data:",
            error
          );
        }
      }

      // Call backend API to stop location sharing if we have sessionId
      // This is CRITICAL - the backend will notify the other user via WebSocket/LiveKit
      if (
        sessionId &&
        typeof sessionId === "string" &&
        sessionId.trim().length > 0
      ) {
        try {
          // Validate sessionId is a valid UUID format (basic check)
          const uuidRegex =
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
          if (!uuidRegex.test(sessionId)) {
            console.warn(
              "⚠️ Invalid session_id format, skipping API call:",
              sessionId
            );
          } else {
            await stopLocationSharingApi(sessionId);
          }
        } catch (error: any) {
          console.error("❌ Failed to stop location sharing via API:", {
            error: error.message,
            response: error.response?.data,
            status: error.response?.status,
            sessionId: sessionId,
          });
          // Continue with local cleanup even if API call fails
          // The backend might have already stopped it, or there's a network issue
        }
      } else {
        console.warn(
          "⚠️ No valid session_id found for message - cannot notify backend. UI will still update."
        );
      }

      // Clear intervals regardless of whether we have sessionId
      const locationInterval =
        locationTrackingIntervalsRef.current.get(messageId);
      if (locationInterval) {
        clearInterval(locationInterval);
        locationTrackingIntervalsRef.current.delete(messageId);
      }

      const timerInterval = timerIntervalsRef.current.get(messageId);
      if (timerInterval) {
        clearInterval(timerInterval);
        timerIntervalsRef.current.delete(messageId);
      }

      // Remove from session maps if we had a sessionId
      if (sessionId) {
        locationSessionMap.current.delete(messageId);
        setActiveLocationSessions((prev) => {
          const updated = new Map(prev);
          updated.delete(sessionId);
          return updated;
        });
      }

      // ALWAYS update message to inactive - this ensures UI shows "Ended" even if no sessionId
      // Use a new object reference to force re-render without duplicates
      setMessages((prev) => {
        let hasUpdate = false;
        const updated = prev.map((msg) => {
          if (msg._id === messageId) {
            try {
              const locationData = JSON.parse(
                (msg as any).messageData.message_text || "{}"
              );
              // Only update if not already ended
              if (
                locationData.is_active !== false ||
                locationData.status !== "ended"
              ) {
                locationData.is_active = false;
                locationData.status = "ended";
                // Update ended_at to current time if not already set (so "Ended" shows correct time)
                if (!locationData.ended_at) {
                  locationData.ended_at = new Date().toISOString();
                }
                hasUpdate = true;

                // Create new object references
                const updatedMessageData = {
                  ...(msg as any).messageData,
                  message_text: JSON.stringify(locationData),
                  sync_status: "synced",
                };

                // Update SQLite
                if (currentUserId) {
                  chatDB
                    .initialize()
                    .then(() => {
                      chatDB.saveMessage(
                        updatedMessageData,
                        currentUserId,
                        "synced"
                      );
                    })
                    .catch((error) => {
                      console.error("❌ Error updating SQLite:", error);
                    });
                }

                // Return new object reference to force re-render
                return { ...msg, messageData: updatedMessageData };
              }
            } catch (error) {
              console.error("❌ Error stopping location sharing:", error);
            }
            return msg;
          }
          return msg;
        });
        // Return new array reference only if we updated something
        return hasUpdate ? updated : prev;
      });
    },
    [currentUserId, messages, setMessages, locationSessionMap]
  );

  // Start location tracking for a live location message
  const startLocationTracking = useCallback(
    (messageId: string, durationMinutes: number, sessionId?: string) => {
      // Validate messageId first
      if (
        !messageId ||
        messageId.includes("undefined") ||
        messageId === "location-undefined"
      ) {
        console.error(
          "❌ Cannot start location tracking: invalid message ID:",
          messageId
        );
        return;
      }

      // Get session_id from map if not provided
      let finalSessionId =
        sessionId || locationSessionMap.current.get(messageId);

      // If not found, try to extract from message data as fallback
      if (!finalSessionId) {
        const message = messages.find((m) => (m._id as string) === messageId);
        if (message) {
          try {
            const msgData = (message as any).messageData;
            if (msgData?.message_text) {
              const locationData = JSON.parse(msgData.message_text);
              if (locationData.session_id) {
                finalSessionId = locationData.session_id;
                locationSessionMap.current.set(messageId, finalSessionId || "");
              }
            }
          } catch (error) {
            console.error(
              "❌ Failed to extract session_id from message data:",
              error
            );
          }
        }
      }

      if (!finalSessionId) {
        console.error(
          "❌ Cannot start location tracking: session_id not found for message:",
          messageId
        );
        return;
      }

      // Get session to check expiration
      const session = activeLocationSessions.get(finalSessionId);
      if (!session) {
        console.warn(
          "⚠️ Session not found in activeLocationSessions, will check on first update"
        );
      }

      // Clear any existing interval for this message
      const existingInterval =
        locationTrackingIntervalsRef.current.get(messageId);
      if (existingInterval) {
        clearInterval(existingInterval);
      }

      // Update location every 30 seconds
      const interval = setInterval(async () => {
        try {
          // Check if session is still active
          const currentSession = activeLocationSessions.get(finalSessionId!);
          if (currentSession && currentSession.status !== "active") {
            stopLocationSharing(messageId);
            return;
          }

          // Check expiration
          if (currentSession?.expires_at) {
            const expiresAt = new Date(currentSession.expires_at);
            if (new Date() > expiresAt) {
              stopLocationSharing(messageId);
              return;
            }
          }

          const { status } = await Location.getForegroundPermissionsAsync();
          if (status !== "granted") {
            console.warn(
              "📍 Location permission not granted, stopping tracking"
            );
            stopLocationSharing(messageId);
            return;
          }

          const currentLocation = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          });

          // Send location update to backend via API
          try {
            await sendLocationUpdate(finalSessionId!, {
              latitude: currentLocation.coords.latitude,
              longitude: currentLocation.coords.longitude,
              accuracy: currentLocation.coords.accuracy || undefined,
              heading: currentLocation.coords.heading || undefined,
              speed: currentLocation.coords.speed || undefined,
            });
          } catch (updateError: any) {
            console.error("❌ Failed to send location update:", updateError);
            // Continue tracking - will retry on next interval
            // Don't stop tracking on API errors (network issues, etc.)
          }

          // Update message in state for UI
          setMessages((prev) => {
            return prev.map((msg) => {
              if (msg._id === messageId) {
                try {
                  const locationData = JSON.parse(
                    (msg as any).messageData.message_text || "{}"
                  );
                  locationData.latitude = currentLocation.coords.latitude;
                  locationData.longitude = currentLocation.coords.longitude;
                  (msg as any).messageData.message_text =
                    JSON.stringify(locationData);
                } catch (error) {
                  console.error(
                    "❌ Error updating location data in state:",
                    error
                  );
                }
                return msg;
              }
              return msg;
            });
          });
        } catch (error) {
          console.error("❌ Error updating location:", error);
          // Continue tracking - will retry on next interval
        }
      }, 30000); // Every 30 seconds

      locationTrackingIntervalsRef.current.set(messageId, interval);

      // Start timer interval for UI updates and expiration check
      const timerInterval = setInterval(() => {
        // Update countdown tick to force re-render for all active live locations
        setCountdownTick((prev) => prev + 1);

        setMessages((prev) => {
          let hasUpdate = false;
          const updated = prev.map((msg) => {
            if (msg._id === messageId) {
              try {
                const msgData = (msg as any).messageData;
                if (msgData?.message_text) {
                  const locationData = JSON.parse(msgData.message_text);
                  // Only check expiration if still active
                  if (
                    locationData.is_active === true &&
                    locationData.expires_at
                  ) {
                    const expiresAt = new Date(locationData.expires_at);
                    const now = new Date();
                    if (now >= expiresAt) {
                      // Time has elapsed, mark as inactive
                      locationData.is_active = false;
                      locationData.status = "ended";
                      // Set ended_at to current time if not already set
                      if (!locationData.ended_at) {
                        locationData.ended_at = now.toISOString();
                      }
                      hasUpdate = true;
                      // Create new object references
                      const updatedMessageData = {
                        ...msgData,
                        message_text: JSON.stringify(locationData),
                      };
                      // Clear intervals
                      const locationInterval =
                        locationTrackingIntervalsRef.current.get(messageId);
                      if (locationInterval) {
                        clearInterval(locationInterval);
                        locationTrackingIntervalsRef.current.delete(messageId);
                      }
                      const timerInt = timerIntervalsRef.current.get(messageId);
                      if (timerInt) {
                        clearInterval(timerInt);
                        timerIntervalsRef.current.delete(messageId);
                      }
                      // Return updated message with new references
                      return { ...msg, messageData: updatedMessageData };
                    }
                  }
                }
              } catch (error) {
                console.error("❌ Error checking expiration in timer:", error);
              }
              // Return unchanged message
              return msg;
            }
            return msg;
          });
          // Only return new array if we actually updated something
          return hasUpdate ? updated : prev;
        });
      }, 1000); // Update timer every second for smooth countdown

      timerIntervalsRef.current.set(messageId, timerInterval);
    },
    [activeLocationSessions, messages, stopLocationSharing, setMessages, locationSessionMap]
  );

  // Handle live location sharing
  const handleSendLiveLocation = useCallback(
    async (
      location: { latitude: number; longitude: number },
      durationMinutes: number,
      comment?: string
    ) => {
      if (!currentUserId || !location?.latitude || !location?.longitude) {
        console.error(
          "❌ Cannot send live location: missing user ID or location data"
        );
        Alert.alert("Error", "Cannot send live location: invalid data.");
        return;
      }

      // Determine recipient_id or store_id using helper
      const { finalRecipientId, finalStoreId } = getMessageRecipient({
        recipientId: recipientId as string | undefined,
        storeId: storeId as string | undefined,
        chatId: chatId as string | undefined,
      });

      if (!finalRecipientId && !finalStoreId) {
        Alert.alert(
          "Error",
          "Cannot send live location: No recipient specified."
        );
        return;
      }

      try {
        // Call backend API to start location sharing session
        const session = await startLocationSharing({
          recipient_id: finalRecipientId,
          store_id: finalStoreId,
          conversation_id: conversationId || undefined,
          duration_minutes: durationMinutes,
        });

        // Validate session_id exists
        if (!session.session_id) {
          throw new Error("Session ID not returned from server");
        }

        // Store session_id mapped to message_id (we'll get message from backend response or WebSocket)
        // Use a unique temp ID with timestamp to avoid duplicate keys
        const tempMessageId = `temp-location-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        locationSessionMap.current.set(tempMessageId, session.session_id);

        // Store session in activeLocationSessions
        setActiveLocationSessions((prev) => {
          const updated = new Map(prev);
          updated.set(session.session_id, session);
          return updated;
        });

        // The backend creates the location sharing message automatically
        // We'll receive it via WebSocket/LiveKit, but we can also fetch it
        // For now, create an optimistic message that will be replaced when we get the real one
        const optimisticMessage: IMessage = {
          _id: tempMessageId,
          text: comment || "📍 Live location",
          createdAt: new Date(session.started_at),
          user: {
            _id: currentUserId,
            name: userInfo?.first_name
              ? `${userInfo.first_name} ${userInfo.last_name || ""}`.trim()
              : "You",
            avatar: userInfo?.profile_image_url || undefined,
          },
          sent: true,
          received: false,
          type: "live_location",
        } as any;

        // Parse session metadata for message_text
        // Include initial latitude/longitude so the message can render immediately
        const locationData = {
          session_id: session.session_id,
          status: session.status,
          started_at: session.started_at,
          expires_at: session.expires_at,
          is_active: session.status === "active",
          comment: comment || null,
          latitude: location.latitude, // Add initial location
          longitude: location.longitude, // Add initial location
        };

        const optimisticMessageData: MessageDto & {
          sync_status?: string;
        } = {
          id: tempMessageId,
          message_text: JSON.stringify(locationData),
          sender_id: currentUserId || "1",
          conversation_id:
            session.conversation_id || conversationId || tempMessageId,
          created_at: session.started_at,
          message_type: "live_location",
          read_at: null,
          sync_status: "synced",
        };

        (optimisticMessage as any).messageData = optimisticMessageData;

        // Add optimistic message to UI using GiftedChat.append for proper ordering
        setMessages((prev) => {
          const updated = GiftedChat.append(prev, [optimisticMessage]);
          return updated;
        });

        // Persist in SQLite
        try {
          await chatDB.initialize();
          await chatDB.saveMessage(
            optimisticMessageData,
            currentUserId,
            "synced"
          );
        } catch (error) {
          console.error(
            "❌ Failed to save location sharing message to SQLite:",
            error
          );
        }

        // Send first location update immediately
        try {
          await sendLocationUpdate(session.session_id, {
            latitude: location.latitude,
            longitude: location.longitude,
          });
        } catch (error) {
          console.error("❌ Failed to send initial location update:", error);
          // Continue anyway - tracking will retry
        }

        // Start location tracking
        startLocationTracking(
          tempMessageId,
          durationMinutes,
          session.session_id
        );

        // Send via LiveKit if connected (backend will also send, but we can send for immediate delivery)
        if (isLiveKitConnected && sendLiveKitMessage) {
          try {
            const liveKitMessage: MessageDto = {
              id: tempMessageId,
              conversation_id:
                session.conversation_id || conversationId || tempMessageId,
              sender_id: currentUserId || "1",
              sender_name: userInfo?.first_name || undefined,
              sender_full_name: userInfo?.first_name
                ? `${userInfo.first_name} ${userInfo.last_name || ""}`.trim()
                : undefined,
              sender_profile_image_url: userInfo?.profile_image_url || null,
              message_text: JSON.stringify(locationData),
              message_type: "live_location",
              created_at: session.started_at,
              read_at: null,
            };

            await sendLiveKitMessage(liveKitMessage);
            receivedMessageIdsRef.current.add(tempMessageId);
          } catch (error) {
            console.error(
              "❌ Failed to send location sharing message via LiveKit:",
              error
            );
          }
        }
      } catch (error: any) {
        console.error("❌ Failed to start location sharing:", error);
        Alert.alert(
          "Error",
          error.message || "Failed to start location sharing. Please try again."
        );
      }
    },
    [
      chatId,
      conversationId,
      currentUserId,
      recipientId,
      storeId,
      userInfo?.first_name,
      userInfo?.last_name,
      userInfo?.profile_image_url,
      isLiveKitConnected,
      sendLiveKitMessage,
      startLocationTracking,
      setMessages,
      receivedMessageIdsRef,
      locationSessionMap,
    ]
  );

  // Listen for static location shared events from LiveLocation
  useEffect(() => {
    const handleStaticLocationShared = async (data: {
      location: { latitude: number; longitude: number; accuracy?: number };
    }) => {
      if (!data?.location) return;

      // Get current user and conversation info using helper
      const { finalRecipientId, finalStoreId } = getMessageRecipient({
        recipientId: recipientId as string | undefined,
        storeId: storeId as string | undefined,
        chatId: chatId as string | undefined,
      });

      if (!finalRecipientId && !finalStoreId) {
        Alert.alert(
          "Error",
          "Cannot send location: No recipient or store specified."
        );
        return;
      }

      // Create location data as JSON string
      const locationText = JSON.stringify({
        latitude: data.location.latitude,
        longitude: data.location.longitude,
        accuracy: data.location.accuracy,
        type: "static_location",
      });

      // Create optimistic message
      const tempId = `temp-${Date.now()}-${Math.random()}`;
      const optimisticMessage: IMessage = {
        _id: tempId,
        text: locationText,
        createdAt: new Date(),
        user: {
          _id: currentUserId || "1",
          name: userInfo?.first_name
            ? `${userInfo.first_name} ${userInfo.last_name || ""}`.trim()
            : "You",
          avatar: userInfo?.profile_image_url || undefined,
        },
        sent: true,
        received: false,
        type: "location", // Use location type for rendering
      } as any;

      const optimisticMessageData = {
        id: tempId,
        message_text: locationText,
        sender_id: currentUserId || "1",
        conversation_id: conversationId || tempId,
        created_at: new Date().toISOString(),
        message_type: "text", // Backend expects text, location data is in message_text
        read_at: null,
        sync_status: "pending",
      } as MessageDto & { sync_status: string };
      (optimisticMessage as any).messageData = optimisticMessageData;

      // Add to UI
      setMessages((prev) => {
        const updated = GiftedChat.append(prev, [optimisticMessage]);
        return updated;
      });

      // Send via API
      try {
        const request: SendMessageRequest = {
          message_text: locationText,
          message_type: "text",
          conversation_id: conversationId || undefined,
        };

        if (finalRecipientId) {
          request.recipient_id = finalRecipientId;
        } else if (finalStoreId) {
          request.store_id = finalStoreId;
        }

        const response = await sendMessage(request);

        if (response) {
          receivedMessageIdsRef.current.add(response.id);
          setMessages((prev) => {
            return prev.map((msg) => {
              if (msg._id === tempId) {
                return {
                  ...msg,
                  _id: response.id,
                  messageData: {
                    ...(msg as any).messageData,
                    id: response.id,
                    sync_status: "synced",
                  },
                };
              }
              return msg;
            });
          });

          // Save to SQLite
          try {
            await chatDB.initialize();
            if (currentUserId)
              await chatDB.saveMessage(response, currentUserId, "synced");
          } catch (error) {
            console.error(
              "❌ Failed to save location message to SQLite:",
              error
            );
          }
        }
      } catch (error: any) {
        console.error("❌ Failed to send location message:", error);
        Alert.alert(
          "Error",
          error.message || "Failed to send location. Please try again."
        );
        setMessages((prev) => prev.filter((msg) => msg._id !== tempId));
      }
    };

    EventBus.on("static_location_shared", handleStaticLocationShared);

    return () => {
      EventBus.off("static_location_shared", handleStaticLocationShared);
    };
  }, [
    currentUserId,
    recipientId,
    storeId,
    chatId,
    conversationId,
    userInfo,
    sendMessage,
    setMessages,
    receivedMessageIdsRef,
  ]);

  // Listen for location sharing WebSocket events
  useEffect(() => {
    // Handle LocationSharingStarted event
    const handleLocationSharingStarted = (data: any) => {
      if (!data?.session_id) {
        console.warn("⚠️ LocationSharingStarted event missing session_id");
        return;
      }

      // Store session
      const session: LocationSharingSessionDto = {
        id: data.session_id,
        session_id: data.session_id,
        conversation_id: data.conversation_id,
        sharer_id: data.sharer_id || data.user_id,
        recipient_id: data.recipient_id,
        status: "active",
        started_at: data.started_at || new Date().toISOString(),
        expires_at: data.expires_at,
        created_at: data.created_at || new Date().toISOString(),
        updated_at: data.updated_at || new Date().toISOString(),
        sharer_name: data.sharer_name,
        sharer_full_name: data.sharer_full_name,
        recipient_name: data.recipient_name,
        recipient_full_name: data.recipient_full_name,
      };

      setActiveLocationSessions((prev) => {
        const updated = new Map(prev);
        updated.set(session.session_id, session);
        return updated;
      });

      // If this is a message we created, map it
      // Otherwise, the message will come via chat_message_received
      if (data.message_id) {
        locationSessionMap.current.set(data.message_id, session.session_id);
      }
    };

    // Handle LocationUpdateReceived event
    const handleLocationUpdateReceived = (data: any) => {
      if (!data?.session_id || !data?.latitude || !data?.longitude) {
        console.warn("⚠️ LocationUpdateReceived event missing required fields");
        return;
      }

      // Find message by session_id - try map first, then search all messages
      setMessages((prevMessages) => {
        let messageId = Array.from(locationSessionMap.current.entries()).find(
          ([_, sessionId]) => sessionId === data.session_id
        )?.[0];

        // If not found in map, search through current messages by session_id
        if (!messageId) {
          const foundMessage = prevMessages.find((msg) => {
            try {
              const msgData = (msg as any).messageData;
              if (msgData?.message_text) {
                const locationData = JSON.parse(msgData.message_text);
                return locationData.session_id === data.session_id;
              }
            } catch (error: any) {
              console.error("❌ Error parsing location data:", error);
              return false;
            }
            return false;
          });

          if (foundMessage) {
            messageId =
              typeof foundMessage._id === "string"
                ? foundMessage._id
                : String(foundMessage._id);
            // Map it for future reference
            locationSessionMap.current.set(messageId, data.session_id);
          }
        }

        if (!messageId) {
          console.warn(
            "⚠️ Location update received but message not found for session:",
            data.session_id
          );
          return prevMessages; // No change
        }

        // Update message location in state
        return prevMessages.map((msg) => {
          const msgId = typeof msg._id === "string" ? msg._id : String(msg._id);
          if (msgId === messageId) {
            try {
              const locationData = JSON.parse(
                (msg as any).messageData.message_text || "{}"
              );
              // Only update if coordinates are actually different (prevents unnecessary re-renders)
              if (
                locationData.latitude !== data.latitude ||
                locationData.longitude !== data.longitude
              ) {
                locationData.latitude = data.latitude;
                locationData.longitude = data.longitude;
                (msg as any).messageData.message_text =
                  JSON.stringify(locationData);
                return { ...msg }; // Create new object reference for React
              }
            } catch (error) {
              console.error(
                "❌ Error updating location data from update event:",
                error
              );
            }
          }
          return msg;
        });
      });
    };

    // Handle LocationSharingEnded event
    const handleLocationSharingEnded = (data: any) => {
      if (!data?.session_id) {
        console.warn("⚠️ LocationSharingEnded event missing session_id");
        return;
      }

      // Find message by session_id - try map first, then search all messages
      // Use functional state update to access current messages (no stale closure)
      setMessages((prevMessages) => {
        let messageId = Array.from(locationSessionMap.current.entries()).find(
          ([_, sessionId]) => sessionId === data.session_id
        )?.[0];

        // If not found in map, search through current messages
        if (!messageId) {
          const foundMessage = prevMessages.find((msg) => {
            try {
              const msgData = (msg as any).messageData;
              if (msgData?.message_text) {
                const locationData = JSON.parse(msgData.message_text);
                return locationData.session_id === data.session_id;
              }
            } catch (error) {
              console.error("Error parsing location data:", error);
              return false;
            }
            return false;
          });
          if (foundMessage) {
            messageId = foundMessage._id as string;
            // Update map for future reference
            locationSessionMap.current.set(messageId, data.session_id);
          }
        }

        if (!messageId) {
          console.warn(
            "⚠️ Could not find message for session_id:",
            data.session_id
          );
          return prevMessages; // Return unchanged if not found
        }

        const endedAt = data.ended_at || new Date().toISOString();

        // Update session status
        setActiveLocationSessions((prev) => {
          const updated = new Map(prev);
          const session = updated.get(data.session_id);
          if (session) {
            updated.set(data.session_id, {
              ...session,
              status: "ended",
              ended_at: endedAt,
            });
          }
          return updated;
        });

        // Update message to ended state - CREATE NEW OBJECT REFERENCE for React to detect change
        let hasUpdate = false;
        const updated = prevMessages.map((msg) => {
          if (msg._id === messageId) {
            try {
              const locationData = JSON.parse(
                (msg as any).messageData.message_text || "{}"
              );
              // Only update if not already ended to prevent double updates
              if (
                locationData.is_active !== false ||
                locationData.status !== "ended"
              ) {
                locationData.status = "ended";
                locationData.is_active = false;
                locationData.ended_at = endedAt;
                if (data.final_latitude && data.final_longitude) {
                  locationData.final_latitude = data.final_latitude;
                  locationData.final_longitude = data.final_longitude;
                }
                hasUpdate = true;
                // Create new object references to force re-render
                const updatedMessageData = {
                  ...(msg as any).messageData,
                  message_text: JSON.stringify(locationData),
                };
                return {
                  ...msg,
                  messageData: updatedMessageData,
                };
              }
            } catch (error) {
              console.error(
                "❌ Error updating location data from ended event:",
                error
              );
            }
          }
          return msg;
        });

        // Clear intervals
        const locationInterval =
          locationTrackingIntervalsRef.current.get(messageId);
        if (locationInterval) {
          clearInterval(locationInterval);
          locationTrackingIntervalsRef.current.delete(messageId);
        }
        const timerInterval = timerIntervalsRef.current.get(messageId);
        if (timerInterval) {
          clearInterval(timerInterval);
          timerIntervalsRef.current.delete(messageId);
        }

        // Only return new array if we actually updated something
        return hasUpdate ? updated : prevMessages;
      });
    };

    EventBus.on("location_sharing_started", handleLocationSharingStarted);
    EventBus.on("location_update_received", handleLocationUpdateReceived);
    EventBus.on("location_sharing_ended", handleLocationSharingEnded);

    return () => {
      EventBus.off("location_sharing_started", handleLocationSharingStarted);
      EventBus.off("location_update_received", handleLocationUpdateReceived);
      EventBus.off("location_sharing_ended", handleLocationSharingEnded);
    };
  }, [setMessages, locationSessionMap]);

  // Listen for live location shared events from LiveLocation page
  useEffect(() => {
    const handleLiveLocationShared = (data: {
      location: { latitude: number; longitude: number };
      durationMinutes: number;
      comment?: string;
    }) => {
      if (!data?.location) return;
      handleSendLiveLocation(data.location, data.durationMinutes, data.comment);
    };

    EventBus.on("live_location_shared", handleLiveLocationShared);

    return () => {
      EventBus.off("live_location_shared", handleLiveLocationShared);
    };
  }, [handleSendLiveLocation]);

  // Restore active location sharing sessions on mount
  useEffect(() => {
    const restoreActiveSessions = async () => {
      if (!currentUserId) return;

      try {
        const sessions = await getActiveLocationSessions();

        if (sessions.length === 0) {
          return;
        }

        // Restore sessions
        const sessionsMap = new Map<string, LocationSharingSessionDto>();
        sessions.forEach((session) => {
          sessionsMap.set(session.session_id, session);
        });
        setActiveLocationSessions(sessionsMap);

        // For each active session, we need to find the corresponding message
        // and restart tracking. Since we don't have message_id from the API,
        // we'll need to match by conversation_id and message_type
        sessions.forEach((session) => {
          if (session.status === "active" && session.expires_at) {
            const expiresAt = new Date(session.expires_at);
            if (new Date() < expiresAt) {
              // Session is still active and not expired
              // Find message in current messages by conversation_id and type
              const matchingMessage = messages.find((msg) => {
                const msgData = (msg as any).messageData;
                if (!msgData) return false;
                const isLocationMessage =
                  msgData.message_type === "live_location";
                const matchesConversation =
                  msgData.conversation_id === session.conversation_id;
                return isLocationMessage && matchesConversation;
              });

              if (matchingMessage) {
                const messageId = matchingMessage._id as string;

                // Skip messages with invalid IDs (like "location-undefined")
                if (
                  !messageId ||
                  messageId.includes("undefined") ||
                  messageId === "location-undefined"
                ) {
                  console.warn(
                    "⚠️ Skipping restoration for message with invalid ID:",
                    messageId
                  );
                  return;
                }

                // Also check if message has session_id in its data
                try {
                  const msgData = (matchingMessage as any).messageData;
                  if (msgData?.message_text) {
                    const locationData = JSON.parse(msgData.message_text);
                    if (
                      locationData.session_id &&
                      locationData.session_id !== session.session_id
                    ) {
                      console.warn(
                        "⚠️ Message session_id mismatch, skipping:",
                        messageId
                      );
                      return;
                    }
                  }
                } catch (error) {
                  console.warn(
                    "⚠️ Failed to parse message data, skipping restoration:",
                    error
                  );
                  return;
                }

                // Map message to session
                locationSessionMap.current.set(messageId, session.session_id);

                // Calculate remaining duration
                const remainingMs = expiresAt.getTime() - Date.now();
                const remainingMinutes = Math.ceil(remainingMs / (60 * 1000));

                // Restart tracking
                startLocationTracking(
                  messageId,
                  remainingMinutes,
                  session.session_id
                );
              } else {
                console.warn(
                  "⚠️ Could not find matching message for session:",
                  session.session_id
                );
              }
            }
          }
        });
      } catch (error) {
        console.error(
          "❌ Failed to restore active location sharing sessions:",
          error
        );
      }
    };

    // Only restore if we have messages loaded (to match sessions to messages)
    if (messages.length > 0) {
      restoreActiveSessions();
    }
  }, [currentUserId, messages, startLocationTracking, locationSessionMap]);

  // Listen for location sharing stopped from LiveLocation page
  useEffect(() => {
    const handleLiveLocationStopped = (data: {
      messageId: string;
      sessionId: string;
    }) => {
      if (data.messageId) {
        stopLocationSharing(data.messageId);
      }
    };

    EventBus.on("live_location_stopped", handleLiveLocationStopped);

    return () => {
      EventBus.off("live_location_stopped", handleLiveLocationStopped);
    };
  }, [stopLocationSharing]);

  // Cleanup intervals on unmount
  useEffect(() => {
    // Capture ref values at effect setup time
    const locationIntervals = locationTrackingIntervalsRef.current;
    const timerIntervals = timerIntervalsRef.current;

    return () => {
      // Clear all location tracking intervals
      locationIntervals.forEach((interval) => {
        clearInterval(interval);
      });
      locationIntervals.clear();

      // Clear all timer intervals
      timerIntervals.forEach((interval) => {
        clearInterval(interval);
      });
      timerIntervals.clear();
    };
  }, []);

  return {
    activeLocationSessions,
    stopLocationSharing,
  };
}

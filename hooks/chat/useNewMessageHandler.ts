import { useCallback } from "react";
import { IMessage } from "react-native-gifted-chat";

import { MessageDto } from "@/helpers/types/chats/chat.type";
import { normalizeProductMessageDto } from "@/utils/chat";
import { chatDB } from "@/services/database/chatDatabase";

interface UseNewMessageHandlerProps {
  conversationId: string | null;
  setConversationId: React.Dispatch<React.SetStateAction<string | null>>;
  currentUserId: string | undefined;
  messages: IMessage[];
  setMessages: React.Dispatch<React.SetStateAction<IMessage[]>>;
  receivedMessageIdsRef: React.MutableRefObject<Set<string>>;
  locationSessionMap: React.MutableRefObject<Map<string, string>>;
  refetchMessages: () => void;
}

interface UseNewMessageHandlerReturn {
  handleNewMessage: (message: MessageDto) => Promise<void>;
}

export default function useNewMessageHandler({
  conversationId,
  setConversationId,
  currentUserId,
  messages,
  setMessages,
  receivedMessageIdsRef,
  locationSessionMap,
  refetchMessages,
}: UseNewMessageHandlerProps): UseNewMessageHandlerReturn {
  const handleNewMessage = useCallback(
    async (message: MessageDto) => {
      normalizeProductMessageDto(message);

      // Validate and sanitize message ID - ensure it's not undefined or contains 'undefined'
      let messageId = message.id;
      if (
        !messageId ||
        messageId.includes("undefined") ||
        messageId === "location-undefined"
      ) {
        console.error(
          "❌ Invalid message ID received, generating new one:",
          messageId,
        );
        messageId = `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      }

      // Deduplicate: check if message already exists
      if (receivedMessageIdsRef.current.has(messageId)) {
        return;
      }

      // Add to received messages set (use sanitized messageId)
      receivedMessageIdsRef.current.add(messageId);

      // Save message to local DB immediately (for offline access)
      // BUT don't refetch if it's our own message - we already have it optimistically
      const isOurOwnMessage =
        String(message.sender_id) === String(currentUserId);

      if (currentUserId) {
        try {
          await chatDB.initialize();
          // Create a sanitized message object with valid ID
          const sanitizedMessage = { ...message, id: messageId };
          await chatDB.saveMessage(sanitizedMessage, currentUserId, "synced");
          // Only refetch if it's NOT our own message (to avoid double display)
          // Our own messages are already in state via optimistic update
          if (!isOurOwnMessage) {
            refetchMessages();
          }
        } catch (error) {
          console.error("❌ Failed to save message to local DB:", error);
          // Continue even if DB save fails
        }
      }

      // Check if this message belongs to the current conversation
      // Also check if we're waiting for a conversation ID (new chat)
      const isCurrentConversation =
        (message.conversation_id &&
          message.conversation_id === conversationId) ||
        (!conversationId && message.conversation_id);

      if (isCurrentConversation) {
        // Update conversation ID if we didn't have it
        if (!conversationId && message.conversation_id) {
          setConversationId(message.conversation_id);
        }

        // Convert MessageDto to IMessage format
        const isCurrentUserMessage =
          String(message.sender_id) === String(currentUserId);

        // For sent audio messages, check if we have an existing message with original local file
        let originalFileUrl: string | undefined = undefined;
        if (isCurrentUserMessage && message.message_type === "audio") {
          // Check existing messages for one with the same remote URL but local file
          const existingMessage = messages.find((m) => {
            const msgFileUrl =
              (m as any).messageData?.file_url || (m as any).data?.file_url;
            return (
              msgFileUrl === message.file_url &&
              (m as any).data?.file_url &&
              (m as any).data.file_url.startsWith("file://")
            );
          });

          if (existingMessage) {
            originalFileUrl = (existingMessage as any).data?.file_url;
          }
        }

        const isInstantProduct = message.message_type === "instant_product";
        const instantProductText =
          isInstantProduct && (message as any).instant_product
            ? (message as any).instant_product.product_name || "Product"
            : "";

        const createdAt = message.created_at
          ? new Date(message.created_at)
          : new Date();
        const newMessage: IMessage = {
          _id: messageId, // Use the sanitized messageId from above
          text: isInstantProduct ? instantProductText : (message.message_text || ""),
          createdAt: Number.isNaN(createdAt.getTime()) ? new Date() : createdAt,
          user: {
            _id: message.sender_id,
            name: message.sender_name || message.sender_full_name || "User",
            avatar: message.sender_profile_image_url || undefined,
          },
          type: message.message_type || "text",
          image:
            message.message_type === "image" && message.file_url
              ? message.file_url
              : undefined,
          video:
            message.message_type === "video" && message.file_url
              ? message.file_url
              : undefined,
          data:
            message.message_type === "audio"
              ? {
                  // For sent messages, preserve original local file for waveform
                  file_url: originalFileUrl || message.file_url || undefined,
                  file_name: message.file_name || undefined,
                  mime_type: (message as any).mime_type,
                  duration: (message as any).duration_seconds
                    ? `${Math.floor((message as any).duration_seconds / 60)}:${String(Math.floor((message as any).duration_seconds % 60)).padStart(2, "0")}`
                    : "0:00",
                  isMp3: false,
                }
              : message.file_url
                ? {
                    file_url: message.file_url,
                    file_name: message.file_name,
                    mime_type: (message as any).mime_type,
                    duration: undefined,
                    isMp3: false,
                  }
                : undefined,
          sent: isCurrentUserMessage,
          received: isCurrentUserMessage && !!message.read_at,
        } as any;

        // Extract and normalize reply_to data from MessageDto (for receiver to see reply preview)
        if (message.reply_to) {
          // Normalize reply data (same logic as in useMemo for SQLite messages)
          const normalizeReplyData = (data: any): any => {
            if (!data) return null;

            // Handle API structure (message_id, preview_text)
            if (data.message_id) {
              return {
                _id: data.message_id,
                text: data.preview_text || data.message_text || "",
                user: {
                  _id: data.sender_id,
                  name: data.sender_name || data.sender_full_name || "User",
                },
                type: data.message_type || "text",
                image:
                  data.message_type === "image" && data.file_url
                    ? data.file_url
                    : undefined,
                video:
                  data.message_type === "video" && data.file_url
                    ? data.file_url
                    : undefined,
              };
            }

            // Handle SQLite structure (id, message_text) - this is what we save when sending
            if (data.id || data.message_text || data.sender_id) {
              return {
                _id: data.id || data._id || data.message_id,
                text: data.message_text || data.preview_text || data.text || "",
                user: {
                  _id: data.sender_id,
                  name: data.sender_name || data.sender_full_name || "User",
                },
                type: data.message_type || data.type || "text",
                image:
                  data.message_type === "image" && data.file_url
                    ? data.file_url
                    : undefined,
                video:
                  data.message_type === "video" && data.file_url
                    ? data.file_url
                    : undefined,
              };
            }

            // If it's already in the correct format (has _id and user)
            if (data._id && data.user) {
              return data;
            }

            return null;
          };

          const normalizedReply = normalizeReplyData(message.reply_to);

          if (normalizedReply) {
            (newMessage as any).replyTo = normalizedReply;
          }
        }

        (newMessage as any).messageData = {
          ...message,
          // Ensure reply_to is also in messageData for fallback (renderTextMessage checks both)
          reply_to: message.reply_to || (message as any).reply_to,
        };

        // Add message immediately to local state (real-time display)
        setMessages((prev) => {
          // Check if message already exists (prevent duplicate) - use sanitized messageId
          const alreadyExists = prev.some((m) => {
            const id = typeof m._id === "string" ? m._id : String(m._id);
            // Check both by real ID and by temp ID matching
            if (id === messageId) {
              return true;
            }
            // Also check if there's a temp message that matches this real message
            // This prevents duplicates when server response comes via WebSocket
            if (id.startsWith("temp-") && message.message_type === "audio") {
              const senderMatch =
                String(m.user._id) === String(message.sender_id);
              const timeMatch =
                Math.abs(
                  new Date(m.createdAt).getTime() -
                    new Date(message.created_at).getTime(),
                ) < 10000;
              const tempDuration =
                (m as any).data?.duration_seconds ||
                (m as any).messageData?.duration_seconds;
              const realDuration = (message as any).duration_seconds;
              const durationMatch =
                tempDuration &&
                realDuration &&
                Math.abs(tempDuration - realDuration) < 1;
              if (senderMatch && timeMatch && durationMatch) {
                return true; // This temp message matches the real message, skip adding
              }
            }
            return false;
          });

          if (alreadyExists) {
            return prev; // Don't update if already exists
          }

          // Remove any temp messages with the same content (in case optimistic update is still there)
          const withoutTemp = prev.filter((m) => {
            const id = typeof m._id === "string" ? m._id : String(m._id);
            // Keep temp messages that don't match this real message
            if (id.startsWith("temp-")) {
              // For text messages, compare text and sender
              if (message.message_type === "text" || !message.message_type) {
                const textMatch = m.text === message.message_text;
                const senderMatch =
                  String(m.user._id) === String(message.sender_id);
                const timeMatch =
                  Math.abs(
                    new Date(m.createdAt).getTime() -
                      new Date(message.created_at).getTime(),
                  ) < 5000;
                // Remove temp message if text, sender, and time match
                return !(textMatch && senderMatch && timeMatch);
              }
              // For audio messages, remove matching temp audio messages when real audio message arrives
              if (message.message_type === "audio") {
                // Only remove temp audio messages that match this real message
                // Match by sender, time, and duration to ensure we remove the correct temp message
                const senderMatch =
                  String(m.user._id) === String(message.sender_id);
                const timeMatch =
                  Math.abs(
                    new Date(m.createdAt).getTime() -
                      new Date(message.created_at).getTime(),
                  ) < 10000; // 10 second window

                // Check if this temp message matches the incoming real message
                const tempDuration =
                  (m as any).data?.duration_seconds ||
                  (m as any).messageData?.duration_seconds;
                const realDuration = (message as any).duration_seconds;
                const durationMatch =
                  tempDuration &&
                  realDuration &&
                  Math.abs(tempDuration - realDuration) < 1; // Within 1 second

                // Remove temp message if sender, time, and duration match
                if (senderMatch && timeMatch && durationMatch) {
                  return false; // Remove this matching temp message
                }
                // Keep other temp audio messages that don't match
                return true;
              }
              // For location sharing messages, check if this temp message matches the session
              if (message.message_type === "live_location") {
                try {
                  const tempLocationData = JSON.parse(
                    (m as any).messageData?.message_text || "{}",
                  );
                  const realLocationData = JSON.parse(
                    message.message_text || "{}",
                  );
                  // If session_id matches, remove the temp message
                  if (
                    tempLocationData.session_id &&
                    realLocationData.session_id &&
                    tempLocationData.session_id === realLocationData.session_id
                  ) {
                    // Update locationSessionMap to use real message ID (use sanitized messageId)
                    const sessionId = tempLocationData.session_id;
                    locationSessionMap.current.delete(id);
                    locationSessionMap.current.set(messageId, sessionId);
                    return false; // Remove this temp message
                  }
                } catch (_error) {
                  console.error("Error parsing location data:", _error);
                }
                // Keep other temp location messages that don't match
                return true;
              }
              // For image/file messages, remove temp file messages when real file message arrives
              if (
                message.message_type === "image" ||
                message.message_type === "file" ||
                message.message_type === "video"
              ) {
                // Check if this temp message matches the incoming real message
                const tempFileUrl =
                  (m as any).image ||
                  (m as any).data?.file_url ||
                  (m as any).messageData?.file_url;
                const realFileUrl = message.file_url;
                const senderMatch =
                  String(m.user._id) === String(message.sender_id);
                const timeMatch =
                  Math.abs(
                    new Date(m.createdAt).getTime() -
                      new Date(message.created_at).getTime(),
                  ) < 10000; // 10 second window

                // Remove temp message if file URL, sender, and time match
                if (tempFileUrl && realFileUrl && senderMatch && timeMatch) {
                  // Check if URLs match (could be local vs remote URL, so check filename or partial match)
                  const tempFileName =
                    (m as any).data?.file_name ||
                    (m as any).messageData?.file_name;
                  const realFileName = message.file_name;
                  if (
                    tempFileName &&
                    realFileName &&
                    tempFileName === realFileName
                  ) {
                    return false; // Remove this temp message
                  }
                  // Also check if URLs are similar (local vs remote)
                  if (
                    tempFileUrl.includes(realFileUrl.split("/").pop() || "") ||
                    realFileUrl.includes(tempFileUrl.split("/").pop() || "")
                  ) {
                    return false; // Remove this temp message
                  }
                }
                // Keep other temp messages that don't match
                return true;
              }
              // For other file types, keep other temp messages
              return true;
            }
            return true;
          });

          // For location sharing messages, extract session_id and update locationSessionMap
          if (
            message.message_type === "live_location" &&
            message.message_text
          ) {
            try {
              const locationData = JSON.parse(message.message_text);
              if (locationData.session_id) {
                // Map real message ID to session ID (use sanitized messageId)
                locationSessionMap.current.set(
                  messageId,
                  locationData.session_id,
                );
              }
            } catch (error) {
              console.error(
                "❌ Failed to parse location data from message:",
                error,
              );
            }
          }

          // Add new message (list is inverted, so prepend)
          return [newMessage, ...withoutTemp];
        });

        // DO NOT refetch - we already updated local state immediately
        // Refetching causes UI flicker and is unnecessary since we update state directly
      } else if (conversationId) {
        // Message for different conversation - skip
      } else {
        // No conversation ID yet, but we got a message - this might be for a new conversation
        if (message.conversation_id) {
          setConversationId(message.conversation_id);

          // Add message immediately
          const isCurrentUserMessage =
            String(message.sender_id) === String(currentUserId);
          const newMessage: IMessage = {
            _id: message.id,
            text: message.message_text || "",
            createdAt: new Date(message.created_at),
            user: {
              _id: message.sender_id,
              name: message.sender_name || message.sender_full_name || "User",
              avatar: message.sender_profile_image_url || undefined,
            },
            type: message.message_type || "text",
            image:
              message.message_type === "image" && message.file_url
                ? message.file_url
                : undefined,
            video:
              message.message_type === "video" && message.file_url
                ? message.file_url
                : undefined,
            data: message.file_url
              ? {
                  file_url: message.file_url,
                  file_name: message.file_name,
                  mime_type: (message as any).mime_type,
                }
              : undefined,
            sent: isCurrentUserMessage,
            received: isCurrentUserMessage && !!message.read_at,
          } as any;
          (newMessage as any).messageData = message;

          setMessages((prev) => {
            const withoutTemp = prev.filter((m) => {
              const id = typeof m._id === "string" ? m._id : String(m._id);
              if (id.startsWith("temp-")) {
                // For text messages, compare text
                if (message.message_type === "text" || !message.message_type) {
                  return m.text !== message.message_text;
                }
                // For audio messages, remove temp audio messages when real audio message arrives
                if (message.message_type === "audio") {
                  return !id.startsWith("temp-audio-");
                }
                // For other file types, keep other temp messages
                return true;
              }
              return true;
            });
            const exists = withoutTemp.some((m) => {
              const id = typeof m._id === "string" ? m._id : String(m._id);
              return id === message.id;
            });
            if (exists) return withoutTemp;
            return [newMessage, ...withoutTemp];
          });

          // DO NOT refetch - we already updated local state immediately
          // Refetching causes UI flicker and is unnecessary since we update state directly
        }
      }
    },
    [
      conversationId,
      refetchMessages,
      currentUserId,
      messages,
      locationSessionMap,
      setConversationId,
      setMessages,
      receivedMessageIdsRef,
    ],
  );

  return { handleNewMessage };
}

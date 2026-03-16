import { useCallback } from "react";
import { Alert } from "react-native";
import * as FileSystem from "expo-file-system/legacy";
import { GiftedChat, IMessage } from "react-native-gifted-chat";
import { QueryClient } from "@tanstack/react-query";

import {
  ConversationDto,
  MessageDto,
  SendAudioMessageRequest,
  SendFileMessageRequest,
  SendMessageRequest,
  SendReplyMessageRequest,
} from "@/helpers/types/chats/chat.type";
import {
  editMessage,
  sendAudioMessage as sendAudioMessageApi,
  sendFileMessage as sendFileMessageApi,
  sendReplyMessage,
  uploadChatAudio,
  uploadChatFile,
} from "@/helpers/utils/chatApi";
import { playSentSound } from "@/helpers/utils/soundUtils";
import { chatDB } from "@/services/database/chatDatabase";
import { getMessageRecipient } from "@/utils/chat";

interface UserInfo {
  id?: string;
  first_name?: string | null;
  last_name?: string | null;
  profile_image_url?: string | null;
}

interface UserData {
  id?: string;
  name?: string;
}

interface UseMessageSendingProps {
  currentUserId: string | undefined;
  recipientId: string | string[] | undefined;
  storeId: string | string[] | undefined;
  chatId: string | string[] | undefined;
  conversationId: string | null;
  setConversationId: React.Dispatch<React.SetStateAction<string | null>>;
  userInfo: UserInfo | null;
  userData: UserData | null;
  recipientName: string | string[] | undefined;
  messages: IMessage[];
  setMessages: React.Dispatch<React.SetStateAction<IMessage[]>>;
  editingMessage: IMessage | null;
  setEditingMessage: React.Dispatch<React.SetStateAction<IMessage | null>>;
  replyMessage: IMessage | null;
  setReplyMessage: React.Dispatch<React.SetStateAction<IMessage | null>>;
  setText: React.Dispatch<React.SetStateAction<string>>;
  sendMessage: (request: SendMessageRequest) => Promise<MessageDto>;
  isLiveKitConnected: boolean;
  sendLiveKitMessage: ((message: MessageDto) => Promise<void>) | null;
  queryClient: QueryClient;
  receivedMessageIdsRef: React.MutableRefObject<Set<string>>;
  hasSentTypingRef: React.MutableRefObject<boolean>;
  typingDebounceRef: React.MutableRefObject<ReturnType<
    typeof setTimeout
  > | null>;
  typingHeartbeatRef: React.MutableRefObject<ReturnType<
    typeof setInterval
  > | null>;
  isSendingMessageRef: React.MutableRefObject<boolean>;
  isScrolledToTopRef: React.MutableRefObject<boolean>;
  flatListRef: React.RefObject<any>;
  sendTyping: (isTyping: boolean) => Promise<void>;
  setSelectedContact: React.Dispatch<
    React.SetStateAction<{
      user_id: string;
      name: string;
      phone?: string;
      profile_image_url?: string;
    } | null>
  >;
  previewImageUri: string | null;
  previewImageMimeType: string;
  previewImageFileName: string | undefined;
  setShowImagePreview: React.Dispatch<React.SetStateAction<boolean>>;
  setPreviewImageUri: React.Dispatch<React.SetStateAction<string | null>>;
  setPreviewImageMimeType: React.Dispatch<React.SetStateAction<string>>;
  setPreviewImageFileName: React.Dispatch<
    React.SetStateAction<string | undefined>
  >;
}

interface UseMessageSendingReturn {
  onSend: (newMessages?: IMessage[]) => Promise<void>;
  sendFileMessage: (
    fileUri: string,
    mimeType: string,
    fileName?: string,
  ) => Promise<void>;
  sendAudioMessage: (audioUri: string, duration: number) => Promise<void>;
  handleSendContact: (contactData: {
    user_id: string;
    name: string;
    phone?: string;
    profile_image_url?: string;
  }) => Promise<void>;
  handleSendFromPreview: () => void;
  handleCancelPreview: () => void;
}

export default function useMessageSending({
  currentUserId,
  recipientId,
  storeId,
  chatId,
  conversationId,
  setConversationId,
  userInfo,
  userData,
  recipientName,
  setMessages,
  editingMessage,
  setEditingMessage,
  replyMessage,
  setReplyMessage,
  setText,
  sendMessage,
  isLiveKitConnected,
  sendLiveKitMessage,
  queryClient,
  receivedMessageIdsRef,
  hasSentTypingRef,
  typingDebounceRef,
  typingHeartbeatRef,
  isSendingMessageRef,
  isScrolledToTopRef,
  flatListRef,
  sendTyping,
  setSelectedContact,
  previewImageUri,
  previewImageMimeType,
  previewImageFileName,
  setShowImagePreview,
  setPreviewImageUri,
  setPreviewImageMimeType,
  setPreviewImageFileName,
}: UseMessageSendingProps): UseMessageSendingReturn {
  // Main send message function
  const onSend = useCallback(
    async (newMessages: IMessage[] = []) => {
      if (!newMessages.length || !currentUserId) {
        console.warn("⚠️ Cannot send: no messages or user ID");
        return;
      }

      const messageText = newMessages[0].text?.trim();
      if (!messageText) {
        console.warn("⚠️ Cannot send: empty message");
        return;
      }

      // Check if we're editing a message
      if (editingMessage) {
        const messageId = String(editingMessage._id);
        const msgDataId = (editingMessage as any).messageData?.id;
        const idToEdit = msgDataId || messageId;

        try {
          // Call API to edit message
          const updatedMessage = await editMessage(idToEdit, messageText);

          // Update message in local state
          setMessages((prev) => {
            return prev.map((msg) => {
              const id =
                typeof msg._id === "string" ? msg._id : String(msg._id);
              const mDataId = (msg as any).messageData?.id;
              if (id === messageId || mDataId === idToEdit) {
                return {
                  ...msg,
                  text: messageText,
                  messageData: {
                    ...(msg as any).messageData,
                    message_text: messageText,
                    is_edited: true,
                    edited_at:
                      updatedMessage.edited_at || new Date().toISOString(),
                  },
                };
              }
              return msg;
            });
          });

          // Update in SQLite database
          if (currentUserId) {
            try {
              await chatDB.initialize();
              await chatDB.updateMessageText(
                idToEdit,
                currentUserId,
                messageText,
              );
            } catch (error) {
              console.error("❌ Failed to update message in DB:", error);
            }
          }

          // Clear editing state
          setEditingMessage(null);
          setText("");
          setReplyMessage(null);
        } catch (error: any) {
          console.error("❌ Error editing message:", error);
          Alert.alert("Error", error.message || "Failed to edit message");
        }

        return; // Exit early - don't send new message
      }

      // Determine recipient_id or store_id using helper
      const { finalRecipientId, finalStoreId } = getMessageRecipient({
        recipientId: recipientId as string | undefined,
        storeId: storeId as string | undefined,
        chatId: chatId as string | undefined,
      });

      if (!finalRecipientId && !finalStoreId) {
        console.error("❌ No recipient_id or store_id provided", {
          recipientId,
          storeId,
          chatId,
          userData,
        });
        Alert.alert(
          "Error",
          "Cannot send message: No recipient or store specified. Please go back and try again.",
        );
        return;
      }

      // Create optimistic message with temp ID
      const tempId = `temp-${Date.now()}-${Math.random()}`;
      const optimisticMessage: IMessage = {
        _id: tempId,
        text: messageText,
        createdAt: new Date(),
        user: {
          _id: currentUserId,
          name: userInfo?.first_name
            ? `${userInfo.first_name} ${userInfo.last_name || ""}`.trim()
            : "You",
          avatar: userInfo?.profile_image_url || undefined,
        },
        sent: true,
        received: false,
        // Add replyTo field if replying to a message
        ...(replyMessage && {
          replyTo: {
            _id: replyMessage._id,
            text: replyMessage.text,
            user: replyMessage.user,
            type:
              (replyMessage as any).type ||
              (replyMessage as any).messageData?.message_type ||
              "text",
            image: (replyMessage as any).image,
            video: (replyMessage as any).video,
          } as any,
        }),
      } as any;

      // Add extra properties for consistency with API messages
      (optimisticMessage as any).type = "text";
      const optimisticMessageData: MessageDto = {
        id: tempId,
        message_text: messageText,
        sender_id: currentUserId || "1",
        conversation_id: conversationId || tempId,
        created_at: new Date().toISOString(),
        message_type: "text",
        read_at: null,
        sync_status: "pending",
        // Add reply data if replying to a message
        ...(replyMessage && {
          reply_to_message_id: String(replyMessage._id),
          reply_to_data: {
            id: replyMessage._id,
            message_text: replyMessage.text,
            sender_id: replyMessage.user._id,
            sender_name: replyMessage.user.name,
            message_type:
              (replyMessage as any).type ||
              (replyMessage as any).messageData?.message_type ||
              "text",
          },
        }),
      } as MessageDto & {
        sync_status?: string;
        reply_to_message_id?: string;
        reply_to_data?: any;
      };
      (optimisticMessage as any).messageData = optimisticMessageData;

      // CRITICAL: Clear text input IMMEDIATELY
      setText("");

      // Stop typing indicator when message is sent
      if (conversationId && hasSentTypingRef.current) {
        hasSentTypingRef.current = false;
        if (typingDebounceRef.current) {
          clearTimeout(typingDebounceRef.current);
          typingDebounceRef.current = null;
        }
        if (typingHeartbeatRef.current) {
          clearInterval(typingHeartbeatRef.current);
          typingHeartbeatRef.current = null;
        }
        sendTyping(false).catch((err) => {
          console.error("Failed to send typing indicator:", err);
        });
      }

      // Clear reply message and editing message
      setReplyMessage(null);
      setEditingMessage(null);

      // Set sending flag
      isSendingMessageRef.current = true;

      // Optimistically add message to UI
      setMessages((prev) => {
        const updated = GiftedChat.append(prev, [optimisticMessage]);
        return updated;
      });

      // Scroll to bottom if needed
      if (isScrolledToTopRef.current && flatListRef.current) {
        try {
          flatListRef.current.scrollToOffset({ offset: 0, animated: true });
        } catch (error) {
          console.warn(
            "Failed to scroll to bottom after sending message:",
            error,
          );
        }
      }

      // Play sent sound
      playSentSound();

      // Reset sending flag immediately
      isSendingMessageRef.current = false;

      // Save optimistic message to local DB
      if (currentUserId) {
        chatDB
          .initialize()
          .then(() =>
            chatDB.saveMessage(optimisticMessageData, currentUserId, "pending"),
          )
          .catch((error) => {
            console.error(
              "❌ Failed to save optimistic message to local DB:",
              error,
            );
          });
      }

      // Send via API
      try {
        let response: MessageDto;

        if (replyMessage) {
          const replyRequest: SendReplyMessageRequest = {
            message_text: messageText,
            reply_to_message_id: String(replyMessage._id),
            conversation_id: conversationId || undefined,
          };

          if (finalRecipientId) {
            replyRequest.recipient_id = finalRecipientId;
          } else if (finalStoreId) {
            replyRequest.store_id = finalStoreId;
          }

          if (!replyRequest.recipient_id && !replyRequest.store_id) {
            throw new Error("Neither recipient_id nor store_id provided");
          }

          response = await sendReplyMessage(replyRequest);
        } else {
          const request: SendMessageRequest = {
            message_text: messageText,
            conversation_id: conversationId || undefined,
          };

          if (finalRecipientId) {
            request.recipient_id = finalRecipientId;
          } else if (finalStoreId) {
            request.store_id = finalStoreId;
          }

          if (!request.recipient_id && !request.store_id) {
            throw new Error("Neither recipient_id nor store_id provided");
          }

          response = await sendMessage(request);
        }

        if (!response) {
          throw new Error("No response from server");
        }

        // Mark message ID as received
        receivedMessageIdsRef.current.add(response.id);

        // Save server response to local DB
        if (currentUserId) {
          try {
            await chatDB.initialize();

            const messageToSave = { ...response };
            const extOptimistic = optimisticMessageData as any;
            if (
              extOptimistic.reply_to_data &&
              !(messageToSave as any).reply_to_data
            ) {
              (messageToSave as any).reply_to_data =
                extOptimistic.reply_to_data;
              (messageToSave as any).reply_to_message_id =
                extOptimistic.reply_to_message_id;
            }

            // Save the real message from server
            await chatDB.saveMessage(messageToSave, currentUserId, "synced");
            // DELETE the temp message instead of just updating its status
            await chatDB.deleteMessage(tempId);
          } catch (saveError) {
            console.error(
              "❌ Failed to save server message to local DB:",
              saveError,
            );
          }

          // Update UI state - REPLACE temp message with real one
          setMessages((prev) => {
            return prev.map((msg) => {
              const id =
                typeof msg._id === "string" ? msg._id : String(msg._id);
              if (id === tempId) {
                return {
                  ...msg,
                  _id: response.id, // Update _id to real server ID
                  messageData: {
                    ...(msg as any).messageData,
                    ...response,
                    sync_status: "synced",
                  },
                };
              }
              return msg;
            });
          });

          // Update conversation in SQLite
          const finalConversationId =
            response.conversation_id || conversationId;
          if (finalConversationId) {
            try {
              const conversations =
                await chatDB.getConversations(currentUserId);
              const currentConv = conversations.find(
                (c) => c.id === finalConversationId,
              );

              if (currentConv) {
                await chatDB.saveConversation(
                  {
                    ...currentConv,
                    last_message_preview: response.message_text || "[Media]",
                    last_message_type: response.message_type,
                    last_message_at: response.created_at,
                    last_message_created_at: response.created_at,
                  },
                  currentUserId,
                );
                queryClient.invalidateQueries({ queryKey: ["conversations"] });
              } else {
                const newConv: ConversationDto = {
                  id: finalConversationId,
                  conversation_type: "user_to_vendor",
                  created_at: response.created_at,
                  updated_at: response.created_at,
                  last_message_at: response.created_at,
                  last_message_created_at: response.created_at,
                  last_message_preview: response.message_text || "[Media]",
                  last_message_type: response.message_type,
                  other_participant_id:
                    (recipientId as string) || (storeId as string) || "",
                  other_participant_name:
                    (Array.isArray(recipientName)
                      ? recipientName[0]
                      : recipientName) ||
                    userData?.name ||
                    "User",
                  other_participant_full_name:
                    (Array.isArray(recipientName)
                      ? recipientName[0]
                      : recipientName) ||
                    userData?.name ||
                    "User",
                  unread_count: 0,
                  room_name: `chat-${finalConversationId}`,
                };
                await chatDB.saveConversation(newConv, currentUserId);
                queryClient.invalidateQueries({ queryKey: ["conversations"] });
              }
            } catch (error) {
              console.error(
                "❌ Failed to update conversation in SQLite:",
                error,
              );
            }
          }
        }

        receivedMessageIdsRef.current.add(response.id);

        if (
          response.conversation_id &&
          response.conversation_id !== conversationId
        ) {
          setConversationId(response.conversation_id);
        }

        // Send via LiveKit if connected
        if (isLiveKitConnected && sendLiveKitMessage && response) {
          sendLiveKitMessage(response);
        }
      } catch (error: any) {
        console.error("❌ Failed to send message:", error);

        if (currentUserId) {
          try {
            await chatDB.initialize();
            await chatDB.updateMessageSyncStatus(tempId, "failed");
          } catch (dbError) {
            console.error(
              "❌ Failed to update message status in local DB:",
              dbError,
            );
          }
        }

        // Remove optimistic message on error
        setMessages((prev) =>
          prev.filter((m) => {
            const id = typeof m._id === "string" ? m._id : String(m._id);
            return !id.startsWith("temp-");
          }),
        );

        isSendingMessageRef.current = false;
        setText(messageText);

        Alert.alert(
          "Error",
          error?.message || "Failed to send message. Please try again.",
        );
      }
    },
    [
      currentUserId,
      recipientId,
      storeId,
      conversationId,
      sendMessage,
      isLiveKitConnected,
      sendLiveKitMessage,
      chatId,
      userData,
      queryClient,
      editingMessage,
      recipientName,
      replyMessage,
      sendTyping,
      userInfo?.first_name,
      userInfo?.last_name,
      userInfo?.profile_image_url,
      setMessages,
      setEditingMessage,
      setReplyMessage,
      setText,
      setConversationId,
      hasSentTypingRef,
      typingDebounceRef,
      typingHeartbeatRef,
      isSendingMessageRef,
      isScrolledToTopRef,
      flatListRef,
      receivedMessageIdsRef,
    ],
  );

  // Send file message function
  const sendFileMessage = useCallback(
    async (fileUri: string, mimeType: string, fileName?: string) => {
      let tempId: string | undefined;
      try {
        const { finalRecipientId, finalStoreId } = getMessageRecipient({
          recipientId: recipientId as string | undefined,
          storeId: storeId as string | undefined,
          chatId: chatId as string | undefined,
        });

        if (!finalRecipientId && !finalStoreId) {
          Alert.alert(
            "Error",
            "Cannot send file: No recipient or store specified.",
          );
          return;
        }

        tempId = `temp-file-${Date.now()}-${Math.random()}`;
        const isImage = mimeType.startsWith("image/");
        const isVideo = mimeType.startsWith("video/");
        const messageType = isImage ? "image" : isVideo ? "video" : "document";

        const optimisticFileMessage: IMessage = {
          _id: tempId,
          text: "",
          createdAt: new Date(),
          user: {
            _id: currentUserId || "1",
            name: "You",
          },
          type: messageType,
          image: isImage ? fileUri : undefined,
          video: isVideo ? fileUri : undefined,
          data: {
            file_url: fileUri,
            file_name: fileName || `file_${Date.now()}`,
            mime_type: mimeType,
          },
          sent: true,
          received: false,
        } as any;

        const optimisticMessageData: MessageDto = {
          id: tempId,
          message_type: messageType,
          file_url: fileUri,
          file_name: fileName || `file_${Date.now()}`,
          sender_id: currentUserId || "1",
          conversation_id: conversationId || tempId,
          created_at: new Date().toISOString(),
          read_at: null,
          sync_status: "pending",
        } as MessageDto & { sync_status?: string };
        (optimisticFileMessage as any).messageData = optimisticMessageData;
        (optimisticFileMessage as any).isUploading = true;

        setMessages((prev) => {
          const updated = GiftedChat.append(prev, [optimisticFileMessage]);
          return updated;
        });

        playSentSound();

        if (currentUserId) {
          chatDB
            .initialize()
            .then(() =>
              chatDB.saveMessage(
                optimisticMessageData,
                currentUserId,
                "pending",
              ),
            )
            .catch((error) => {
              console.error(
                "❌ Failed to save optimistic file message to local DB:",
                error,
              );
            });
        }

        const fileInfo = await FileSystem.getInfoAsync(fileUri);
        const fileSize = fileInfo.exists ? fileInfo.size || 0 : 0;

        let uploadResponse;
        try {
          uploadResponse = await uploadChatFile(fileUri, mimeType);
        } catch (uploadError: any) {
          console.error("❌ Failed to upload file:", uploadError);
          throw new Error(
            uploadError?.message || "Failed to upload file. Please try again.",
          );
        }

        const request: SendFileMessageRequest = {
          file_url: uploadResponse.file_url,
          file_name:
            uploadResponse.file_name || fileName || `file_${Date.now()}`,
          mime_type: uploadResponse.mime_type || mimeType,
          file_size: uploadResponse.file_size || fileSize,
          thumbnail_url: uploadResponse.thumbnail_url,
          conversation_id: conversationId || undefined,
        };

        if (finalRecipientId) {
          request.recipient_id = finalRecipientId;
        } else if (finalStoreId) {
          request.store_id = finalStoreId;
        }

        const response = await sendFileMessageApi(request);

        if (response) {
          receivedMessageIdsRef.current.add(response.id);
        }

        if (response) {
          if (currentUserId) {
            try {
              await chatDB.initialize();
              // Save the real message from server
              await chatDB.saveMessage(response, currentUserId, "synced");
              // DELETE the temp message instead of just updating its status
              // This prevents duplicate messages in SQLite
              await chatDB.deleteMessage(tempId);
            } catch (saveError) {
              console.error(
                "❌ Failed to save file message to local DB:",
                saveError,
              );
            }
          }

          setMessages((prev) => {
            
            // REPLACE the temp message with the real one (update _id too!)
            const updated = prev.map((msg) => {
              const id =
                typeof msg._id === "string" ? msg._id : String(msg._id);
              if (id === tempId) {
                return {
                  ...msg,
                  _id: response.id, // Update _id to real server ID
                  isUploading: false,
                  image: response.file_url && (response.message_type === "image" || (msg as any).type === "image") ? response.file_url : (msg as any).image,
                  video: response.file_url && (response.message_type === "video" || (msg as any).type === "video") ? response.file_url : (msg as any).video,
                  data: {
                    ...(msg as any).data,
                    file_url: response.file_url,
                    file_name: response.file_name,
                  },
                  messageData: {
                    ...(msg as any).messageData,
                    ...response,
                    sync_status: "synced",
                  },
                };
              }
              return msg;
            });
            return updated;
          });

          if (
            response.conversation_id &&
            response.conversation_id !== conversationId
          ) {
            setConversationId(response.conversation_id);
          }

          if (isLiveKitConnected && sendLiveKitMessage && response) {
            sendLiveKitMessage(response);
          }
        }
      } catch (error: any) {
        console.error("❌ Failed to send file:", error);

        if (currentUserId && tempId) {
          try {
            await chatDB.initialize();
            await chatDB.updateMessageSyncStatus(tempId, "failed");
          } catch (dbError) {
            console.error(
              "❌ Failed to update file message status in local DB:",
              dbError,
            );
          }
        }

        setMessages((prev) => {
          return prev.filter((m) => {
            const id = typeof m._id === "string" ? m._id : String(m._id);
            return !id.startsWith("temp-file-");
          });
        });

        const errorMessage =
          error?.message || "Failed to send file message. Please try again.";
        Alert.alert("Error", errorMessage);
      }
    },
    [
      currentUserId,
      recipientId,
      storeId,
      conversationId,
      isLiveKitConnected,
      sendLiveKitMessage,
      chatId,
      setMessages,
      setConversationId,
      receivedMessageIdsRef,
    ],
  );

  // Send audio message function
  const sendAudioMessage = useCallback(
    async (audioUri: string, duration: number) => {
      let tempId: string | undefined;

      try {
        const { finalRecipientId, finalStoreId } = getMessageRecipient({
          recipientId: recipientId as string | undefined,
          storeId: storeId as string | undefined,
          chatId: chatId as string | undefined,
        });

        if (!finalRecipientId && !finalStoreId) {
          Alert.alert(
            "Error",
            "Cannot send audio: No recipient or store specified.",
          );
          return;
        }

        tempId = `temp-audio-${Date.now()}-${Math.random()}`;
        const durationStr = `${Math.floor(duration / 60)}:${(duration % 60).toString().padStart(2, "0")}`;
        const optimisticAudioMessage: IMessage = {
          _id: tempId,
          text: "",
          createdAt: new Date(),
          user: {
            _id: currentUserId || "1",
            name: "You",
          },
          type: "audio",
          data: {
            file_url: audioUri,
            file_name: `audio_${Date.now()}.m4a`,
            duration: durationStr,
            isMp3: false,
          },
          sent: true,
          received: false,
        } as any;

        const optimisticAudioMessageData: MessageDto = {
          id: tempId,
          message_type: "audio",
          file_url: audioUri,
          file_name: `audio_${Date.now()}.m4a`,
          sender_id: currentUserId || "1",
          conversation_id: conversationId || tempId,
          created_at: new Date().toISOString(),
          read_at: null,
          sync_status: "pending",
        } as MessageDto & { sync_status?: string };
        (optimisticAudioMessage as any).messageData =
          optimisticAudioMessageData;

        setMessages((prev) => {
          const updated = GiftedChat.append(prev, [optimisticAudioMessage]);
          return updated;
        });

        playSentSound();

        if (currentUserId) {
          chatDB
            .initialize()
            .then(() =>
              chatDB.saveMessage(
                optimisticAudioMessageData,
                currentUserId,
                "pending",
              ),
            )
            .catch((error) => {
              console.error(
                "❌ Failed to save optimistic audio message to local DB:",
                error,
              );
            });
        }

        const fileInfo = await FileSystem.getInfoAsync(audioUri);
        const fileSize = fileInfo.exists ? fileInfo.size || 0 : 0;
        const mimeType = "audio/m4a";

        let uploadResponse;
        try {
          uploadResponse = await uploadChatAudio(audioUri);
        } catch (uploadError: any) {
          console.error("❌ Failed to upload audio:", uploadError);
          throw new Error(
            uploadError?.message ||
              "Failed to upload audio file. Please try again.",
          );
        }

        const request: SendAudioMessageRequest = {
          audio_url: uploadResponse.file_url,
          mime_type: uploadResponse.mime_type || mimeType,
          file_size: uploadResponse.file_size || fileSize,
          duration_seconds: duration,
          conversation_id: conversationId || undefined,
        };

        if (finalRecipientId) {
          request.recipient_id = finalRecipientId;
        } else if (finalStoreId) {
          request.store_id = finalStoreId;
        }

        const response = await sendAudioMessageApi(request);

        if (response) {
          receivedMessageIdsRef.current.add(response.id);
        }

        if (response) {
          if (currentUserId) {
            try {
              await chatDB.initialize();
              // Save the real message from server
              await chatDB.saveMessage(response, currentUserId, "synced");
              // DELETE the temp message instead of just updating its status
              await chatDB.deleteMessage(tempId);
            } catch (saveError) {
              console.error(
                "❌ Failed to save audio message to local DB:",
                saveError,
              );
            }
          }

          setMessages((prev) => {
            return prev.map((msg) => {
              const id =
                typeof msg._id === "string" ? msg._id : String(msg._id);
              if (id === tempId) {
                const originalFileUrl = (msg as any).data?.file_url;
                const isLocalFile =
                  originalFileUrl && originalFileUrl.startsWith("file://");

                return {
                  ...msg,
                  _id: response.id, // Update _id to real server ID
                  data: isLocalFile
                    ? {
                        ...(msg as any).data,
                        file_url: originalFileUrl,
                      }
                    : (msg as any).data,
                  messageData: {
                    ...(msg as any).messageData,
                    ...response,
                    sync_status: "synced",
                  },
                };
              }
              return msg;
            });
          });

          if (
            response.conversation_id &&
            response.conversation_id !== conversationId
          ) {
            setConversationId(response.conversation_id);
          }

          if (isLiveKitConnected && sendLiveKitMessage && response) {
            sendLiveKitMessage(response);
          }
        }
      } catch (error: any) {
        console.error("❌ Failed to send audio:", error);

        if (currentUserId && tempId) {
          try {
            await chatDB.initialize();
            await chatDB.updateMessageSyncStatus(tempId, "failed");
          } catch (dbError) {
            console.error(
              "❌ Failed to update audio message status in local DB:",
              dbError,
            );
          }
        }

        setMessages((prev) => {
          return prev.filter((m) => {
            const id = typeof m._id === "string" ? m._id : String(m._id);
            return !id.startsWith("temp-audio-");
          });
        });

        const errorMessage =
          error?.message || "Failed to send audio message. Please try again.";
        Alert.alert("Error", errorMessage);
      }
    },
    [
      currentUserId,
      recipientId,
      storeId,
      conversationId,
      isLiveKitConnected,
      sendLiveKitMessage,
      chatId,
      setMessages,
      setConversationId,
      receivedMessageIdsRef,
    ],
  );

  // Send contact message function
  const handleSendContact = useCallback(
    async (contactData: {
      user_id: string;
      name: string;
      phone?: string;
      profile_image_url?: string;
    }) => {
      if (!currentUserId || !contactData?.user_id) {
        console.error(
          "❌ Cannot send contact: missing user ID or contact data",
        );
        Alert.alert("Error", "Cannot send contact: invalid data.");
        return;
      }

      const { finalRecipientId, finalStoreId } = getMessageRecipient({
        recipientId: recipientId as string | undefined,
        storeId: storeId as string | undefined,
        chatId: chatId as string | undefined,
      });

      if (!finalRecipientId && !finalStoreId) {
        Alert.alert("Error", "Cannot send contact: No recipient specified.");
        return;
      }

      const tempId = `temp-contact-${Date.now()}-${Math.random()}`;
      const contactJson = JSON.stringify(contactData);

      const optimisticMessage: IMessage = {
        _id: tempId,
        text: `📇 ${contactData.name}`,
        createdAt: new Date(),
        user: {
          _id: currentUserId,
          name: userInfo?.first_name
            ? `${userInfo.first_name} ${userInfo.last_name || ""}`.trim()
            : "You",
          avatar: userInfo?.profile_image_url || undefined,
        },
        sent: true,
        received: false,
        type: "contact",
      } as any;

      const optimisticMessageData: MessageDto & {
        sync_status?: string;
        contact_data?: any;
      } = {
        id: tempId,
        message_text: contactJson,
        sender_id: currentUserId || "1",
        conversation_id: conversationId || tempId,
        created_at: new Date().toISOString(),
        message_type: "contact",
        read_at: null,
        sync_status: "synced",
        contact_data: contactData,
      };

      (optimisticMessage as any).messageData = optimisticMessageData;

      setMessages((prev) => [optimisticMessage, ...prev]);

      try {
        await chatDB.initialize();
        await chatDB.saveMessage(
          optimisticMessageData,
          currentUserId,
          "synced",
        );
      } catch (error) {
        console.error("❌ Failed to save contact message to SQLite:", error);
      }

      if (isLiveKitConnected && sendLiveKitMessage) {
        try {
          const liveKitMessage: MessageDto = {
            id: tempId,
            conversation_id: conversationId || tempId,
            sender_id: currentUserId || "1",
            sender_name: userInfo?.first_name || undefined,
            sender_full_name: userInfo?.first_name
              ? `${userInfo.first_name} ${userInfo.last_name || ""}`.trim()
              : undefined,
            sender_profile_image_url: userInfo?.profile_image_url || null,
            message_text: contactJson,
            message_type: "contact",
            created_at: new Date().toISOString(),
            read_at: null,
            contact_data: contactData,
          };

          await sendLiveKitMessage(liveKitMessage);
          receivedMessageIdsRef.current.add(tempId);
        } catch (error) {
          console.error(
            "❌ Failed to send contact message via LiveKit:",
            error,
          );
          setMessages((prev) =>
            prev.map((msg) => {
              if (msg._id === tempId) {
                return {
                  ...msg,
                  messageData: {
                    ...(msg as any).messageData,
                    sync_status: "pending",
                  },
                };
              }
              return msg;
            }),
          );
        }
      } else {
        console.warn(
          "⚠️ LiveKit not connected, contact message saved locally only",
        );
        setMessages((prev) =>
          prev.map((msg) => {
            if (msg._id === tempId) {
              return {
                ...msg,
                messageData: {
                  ...(msg as any).messageData,
                  sync_status: "pending",
                },
              };
            }
            return msg;
          }),
        );
      }

      setSelectedContact(null);
    },
    [
      chatId,
      conversationId,
      currentUserId,
      recipientId,
      storeId,
      userInfo,
      isLiveKitConnected,
      sendLiveKitMessage,
      setMessages,
      setSelectedContact,
      receivedMessageIdsRef,
    ],
  );

  // Handle sending image from preview
  const handleSendFromPreview = useCallback(() => {
    if (!previewImageUri || !previewImageMimeType) return;

    const imageUri = previewImageUri;
    const mimeType = previewImageMimeType;
    const fileName = previewImageFileName;

    setShowImagePreview(false);
    setPreviewImageUri(null);
    setPreviewImageMimeType("");
    setPreviewImageFileName(undefined);

    sendFileMessage(imageUri, mimeType, fileName).catch((error) => {
      console.error("Error sending image:", error);
      Alert.alert("Error", "Failed to send image. Please try again.");
    });
  }, [
    previewImageUri,
    previewImageMimeType,
    previewImageFileName,
    sendFileMessage,
    setShowImagePreview,
    setPreviewImageUri,
    setPreviewImageMimeType,
    setPreviewImageFileName,
  ]);

  // Handle canceling image preview
  const handleCancelPreview = useCallback(() => {
    setShowImagePreview(false);
    setPreviewImageUri(null);
    setPreviewImageMimeType("");
    setPreviewImageFileName(undefined);
  }, [
    setShowImagePreview,
    setPreviewImageUri,
    setPreviewImageMimeType,
    setPreviewImageFileName,
  ]);

  return {
    onSend,
    sendFileMessage,
    sendAudioMessage,
    handleSendContact,
    handleSendFromPreview,
    handleCancelPreview,
  };
}

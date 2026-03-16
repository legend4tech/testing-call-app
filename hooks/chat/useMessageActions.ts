import { useCallback } from "react";
import { Alert } from "react-native";
import Clipboard from "@react-native-clipboard/clipboard";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { IMessage } from "react-native-gifted-chat";

import { CopyIcon } from "@/components/icons/CopyIcon";
import { DeleteIcon } from "@/components/icons/DeleteIcon";
import { EditIcon } from "@/components/icons/EditIcon";
import { ReplyIconNew } from "@/components/icons/ReplyIconNew";
import { SendIcon } from "@/components/icons/SendIcon";
import { deleteMessage } from "@/helpers/utils/chatApi";
import { chatDB } from "@/services/database/chatDatabase";

interface UseMessageActionsProps {
  currentUserId: string | undefined;
  setMessages: React.Dispatch<React.SetStateAction<IMessage[]>>;
  setReplyMessage: React.Dispatch<React.SetStateAction<IMessage | null>>;
  setEditingMessage: React.Dispatch<React.SetStateAction<IMessage | null>>;
  setText: React.Dispatch<React.SetStateAction<string>>;
  setActiveDropdownMessageId: React.Dispatch<
    React.SetStateAction<string | null>
  >;
  setShowMessageOptions: React.Dispatch<React.SetStateAction<boolean>>;
  setSelectedMessage: React.Dispatch<React.SetStateAction<IMessage | null>>;
  selectedMessage: IMessage | null;
  inputRef: React.RefObject<any>;
  messageLayoutsRef: React.MutableRefObject<
    Map<string, { x: number; y: number; width: number; height: number }>
  >;
}

interface UseMessageActionsReturn {
  handleCopyMessage: (message: IMessage) => Promise<void>;
  handleReplyToMessage: (message: IMessage) => void;
  handleDeleteMessage: (message: IMessage) => Promise<void>;
  handleForwardMessage: (message: IMessage) => void;
  handleEditMessage: (message: IMessage) => void;
  handleMessageLongPress: (messageId: string) => void;
  handleMessageOption: (option: string) => void;
  getMenuItems: (message: IMessage, isCurrentUser: boolean) => any[];
}

export default function useMessageActions({
  currentUserId,
  setMessages,
  setReplyMessage,
  setEditingMessage,
  setText,
  setActiveDropdownMessageId,
  setShowMessageOptions,
  setSelectedMessage,
  selectedMessage,
  inputRef,
  messageLayoutsRef,
}: UseMessageActionsProps): UseMessageActionsReturn {
  // Copy message text to clipboard
  const handleCopyMessage = useCallback(async (message: IMessage) => {
    try {
      const messageText = message.text || "";
      if (messageText) {
        Clipboard.setString(messageText);
      }
    } catch (error) {
      console.error("❌ Error copying message:", error);
      Alert.alert("Error", "Failed to copy message");
    }
  }, []);

  // Set message as reply target
  const handleReplyToMessage = useCallback(
    (message: IMessage) => {
      setReplyMessage(message);
      inputRef.current?.focus();
    },
    [setReplyMessage, inputRef],
  );

  // Trigger dropdown menu on long press with haptic feedback
  const handleMessageLongPress = useCallback(
    (messageId: string) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      const layout = messageLayoutsRef.current.get(messageId);
      if (layout) {
        setActiveDropdownMessageId(messageId);
      } else {
        // If layout not available yet, wait for it
        setTimeout(() => {
          const updatedLayout = messageLayoutsRef.current.get(messageId);
          if (updatedLayout) {
            setActiveDropdownMessageId(messageId);
          }
        }, 50);
      }
    },
    [messageLayoutsRef, setActiveDropdownMessageId],
  );

  // Delete message with confirmation
  const handleDeleteMessage = useCallback(
    async (message: IMessage) => {
      Alert.alert(
        "Delete Message",
        "Are you sure you want to delete this message?",
        [
          {
            text: "Cancel",
            style: "cancel",
          },
          {
            text: "Delete",
            style: "destructive",
            onPress: async () => {
              try {
                const messageId = String(message._id);
                const msgDataId = (message as any).messageData?.id;
                const idToDelete = msgDataId || messageId;

                // Call API to delete message
                await deleteMessage(idToDelete);

                // Update message in state (soft delete - show as deleted)
                setMessages((prev) =>
                  prev.map((m) => {
                    const mId = String(m._id);
                    const mDataId = (m as any).messageData?.id;
                    if (mId === messageId || mDataId === idToDelete) {
                      return {
                        ...m,
                        messageData: {
                          ...(m as any).messageData,
                          is_deleted: true,
                          deleted_at: new Date().toISOString(),
                        },
                      };
                    }
                    return m;
                  }),
                );

                // Update in SQLite (soft delete - just update the message text to empty and mark as deleted)
                if (currentUserId) {
                  try {
                    await chatDB.initialize();
                    // Update message text to empty string (soft delete indicator)
                    await chatDB.updateMessageText(
                      idToDelete,
                      currentUserId,
                      "",
                    );
                  } catch (error) {
                    console.error("❌ Failed to update message in DB:", error);
                  }
                }
              } catch (error: any) {
                console.error("❌ Error deleting message:", error);
                Alert.alert(
                  "Error",
                  error.message || "Failed to delete message",
                );
              }
            },
          },
        ],
      );
    },
    [currentUserId, setMessages],
  );

  // Forward message to another chat
  const handleForwardMessage = useCallback((message: IMessage) => {
    // Get the actual message ID from messageData if available (this is the real backend ID)
    // Otherwise fall back to message._id (which might be a temporary ID)
    const messageData = (message as any).messageData;
    const actualMessageId = messageData?.id || String(message._id);

    // Get message type
    const messageType =
      (message as any).type || messageData?.message_type || "text";

    // Extract all necessary data for forwarding (works for text, audio, images, files, etc.)
    const forwardData = {
      id: actualMessageId,
      message_type: messageType,
      message_text: message.text || messageData?.message_text || null,
      file_url:
        (message as any).data?.file_url || messageData?.file_url || null,
      file_name:
        (message as any).data?.file_name || messageData?.file_name || null,
      mime_type:
        (message as any).data?.mime_type || messageData?.mime_type || null,
      file_size:
        (message as any).data?.file_size || messageData?.file_size || null,
      thumbnail_url:
        (message as any).data?.thumbnail_url ||
        messageData?.thumbnail_url ||
        null,
      file_duration:
        (message as any).data?.file_duration ||
        messageData?.file_duration ||
        null,
      // Include reply metadata if this is a reply message
      reply_to_message_id: messageData?.reply_to_message_id || null,
      reply_preview_text: messageData?.reply_preview_text || null,
      // Include any other relevant fields
    };

    // Navigate to DefaultCall page for forwarding
    router.push({
      pathname: "/DefaultCall",
      params: {
        forwardMessage: "true",
        messageId: actualMessageId, // Use the actual backend message ID
        messageType: messageType,
        messageText: forwardData.message_text || "",
        messageData: JSON.stringify(forwardData),
      },
    });
  }, []);

  // Edit message - populate input with existing text
  const handleEditMessage = useCallback(
    (message: IMessage) => {
      // Set the message text in the input field for editing
      const messageText = message.text || "";
      setText(messageText);
      // DON'T set replyMessage - that's for replying, not editing
      // Clear any existing reply when editing
      setReplyMessage(null);
      inputRef.current?.focus();
      // Store the message being edited
      setEditingMessage(message);
    },
    [setText, setReplyMessage, setEditingMessage, inputRef],
  );

  // Handle message option selection from modal
  const handleMessageOption = useCallback(
    (option: string) => {
      if (!selectedMessage) return;

      switch (option) {
        case "reply":
          handleReplyToMessage(selectedMessage);
          break;
        case "forward":
          handleForwardMessage(selectedMessage);
          break;
        case "delete":
          handleDeleteMessage(selectedMessage);
          break;
        case "copy":
          handleCopyMessage(selectedMessage);
          break;
      }

      setShowMessageOptions(false);
      setSelectedMessage(null);
    },
    [
      selectedMessage,
      handleCopyMessage,
      handleDeleteMessage,
      handleReplyToMessage,
      handleForwardMessage,
      setShowMessageOptions,
      setSelectedMessage,
    ],
  );

  // Generate menu items for dropdown based on message type
  const getMenuItems = useCallback(
    (message: IMessage, isCurrentUser: boolean) => {
      const messageType =
        (message as any).type ||
        (message as any).messageData?.message_type ||
        "text";
      const isDeleted = (message as any).messageData?.is_deleted;
      const menuItems: any[] = [];

      // Don't show menu options for deleted messages (except Status)
      if (isDeleted) {
        menuItems.push({
          text: "Status",
          icon: "information-circle-outline",
          isStatus: true,
          onPress: () => {
            router.push("/(chats)/ChatStatus");
          },
        });
        return menuItems;
      }

      // Reply - available for all messages (curved arrow pointing left)
      menuItems.push({
        text: "Reply",
        iconComponent: ReplyIconNew, // Custom SVG reply icon
        onPress: () => {
          handleReplyToMessage(message);
        },
      });

      // Forward - available for all messages (send icon)
      menuItems.push({
        text: "Forward",
        iconComponent: SendIcon, // Use SendIcon from GiftedChat input
        onPress: () => {
          handleForwardMessage(message);
        },
      });

      // Status - show message status with special styling (circled 'i' icon)
      menuItems.push({
        text: "Status",
        icon: "information-circle-outline",
        isStatus: true,
        onPress: () => {
          // Navigate to ChatStatus screen
          router.push("/(chats)/ChatStatus");
        },
      });

      // Copy - only for text messages (two overlapping rectangles)
      if (messageType === "text" && message.text) {
        menuItems.push({
          text: "Copy",
          iconComponent: CopyIcon, // Use CopyIcon SVG
          onPress: () => {
            handleCopyMessage(message);
          },
        });
      }

      // Edit - only for current user's text messages, not deleted (pencil icon)
      // Backend will validate the 15-minute limit, so we show it for all text messages
      if (
        isCurrentUser &&
        messageType === "text" &&
        message.text &&
        !isDeleted
      ) {
        menuItems.push({
          text: "Edit",
          iconComponent: EditIcon, // Use EditIcon SVG with #F7F7F7 color
          onPress: () => {
            handleEditMessage(message);
          },
        });
      }

      // Delete - available for all messages, but only if not already deleted (trash can icon)
      if (!isDeleted) {
        menuItems.push({
          text: "Delete",
          iconComponent: DeleteIcon, // Use DeleteIcon SVG with #F7F7F7 color
          isDestructive: true,
          onPress: () => {
            handleDeleteMessage(message);
          },
        });
      }

      return menuItems;
    },
    [
      handleForwardMessage,
      handleCopyMessage,
      handleDeleteMessage,
      handleEditMessage,
      handleReplyToMessage,
    ],
  );

  return {
    handleCopyMessage,
    handleReplyToMessage,
    handleDeleteMessage,
    handleForwardMessage,
    handleEditMessage,
    handleMessageLongPress,
    handleMessageOption,
    getMenuItems,
  };
}

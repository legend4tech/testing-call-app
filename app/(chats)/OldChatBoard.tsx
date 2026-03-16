import AppButton from "@/components/buttons/AppButton";
import BackButton from "@/components/buttons/BackButton";
import AudioPlayer from "@/components/chats/AudioPlayer";
import DateSeparator from "@/components/chats/DateSeparator";
import ImagePreviewModal from "@/components/chats/ImagePreviewModal";
import MapPreview from "@/components/chats/MapPreview";
import MessageDropdown from "@/components/chats/MessageDropdown";
import MessageOptionsModal from "@/components/chats/MessageOptionsModal";
import MessageStatusIndicator, {
  MessageStatus,
} from "@/components/chats/MessageStatusIndicator";
import ReplyMessageBar from "@/components/chats/ReplyMessageBar";
import SystemNotification from "@/components/chats/SystemNotification";
import WhatsAppLoadingIndicator from "@/components/chats/WhatsAppLoadingIndicator";
import Typography from "@/components/formatting/Typography";
import AudioRecorderWave from "@/components/HomeSearchAnything/comps/AudioRecorder";
import { AttachIcon } from "@/components/icons/AttachIcon";
import { CopyIcon } from "@/components/icons/CopyIcon";
import { DeleteIcon } from "@/components/icons/DeleteIcon";
import { EditIcon } from "@/components/icons/EditIcon";
import { MicrophoneIcon } from "@/components/icons/Microphone";
import { ReplyIconNew } from "@/components/icons/ReplyIconNew";
import { SendIcon } from "@/components/icons/SendIcon";
import AttachModal from "@/components/modals/AttachModal";
import { DropdownOption } from "@/components/modals/DropdownMenu";
import PDFViewer from "@/components/modals/PDFViewer";
import VendorStoreMap from "@/components/screen-components/VendorStoreMap";
import {
  BottomSheetModal,
  BottomSheetModalRef,
} from "@/components/ui/CustomBottomSheet";
import { Colors } from "@/constants/Colors";
import Icons from "@/constants/Icons";
import images from "@/constants/images";
import { useCall } from "@/contexts/CallContext";
import { LinearGradient } from "expo-linear-gradient";
import { moreVerticalOptions } from "@/data/dummyData";
import {
  ConversationDto,
  LocationSharingSessionDto,
  MessageDto,
  SendAudioMessageRequest,
  SendFileMessageRequest,
  SendMessageRequest,
  SendReplyMessageRequest,
} from "@/helpers/types/chats/chat.type";
import {
  deleteMessage,
  editMessage,
  getActiveLocationSessions,
  sendAudioMessage as sendAudioMessageApi,
  sendFileMessage as sendFileMessageApi,
  sendLocationUpdate,
  sendReplyMessage,
  startLocationSharing,
  stopLocationSharing as stopLocationSharingApi,
  uploadChatAudio,
  uploadChatFile,
} from "@/helpers/utils/chatApi";
import EventBus from "@/helpers/utils/eventBus";
import { playSentSound } from "@/helpers/utils/soundUtils";
import { useAudioRecorder } from "@/hooks/chat/useAudioRecorder";
import useChatWebSocket from "@/hooks/chat/useChatWebSocket";
import useGetMessages from "@/hooks/chat/useGetMessages";
import useLiveKitChat from "@/hooks/chat/useLiveKitChat";
import useMarkMessagesAsRead from "@/hooks/chat/useMarkMessagesAsRead";
import useSendMessage from "@/hooks/chat/useSendMessage";
import useTypingIndicator from "@/hooks/chat/useTypingIndicator";
import useSendCallRequest from "@/hooks/useSendCallRequest";
import { RootState } from "@/redux/store";
import { chatDB } from "@/services/database/chatDatabase";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import Clipboard from "@react-native-clipboard/clipboard";
import { useFocusEffect } from "@react-navigation/native";
import { useQueryClient } from "@tanstack/react-query";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { router, useLocalSearchParams, useNavigation } from "expo-router";
import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  ImageBackground,
  Keyboard,
  Linking,
  Platform,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";

import Swipeable from "react-native-gesture-handler/ReanimatedSwipeable";
import {
  Bubble,
  GiftedChat,
  IMessage,
  InputToolbar,
} from "react-native-gifted-chat";
import ImageView from "react-native-image-viewing";
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSelector } from "react-redux";

/**
 * Helper to determine the correct recipient_id and store_id for API calls.
 * According to chat.md: Either recipient_id OR store_id must be provided.
 * - If storeId is explicitly provided, use store_id (backend auto-resolves to owner)
 * - Otherwise, use recipient_id for direct user-to-user chat
 * @param params - The parameters to determine the recipient_id and store_id
 * @returns The final recipient_id and store_id
 */
const getMessageRecipient = (params: {
  recipientId?: string;
  storeId?: string;
  chatId?: string;
}): { finalRecipientId?: string; finalStoreId?: string } => {
  const { recipientId, storeId, chatId } = params;

  // If storeId is provided, prioritize it - don't use recipient_id
  if (storeId) {
    return {
      finalRecipientId: undefined,
      finalStoreId: storeId,
    };
  }
  return {
    finalRecipientId: recipientId || chatId,
    finalStoreId: undefined,
  };
};

function ChatBoard() {
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);
  // Get current user info from Redux
  const userInfo = useSelector((state: RootState) => state.user.userInfo);
  const currentUserId = userInfo?.id;
  const queryClient = useQueryClient();

  // Get route params - support both recipient_id and store_id
  const {
    chatId,
    chatType,
    data,
    recipientId,
    recipientName,
    storeId,
    conversationId: paramConversationId,
  } = useLocalSearchParams();
  const userData = data ? JSON.parse(data as string) : null;

  // State for conversation
  const [conversationId, setConversationId] = useState<string | null>(
    (paramConversationId as string) || null
  );

  // Track received message IDs for deduplication
  const receivedMessageIdsRef = useRef<Set<string>>(new Set());

  // Local messages state for optimistic updates
  const [messages, setMessages] = useState<IMessage[]>([]);
  const [text, setText] = useState("");
  const [replyMessage, setReplyMessage] = useState<IMessage | null>(null);
  const [editingMessage, setEditingMessage] = useState<IMessage | null>(null);
  // State to force re-render for live location countdown
  const [countdownTick, setCountdownTick] = useState(0);
  const [selectedContact, setSelectedContact] = useState<{
    user_id: string;
    name: string;
    phone?: string;
    profile_image_url?: string;
  } | null>(null);
  const swipeableRowRef = useRef<Map<string, any>>(new Map());
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  const [showCustomView, setShowCustomView] = useState(false);
  const [showAttachmentView, setShowAttachmentView] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(280);
  const [attachmentViewHeight, setAttachmentViewHeight] = useState(0);
  const [imageViewerVisible, setImageViewerVisible] = useState(false);
  const [imageViewerIndex, setImageViewerIndex] = useState(0);
  const [pdfViewerVisible, setPdfViewerVisible] = useState(false);
  const [pdfViewerSource, setPdfViewerSource] = useState<string>("");
  const [pdfViewerFileName, setPdfViewerFileName] =
    useState<string>("Document");
  const [previewImageUri, setPreviewImageUri] = useState<string | null>(null);
  const [previewImageMimeType, setPreviewImageMimeType] = useState<string>("");
  const [previewImageFileName, setPreviewImageFileName] = useState<
    string | undefined
  >(undefined);
  const [showImagePreview, setShowImagePreview] = useState(false);
  const customViewHeight = useSharedValue(0);
  const attachmentHeight = useSharedValue(0);
  const inputRef = useRef<TextInput>(null);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const isSendingMessageRef = useRef(false); // Track if we're in the process of sending a message
  const animatedMessageIds = useRef<Set<string>>(new Set()); // Track which messages have been animated
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null); // For debouncing typing indicators
  const typingHeartbeatRef = useRef<ReturnType<typeof setInterval> | null>(
    null
  ); // For periodic typing heartbeat
  const typingDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null); // For immediate typing indicator sends

  // Chat hooks
  const { sendMessage, isSending } = useSendMessage();
  const { markAsRead } = useMarkMessagesAsRead();

  // Audio recording hook
  const {
    isRecording,
    isPaused,
    recordingDuration,
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
    cancelRecording,
  } = useAudioRecorder();

  // Memoize timer text to prevent recalculation on every render (fixes lag)
  const formattedTimer = useMemo(() => {
    const minutes = Math.floor(recordingDuration / 60);
    const seconds = recordingDuration % 60;
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  }, [recordingDuration]);

  // Memoize isActive to prevent AudioRecorderWave from re-rendering unnecessarily
  const isWaveActive = useMemo(
    () => isRecording && !isPaused,
    [isRecording, isPaused]
  );

  // Message options modal state
  const [showMessageOptions, setShowMessageOptions] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<IMessage | null>(null);
  const [messageOptionsPosition, setMessageOptionsPosition] = useState({
    x: 0,
    y: 0,
  });
  // State for inline message dropdown
  const [activeDropdownMessageId, setActiveDropdownMessageId] = useState<
    string | null
  >(null);
  const messageLayoutsRef = useRef<
    Map<string, { x: number; y: number; width: number; height: number }>
  >(new Map());
  const messageScrollOffsetsRef = useRef<Map<string, number>>(new Map()); // Track scroll offsets for each message
  const giftedChatRef = useRef<any>(null);
  const flatListRef = useRef<any>(null);
  // Track scroll position to detect if user is viewing older messages
  const scrollOffsetRef = useRef<number>(0);
  const isScrolledToTopRef = useRef<boolean>(false);

  // Callback ref to capture FlatList ref without breaking GiftedChat's scroll-to-bottom
  const setFlatListRef = useCallback((ref: any) => {
    flatListRef.current = ref;
    // Also try to access through GiftedChat's internal structure if available
    if (giftedChatRef.current && ref) {
      // GiftedChat might store the ref internally, but we'll use our own
    }
  }, []);

  // Only fetch messages if we have a conversation ID
  // Messages are ALWAYS loaded from SQLite (instant, no loading spinner)
  const {
    messages: apiMessages,
    isPending: isLoadingMessages,
    refetch: refetchMessages,
  } = useGetMessages({
    conversationId: conversationId || "",
    limit: 50,
    offset: 0,
  });
  const { storeInfo } = useSelector((state: RootState) => state.user);

  // Removed route params logging to prevent lag during recording

  // Determine if it's a store or user for call initiation
  const determineCallIdType = useCallback((): "store_id" | "callee_id" => {
    // Removed debug logging to prevent lag during recording

    // For user_to_vendor chats, check if current user is the vendor (store owner)
    if (chatType === "user_to_vendor" || chatType === "user-to-store") {
      const currentUserStoreId = storeInfo?.id || userInfo?.store_id;
      const isCurrentUserVendor =
        storeId && currentUserStoreId && storeId === currentUserStoreId;

      if (isCurrentUserVendor) {
        // Current user IS the vendor - they're calling another user/vendor
        return "callee_id"; // Use user_id
      } else {
        // Current user is a customer - calling the store
        // BUT check if storeId is not the current user's store
        if (storeId && storeId === currentUserStoreId) {
          return "callee_id";
        }
        return "store_id"; // Use store_id
      }
    }

    // For user_to_user chats, always use callee_id
    // Also check for 'user' chatType as it's used for user-to-user chats
    if (chatType === "user_to_user" || chatType === "user") {
      return "callee_id";
    }

    // Priority 1: Check if storeId param exists (and user is not the owner)
    if (storeId) {
      const currentUserStoreId = storeInfo?.id || userInfo?.store_id;
      if (storeId !== currentUserStoreId) {
        return "store_id";
      }
    }

    // Priority 2: If recipientId exists and no storeId (or storeId is user's own), it's a user
    if (
      recipientId &&
      (!storeId || storeId === (storeInfo?.id || userInfo?.store_id))
    ) {
      return "callee_id";
    }

    // Default to callee_id for safety (better than calling yourself)
    return "callee_id";
  }, [storeId, chatType, recipientId, storeInfo?.id, userInfo?.store_id]);
  // Get the ID to use for the call
  const getCallId = useCallback((): string | null => {
    // Removed debug logging to prevent lag during recording

    // For user_to_vendor chats, check if current user is the vendor (store owner)
    if (chatType === "user_to_vendor" || chatType === "user-to-store") {
      // Use storeInfo?.id first (more reliable), then fallback to userInfo?.store_id
      const currentUserStoreId = storeInfo?.id || userInfo?.store_id;
      const isCurrentUserVendor =
        storeId && currentUserStoreId && storeId === currentUserStoreId;

      if (isCurrentUserVendor) {
        // Current user IS the vendor - they're calling the customer
        // userData.id is the correct customer's user_id (from otherParticipantId when vendor views)
        const customerId = userData?.id;

        // Safety check: make sure we're not using the vendor's own ID
        if (customerId && customerId !== userInfo?.id) {
          return customerId as string;
        } else {
          // Fallback to recipientId if userData.id is not available or is the vendor's own ID
          if (recipientId && recipientId !== userInfo?.id) {
            return recipientId as string;
          }
          return null;
        }
      } else {
        // Current user is a customer - call the store using storeId
        // BUT check if storeId is not the current user's store
        if (storeId && storeId === currentUserStoreId) {
          // For store chats, if storeId matches current user's store, use userData.id (the vendor's personal ID)
          if (userData?.id && userData.id !== userInfo?.id) {
            return userData.id as string;
          }
          if (recipientId && recipientId !== userInfo?.id) {
            return recipientId as string;
          }
          return null;
        }
        // Ensure storeId is a string and not an array
        const finalStoreId = Array.isArray(storeId) ? storeId[0] : storeId;
        if (finalStoreId) {
          return finalStoreId as string;
        }
        return null;
      }
    }

    // For user_to_user chats, use recipientId
    // Also check for 'user' chatType as it's used for user-to-user chats
    if (chatType === "user_to_user" || chatType === "user") {
      // Priority 1: Use recipientId if available
      if (recipientId && recipientId !== userInfo?.id) {
        return recipientId as string;
      }

      // Priority 2: Use userData.id if recipientId is not available (userData.id is always the other user's personal ID)
      if (userData?.id && userData.id !== userInfo?.id) {
        return userData.id as string;
      }

      // Priority 3: Fallback to chatId
      if (chatId && chatId !== userInfo?.id) {
        return chatId as string;
      }

      return null;
    }

    // Fallback priority: Check storeId first, but only if it's not the current user's store
    const currentUserStoreId = storeInfo?.id || userInfo?.store_id;

    if (storeId && storeId !== currentUserStoreId) {
      // Store ID exists and is not the current user's store - use it
      return storeId as string;
    }

    // If storeId is the current user's store or doesn't exist, use recipientId
    if (recipientId && recipientId !== userInfo?.id) {
      return recipientId as string;
    }

    // Last resort: use chatId if available
    if (chatId) {
      return chatId as string;
    }

    return null;
  }, [
    storeId,
    recipientId,
    chatId,
    chatType,
    userInfo?.store_id,
    userInfo?.id,
    storeInfo?.id,
    userData?.id,
  ]);

  // Memoize callId and idType to prevent recalculation on every render (fixes lag during recording)
  const callId = useMemo(() => getCallId(), [getCallId]);
  const idType = useMemo(() => determineCallIdType(), [determineCallIdType]);

  // Removed debug logging useEffect to prevent lag during recording

  // Initialize call request hook
  const { sendCallRequest, isSending: isCallSending } = useSendCallRequest({
    userInfo,
    calleeId: callId,
    callType: "audio",
    idType: idType,
  });

  // Handle call button press - initiate call directly
  const handleCallPress = useCallback(async () => {
    console.log("📞 [handleCallPress] Call button pressed");

    if (!callId || !userInfo?.id) {
      console.warn(
        "⚠️ [handleCallPress] Cannot initiate call: missing callId or userInfo",
        {
          callId,
          userId: userInfo?.id,
        }
      );
      Alert.alert("Error", "Unable to initiate call. Please try again.");
      return;
    }

    const currentUserStoreId = storeInfo?.id || userInfo?.store_id;

    // ✅ Prevent calling yourself - check if callId matches current user's ID
    if (idType === "callee_id" && callId === userInfo.id) {
      Alert.alert("Error", "Cannot call yourself");
      console.error(
        "❌ [handleCallPress] Prevented self-call (callee_id matches user ID):",
        {
          callId,
          userId: userInfo.id,
          idType,
        }
      );
      return;
    }

    // ✅ For store calls, verify storeId is not the current user's store
    if (idType === "store_id" && callId === currentUserStoreId) {
      Alert.alert("Error", "Cannot call your own store");
      console.error("❌ [handleCallPress] Prevented calling own store:", {
        callId,
        userStoreId: userInfo.store_id,
        storeInfoId: storeInfo?.id,
        computedStoreId: currentUserStoreId,
        idType,
      });
      return;
    }

    if (isCallSending) {
      console.log("⏳ Call already being initiated...");
      return;
    }

    // Initiate call directly without going to BeforeYouCall
    const result = await sendCallRequest();

    if (!result.success) {
      const errorMessage = result.error || "Failed to initiate call. Please try again.";
      Alert.alert("Error", errorMessage);
    }
  }, [
    callId,
    userInfo?.id,
    userInfo?.store_id,
    idType,
    storeInfo,
    isCallSending,
    sendCallRequest,
  ]);

  // Handle message option selection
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
    [selectedMessage]
  ); // handlers are defined later, we call them inline

  // Convert SQLite messages to IMessage format
  // Use useMemo to prevent object recreation on every render (fixes flashing)
  // MUST be at component level, not inside useEffect
  const convertedMessages = useMemo(() => {
    if (!apiMessages || apiMessages.length === 0) {
      return [];
    }

    return apiMessages.map((msg: MessageDto) => {
      const isCurrentUserMessage =
        String(msg.sender_id) === String(currentUserId);

      // Check if message has reply data - check multiple possible locations
      // 1. Direct reply_to (from SQLite parsed data or API)
      // 2. Check messageData.reply_to as fallback
      // 3. Parse reply_to_data if it's a string (JSON from SQLite)
      let replyToData =
        (msg as any).reply_to || (msg as any).messageData?.reply_to;

      // If reply_to_data exists as a string (JSON), parse it
      if (!replyToData && (msg as any).reply_to_data) {
        try {
          const replyDataStr =
            typeof (msg as any).reply_to_data === "string"
              ? (msg as any).reply_to_data
              : JSON.stringify((msg as any).reply_to_data);
          replyToData = JSON.parse(replyDataStr);
          console.log(
            "🔵 [REPLY PARSE] Parsed reply_to_data from string:",
            replyToData
          );
        } catch (error) {
          console.warn(
            "⚠️ [REPLY PARSE] Failed to parse reply_to_data:",
            error
          );
        }
      }

      // Helper function to normalize reply data structure
      // Handles both API format (message_id, preview_text) and SQLite format (id, message_text)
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

      const normalizedReply = normalizeReplyData(replyToData);

      const messageResult = {
        _id: msg.id,
        text: msg.message_text || "",
        createdAt: new Date(msg.created_at),
        user: {
          _id: msg.sender_id,
          name: msg.sender_name || msg.sender_full_name || "User",
          avatar: msg.sender_profile_image_url || undefined,
        },
        type: msg.message_type || "text",
        image:
          msg.message_type === "image" && msg.file_url
            ? msg.file_url
            : undefined,
        video:
          msg.message_type === "video" && msg.file_url
            ? msg.file_url
            : undefined,
        data: msg.file_url
          ? {
              file_url: msg.file_url,
              file_name: msg.file_name,
              mime_type: (msg as any).mime_type,
            }
          : undefined,
        sent: isCurrentUserMessage,
        received: isCurrentUserMessage && !!msg.read_at,
        // Add replyTo field if reply data exists
        ...(normalizedReply && {
          replyTo: normalizedReply as any,
        }),
        messageData: {
          ...msg,
          // Ensure reply_to is also in messageData for fallback (renderTextMessage checks both)
          reply_to: replyToData || (msg as any).reply_to,
        },
        // Preserve is_forwarded flag
        ...((msg as any).is_forwarded && { is_forwarded: true }),
      };

      // Final debug log to verify replyTo is set
      if (normalizedReply) {
        console.log("✅ [REPLY FINAL] Message object with replyTo:", {
          messageId: messageResult._id,
          messageText: messageResult.text,
          hasReplyTo: !!(messageResult as any).replyTo,
          replyTo: (messageResult as any).replyTo,
          replyToText: (messageResult as any).replyTo?.text,
          replyToUser: (messageResult as any).replyTo?.user?.name,
        });
      }

      return messageResult;
    }) as IMessage[];
  }, [apiMessages, currentUserId]);

  // Collect all image messages for the image viewer gallery
  const imageMessages = useMemo(() => {
    return messages
      .filter((msg) => {
        const msgType = msg.type || (msg as any).messageData?.message_type;
        return (
          msgType === "image" &&
          (msg.image ||
            msg.data?.file_url ||
            (msg as any).messageData?.file_url)
        );
      })
      .map((msg) => {
        const imageUrl =
          msg.image || msg.data?.file_url || (msg as any).messageData?.file_url;
        return {
          uri: imageUrl || "",
        };
      });
  }, [messages]);

  useEffect(() => {
    // Messages are now ALWAYS from SQLite via useGetMessages
    // Convert SQLite messages to IMessage format and display them
    if (!apiMessages || apiMessages.length === 0) {
      // If no messages from SQLite, clear local state (but keep optimistic messages)
      setMessages((prev) => {
        const filtered = prev.filter((m) => {
          const id = String(m._id);
          return id.startsWith("temp-"); // Keep only optimistic/temp messages
        });
        // Only update if actually changed (prevent unnecessary re-renders)
        if (filtered.length === prev.length) return prev;
        return filtered;
      });
      return;
    }

    // Merge API messages with local messages (deduplicate)
    setMessages((prev) => {
      const messageMap = new Map<string, IMessage>();

      // Add existing local messages first (preserve optimistic updates)
      prev.forEach((m) => {
        const id = String(m._id);
        messageMap.set(id, m);
      });

      // Add API messages (will replace temp messages with same content)
      convertedMessages.forEach((m) => {
        const id = String(m._id);
        const existing = messageMap.get(id);

        // If message already exists with same ID, skip (prevent duplicate)
        if (
          existing &&
          String(existing._id) === id &&
          !id.startsWith("temp-")
        ) {
          return; // Already have this message, don't add again
        }

        // If it's replacing a temp message, replace it
        if (existing && String(existing._id).startsWith("temp-")) {
          messageMap.set(id, m);
          return;
        }

        // If message doesn't exist, add it
        if (!existing) {
          messageMap.set(id, m);
        }
      });

      // Remove temp messages that have real equivalents (by text and time, not just ID)
      const tempMessages = Array.from(messageMap.values()).filter((m) =>
        String(m._id).startsWith("temp-")
      );

      tempMessages.forEach((tempMsg) => {
        // Check if there's a real message with same text and similar time
        const hasReal = Array.from(messageMap.values()).some((m) => {
          if (String(m._id).startsWith("temp-")) return false;

          // Match by text content and time (within 5 seconds)
          const textMatch = m.text === tempMsg.text && m.text.trim() !== "";
          const timeMatch =
            Math.abs(
              new Date(m.createdAt).getTime() -
                new Date(tempMsg.createdAt).getTime()
            ) < 5000;

          // Also check if sender is the same
          const senderMatch = String(m.user._id) === String(tempMsg.user._id);

          return textMatch && timeMatch && senderMatch;
        });

        if (hasReal) {
          messageMap.delete(String(tempMsg._id));
        }
      });

      // Convert to array and sort by date
      const sorted = Array.from(messageMap.values()).sort((a, b) => {
        const timeA =
          a.createdAt instanceof Date
            ? a.createdAt.getTime()
            : new Date(a.createdAt).getTime();
        const timeB =
          b.createdAt instanceof Date
            ? b.createdAt.getTime()
            : new Date(b.createdAt).getTime();
        return timeB - timeA;
      });

      // Only update if messages actually changed (prevent unnecessary re-renders and flashing)
      if (sorted.length === prev.length) {
        // Check if all IDs match (exact same messages)
        const prevIds = prev
          .map((m) => String(m._id))
          .sort()
          .join(",");
        const sortedIds = sorted
          .map((m) => String(m._id))
          .sort()
          .join(",");
        if (prevIds === sortedIds) {
          // Messages are the same, return previous to prevent re-render
          return prev;
        }

        // Check if this is just a temp->real ID replacement (same message, different ID)
        // If so, we can skip the update to prevent flashing - let handleNewMessage handle it
        let onlyIdChanged = true;
        for (let i = 0; i < sorted.length; i++) {
          const sortedMsg = sorted[i];
          const prevMsg = prev[i];

          // Check if it's the same message (by text, time, sender) but different ID
          const sameText = sortedMsg.text === prevMsg.text;
          const sameTime =
            Math.abs(
              new Date(sortedMsg.createdAt).getTime() -
                new Date(prevMsg.createdAt).getTime()
            ) < 1000; // Within 1 second
          const sameSender =
            String(sortedMsg.user._id) === String(prevMsg.user._id);
          const onlyIdDiff =
            String(sortedMsg._id) !== String(prevMsg._id) &&
            (String(prevMsg._id).startsWith("temp-") ||
              String(sortedMsg._id).startsWith("temp-"));

          if (!(sameText && sameTime && sameSender && onlyIdDiff)) {
            onlyIdChanged = false;
            break;
          }
        }

        // If only IDs changed (temp->real), keep the previous state to prevent flash
        // The message will be updated by handleNewMessage when WebSocket receives it
        if (onlyIdChanged) {
          return prev;
        }
      }

      return sorted;
    });
  }, [convertedMessages]); // Depend on convertedMessages (which is memoized)

  // Invalidate conversations API whenever ChatBoard mounts/comes into focus
  useFocusEffect(
    React.useCallback(() => {
      // Emit event that this conversation is now open (so Chat.tsx knows not to increment unread_count)
      if (conversationId) {
        console.log(
          "📬 [ChatBoard] Emitting conversation_opened event for:",
          conversationId
        );
        EventBus.emit("conversation_opened", {
          conversation_id: conversationId,
        });
      }

      // Invalidate conversations query to refetch fresh data
      queryClient.invalidateQueries({ queryKey: ["conversations"] });

      // Cleanup: emit conversation_closed when screen loses focus
      return () => {
        if (conversationId) {
          console.log(
            "📬 [ChatBoard] Emitting conversation_closed event for:",
            conversationId
          );
          EventBus.emit("conversation_closed", {
            conversation_id: conversationId,
          });
        }
      };
    }, [queryClient, conversationId, refetchMessages])
  );

  useEffect(() => {
    if (conversationId) {
      console.log(
        "💬 [ChatBoard] Conversation changed, clearing received message IDs and refetching messages"
      );
      receivedMessageIdsRef.current.clear();
      // Refetch messages when conversationId changes to ensure we have the latest
      refetchMessages();
    }
  }, [conversationId, refetchMessages]);

  // Mark messages as read when conversation opens (like WhatsApp)
  useEffect(() => {
    if (conversationId && currentUserId) {
      console.log(
        "💬 [ChatBoard] Marking messages as read for conversation:",
        conversationId
      );

      // 1. Reset unread count in SQLite immediately (frontend-first)
      const resetUnreadInDB = async () => {
        try {
          await chatDB.initialize();
          await chatDB.resetUnreadCount(conversationId, currentUserId);
          console.log("✅ Unread count reset in SQLite");
        } catch (error) {
          console.error("❌ Failed to reset unread count in SQLite:", error);
        }
      };
      resetUnreadInDB();

      // 2. Reset unread count in React Query cache (conversations list) immediately
      queryClient.setQueryData<ConversationDto[]>(
        ["conversations"],
        (oldData) => {
          if (!oldData || !Array.isArray(oldData)) return oldData;

          return oldData.map((conv) => {
            if (conv.id === conversationId) {
              return {
                ...conv,
                unread_count: 0, // Reset to 0 immediately
              };
            }
            return conv;
          });
        }
      );

      // 3. Call API to mark all unread messages as read (background, for read receipts)
      // Collect unread message IDs from current messages
      const unreadMessageIds = messages
        .filter((msg) => {
          // Only mark messages that:
          // 1. Are not sent by current user
          // 2. Don't have a readAt timestamp (unread)
          const isNotMine = String(msg.user._id) !== String(currentUserId);
          const messageData = (msg as any).messageData;
          const isUnread = !messageData?.read_at;
          return isNotMine && isUnread;
        })
        .map((msg) => String(msg._id));

      console.log("📤 [ChatBoard] Unread message IDs to mark:", {
        count: unreadMessageIds.length,
        ids: unreadMessageIds,
      });

      // Only call API if there are unread messages
      if (unreadMessageIds.length > 0) {
        markAsRead({
          conversationId: conversationId,
          messageIds: unreadMessageIds,
        }).catch((error) => {
          console.error("❌ Failed to mark messages as read:", error);
          // Silently fail - unread count already reset in frontend
        });
      } else {
        console.log("ℹ️ [ChatBoard] No unread messages to mark");
      }
    }
  }, [conversationId, currentUserId, markAsRead, queryClient, messages]);

  // Listen for messages_read WebSocket event to update read status
  useEffect(() => {
    console.log(
      "🔔 [ChatBoard] Setting up messages_read EventBus listener for conversation:",
      conversationId
    );

    const handleMessagesRead = async (data: {
      conversation_id: string;
      message_ids: string[];
      read_by: string;
      timestamp: string;
    }) => {
      console.log(
        "🔔🔔🔔 [ChatBoard] ===== RECEIVED messages_read EVENT ====="
      );
      console.log(
        "🔔 [ChatBoard] Full event data:",
        JSON.stringify(data, null, 2)
      );
      console.log("🔔 [ChatBoard] Event details:", {
        conversation_id: data.conversation_id,
        message_count: data.message_ids?.length || 0,
        message_ids: data.message_ids,
        read_by: data.read_by,
        timestamp: data.timestamp,
        current_conversation: conversationId,
      });

      // Only update if this is our conversation
      console.log("🔍 [ChatBoard] Checking conversation match...");
      console.log(
        "🔍 [ChatBoard] data.conversation_id:",
        data.conversation_id,
        typeof data.conversation_id
      );
      console.log(
        "🔍 [ChatBoard] conversationId:",
        conversationId,
        typeof conversationId
      );
      console.log(
        "🔍 [ChatBoard] Are they equal (===)?",
        data.conversation_id === conversationId
      );
      console.log(
        "🔍 [ChatBoard] Are they equal (==)?",
        data.conversation_id == conversationId
      );

      if (data.conversation_id !== conversationId) {
        console.log(
          "⚠️ [ChatBoard] Event for DIFFERENT conversation - ignoring"
        );
        console.log("   Expected:", conversationId);
        console.log("   Received:", data.conversation_id);
        return;
      }

      console.log(
        "✅ [ChatBoard] Event is for OUR conversation - processing..."
      );

      // Update SQLite database
      try {
        console.log("💾 [ChatBoard] Updating SQLite database...");
        await chatDB.initialize();
        for (const messageId of data.message_ids || []) {
          console.log(
            "💾 [ChatBoard] Marking message as read in SQLite:",
            messageId
          );
          await chatDB.markMessageAsRead(messageId, data.timestamp);
        }
        console.log(
          "✅ [ChatBoard] Successfully updated read status in SQLite for",
          data.message_ids?.length,
          "messages"
        );
      } catch (error) {
        console.error("❌ [ChatBoard] Failed to update SQLite:", error);
      }

      // Update messages in state (only if they exist)
      console.log("🎨 [ChatBoard] Updating message state...");
      setMessages((prev) => {
        const messageIdsInState = prev.map((m) => String(m._id));
        console.log(
          "🎨 [ChatBoard] Messages in state:",
          messageIdsInState.length
        );
        console.log("🎨 [ChatBoard] Looking for:", data.message_ids);

        let foundCount = 0;
        const updated = prev.map((msg) => {
          const msgId = String(msg._id);
          const msgDataId = (msg as any).messageData?.id;

          // Check BOTH _id and messageData.id (for temp messages that have real IDs in messageData)
          const isMatch =
            data.message_ids?.includes(msgId) ||
            (msgDataId && data.message_ids?.includes(String(msgDataId)));

          if (isMatch) {
            foundCount++;
            console.log(
              "✓ [ChatBoard] Updating message in state:",
              msgId,
              "messageData.id:",
              msgDataId
            );
            return {
              ...msg,
              received: true,
              messageData: {
                ...(msg as any).messageData,
                read_at: data.timestamp,
              },
            };
          }
          return msg;
        });

        console.log(
          `✅[ChatBoard] Updated ${foundCount}/${data.message_ids?.length || 0} messages in state`
        );
        if (foundCount === 0) {
          console.log(
            "ℹ️ [ChatBoard] Message not in state yet - will be loaded with read_at from SQLite on next fetch"
          );
        }

        return updated;
      });

      console.log(
        "✅✅✅ [ChatBoard] ===== FINISHED PROCESSING messages_read EVENT ====="
      );
    };

    EventBus.on("messages_read", handleMessagesRead);
    console.log(
      "✅ [ChatBoard] EventBus listener registered for messages_read"
    );

    return () => {
      console.log("🔕 [ChatBoard] Cleaning up messages_read EventBus listener");
      EventBus.off("messages_read", handleMessagesRead);
    };
  }, [conversationId]);

  // Calculate bottom offset: when attachment view is open (and keyboard is NOT visible), add its height to push input up
  // This mimics Android PopupWindow behavior - appears at bottom and pushes content up
  const bottomOffset = useMemo(() => {
    if (showAttachmentView && attachmentViewHeight > 0 && !isKeyboardVisible) {
      // Push input up by the attachment view height (similar to keyboard)
      // On Android, ensure we account for safe area properly
      const offset =
        Platform.OS === "android"
          ? attachmentViewHeight
          : -insets.bottom + attachmentViewHeight;
      return offset;
    }
    return Platform.OS === "android" ? 0 : -insets.bottom;
  }, [
    showAttachmentView,
    attachmentViewHeight,
    isKeyboardVisible,
    insets.bottom,
  ]);

  // Animation values for attach/send icon transition
  const attachIconScale = useSharedValue(1);
  const attachIconRotation = useSharedValue(0);
  const attachIconOpacity = useSharedValue(1);
  const sendIconScale = useSharedValue(0);
  const sendIconRotation = useSharedValue(-90);
  const sendIconOpacity = useSharedValue(0);
  const [visible, setVisible] = useState(false);
  const bottomSheetRef = useRef<BottomSheetModalRef>(null);
  const handleChatBubblePress = (message: any) => {
    console.log("Chat bubble pressed:", message);
  };

  const handlePaymentPress = (data: any) => {
    console.log("Payment pressed:", data);
  };

  const openPhotoGallery = async () => {
    try {
      // Check current permission status
      const { status: currentStatus } =
        await ImagePicker.getMediaLibraryPermissionsAsync();

      let finalStatus = currentStatus;

      // Request permission if not already granted
      if (currentStatus !== "granted") {
        const { status: requestedStatus } =
          await ImagePicker.requestMediaLibraryPermissionsAsync();
        finalStatus = requestedStatus;
      }

      if (finalStatus !== "granted") {
        Alert.alert(
          "Permission Required",
          "Gallery permission is required to select images. Please enable it in your device settings.",
          [
            { text: "Cancel", style: "cancel" },
            {
              text: "Open Settings",
              onPress: () => {
                if (Platform.OS === "android") {
                  Linking.openSettings();
                } else {
                  Linking.openURL("app-settings:");
                }
              },
            },
          ]
        );
        return;
      }

      // Launch image library - allow both images and videos
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.All, // Allow images, videos, etc.
        allowsEditing: false,
        allowsMultipleSelection: false, // Send one at a time for now
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        const mimeType =
          asset.mimeType ||
          (asset.type === "video" ? "video/mp4" : "image/jpeg");

        // Close attachment view
        setShowAttachmentView(false);
        attachmentHeight.value = withTiming(0, { duration: 250 });
        setTimeout(() => {
          setAttachmentViewHeight(0);
        }, 250);

        // Only show preview for images, videos can be sent immediately
        if (mimeType.startsWith("image/")) {
          // Show preview for images
          setPreviewImageUri(asset.uri);
          setPreviewImageMimeType(mimeType);
          setPreviewImageFileName(asset.fileName || undefined);
          setShowImagePreview(true);
        } else {
          // Send videos and other files immediately
          await sendFileMessage(
            asset.uri,
            mimeType,
            asset.fileName || undefined
          );
        }
      }
    } catch (error) {
      console.error("Error opening photo gallery:", error);
      Alert.alert(
        "Error",
        "Failed to access photo gallery. Please try again.",
        [{ text: "OK" }]
      );
    }
  };

  const openDocumentPicker = async () => {
    try {
      // Launch document picker
      const result = await DocumentPicker.getDocumentAsync({
        type: "*/*", // Allow all file types
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        const mimeType = asset.mimeType || "application/octet-stream";

        // Close attachment view
        setShowAttachmentView(false);
        attachmentHeight.value = withTiming(0, { duration: 250 });
        setTimeout(() => {
          setAttachmentViewHeight(0);
        }, 250);

        // Upload and send file immediately
        await sendFileMessage(asset.uri, mimeType, asset.name || undefined);
      }
    } catch (error) {
      console.error("Error opening document picker:", error);
      Alert.alert("Error", "Failed to access documents. Please try again.", [
        { text: "OK" },
      ]);
    }
  };

  const openCamera = async () => {
    try {
      // Check current camera permission status
      const { status: currentStatus } =
        await ImagePicker.getCameraPermissionsAsync();

      let finalStatus = currentStatus;

      // Request permission if not already granted
      if (currentStatus !== "granted") {
        const { status: requestedStatus } =
          await ImagePicker.requestCameraPermissionsAsync();
        finalStatus = requestedStatus;
      }

      if (finalStatus !== "granted") {
        Alert.alert(
          "Permission Required",
          "Camera permission is required to take photos. Please enable it in your device settings.",
          [
            { text: "Cancel", style: "cancel" },
            {
              text: "Open Settings",
              onPress: () => {
                if (Platform.OS === "android") {
                  Linking.openSettings();
                } else {
                  Linking.openURL("app-settings:");
                }
              },
            },
          ]
        );
        return;
      }

      // Launch camera - allow both photo and video
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.All, // Allow images and videos
        allowsEditing: false,
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        const mimeType =
          asset.mimeType ||
          (asset.type === "video" ? "video/mp4" : "image/jpeg");

        // Close attachment view
        setShowAttachmentView(false);
        attachmentHeight.value = withTiming(0, { duration: 250 });
        setTimeout(() => {
          setAttachmentViewHeight(0);
        }, 250);

        // Only show preview for images, videos can be sent immediately
        if (mimeType.startsWith("image/")) {
          // Show preview for images
          setPreviewImageUri(asset.uri);
          setPreviewImageMimeType(mimeType);
          setPreviewImageFileName(asset.fileName || undefined);
          setShowImagePreview(true);
        } else {
          // Send videos and other files immediately
          await sendFileMessage(
            asset.uri,
            mimeType,
            asset.fileName || undefined
          );
        }
      }
    } catch (error) {
      console.error("Error opening camera:", error);
      Alert.alert("Error", "Failed to access camera. Please try again.", [
        { text: "OK" },
      ]);
    }
  };

  const handleAttachSelect = (option: any) => {
    switch (option.action) {
      case "gallery":
        openPhotoGallery();
        break;
      case "location":
        router.push({
          pathname: "/(chats)/LiveLocation",
          params: {
            data: data || (userData ? JSON.stringify(userData) : undefined),
          },
        });
        break;
      case "store":
        router.push("/(chats)/AttachmentStore");
        break;
      case "contact":
        router.push({
          pathname: "/DefaultCall",
          params: {
            showContacts: "true",
            shareContact: "true", // Add this flag to indicate sharing (not forwarding)
          },
        });
        break;
      case "camera":
        openCamera();
        break;
      case "audio":
        break;
      case "document":
        openDocumentPicker();
        break;
      case "wallet":
        router.push("/(chats)/AttachmentWallet");
        break;
    }
  };

  const getChatTitle = () => {
    switch (chatType) {
      case "official":
        return "Official KudiCall";
      case "ai":
        return "KudiCall AI";
      case "user":
      case "user_to_vendor":
      case "user-to-store":
      default:
        // Priority: recipientName > userData.name > userData.store_name > 'Chat'
        return (
          recipientName || userData?.name || userData?.store_name || "Chat"
        );
    }
  };

  const handleDropdownSelect = (option: any) => {
    switch (option.action) {
      case "request_money":
        router.push({
          pathname: "/(chats)/RequestMoney",
          params: {
            title: "Request money",
            source: "chat",
            desc: "How much would you like to request from this user?",
          },
        });
        break;
      case "send_money":
        const recipientNameToPass =
          recipientName || userData?.name || userData?.store_name || "User";
        router.push({
          pathname: "/(call)/SendMoneyOnCall",
          params: {
            source: "chat",
            recipientName: recipientNameToPass,
          },
        });
        break;
      case "view_profile":
        router.push("/(call)/UsersProfile");
        break;
      case "shared_files":
        router.push({
          pathname: "/(chats)/SharedFiles",
          params: {
            conversationId: conversationId,
            recipientName:
              recipientName || userData?.name || userData?.store_name || "Chat",
          },
        });
        break;
      case "my_cart":
        router.push({
          pathname: "/(call)/Cart",
          params: { source: "chat", title: "Saved for checkout" },
        });
        break;
      case "block":
        // setBlockUser(true)
        break;
    }
  };
  const handleOfficialDropdownSelect = (option: any) => {
    switch (option.action) {
      case "view_profile":
        router.push("/(chats)/OfficialProfile");
        break;
      case "shared_files":
        router.push({
          pathname: "/(chats)/SharedFiles",
          params: {
            conversationId: conversationId,
            recipientName:
              recipientName || userData?.name || userData?.store_name || "Chat",
          },
        });
        break;
    }
  };
  useEffect(() => {
    const show = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      (e) => {
        // If attachment view is active, prevent keyboard from opening
        if (showAttachmentView) {
          Keyboard.dismiss();
          inputRef.current?.blur();
          return;
        }
        const height = e.endCoordinates.height;
        setKeyboardHeight(height);
        setIsKeyboardVisible(true);
        customViewHeight.value = withTiming(0);
        setShowCustomView(false);
        // Close attachment view when keyboard opens
        if (showAttachmentView) {
          attachmentHeight.value = withTiming(0, { duration: 200 });
          setAttachmentViewHeight(0);
          setTimeout(() => setShowAttachmentView(false), 200);
        }
      }
    );
    const hide = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide",
      () => {
        setIsKeyboardVisible(false);
        // If attachment view should be shown, animate it to keyboard height (capped at 240)
        if (showAttachmentView && keyboardHeight > 0) {
          const cappedHeight = Math.min(keyboardHeight, 240);
          attachmentHeight.value = withTiming(cappedHeight, { duration: 300 });
          setAttachmentViewHeight(cappedHeight);
        }
      }
    );
    return () => {
      show.remove();
      hide.remove();
    };
  }, [showAttachmentView, keyboardHeight]);

  // Handle new messages from WebSocket or LiveKit
  const handleNewMessage = useCallback(
    async (message: MessageDto) => {
      console.log("💬 [ChatBoard] handleNewMessage called:", {
        messageId: message.id,
        conversationId: message.conversation_id,
        currentConversationId: conversationId,
        senderId: message.sender_id,
        currentUserId: currentUserId,
        messageText: message.message_text?.substring(0, 50),
      });

      // Validate and sanitize message ID - ensure it's not undefined or contains 'undefined'
      let messageId = message.id;
      if (
        !messageId ||
        messageId.includes("undefined") ||
        messageId === "location-undefined"
      ) {
        console.error(
          "❌ Invalid message ID received, generating new one:",
          messageId
        );
        messageId = `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      }

      // Deduplicate: check if message already exists
      if (receivedMessageIdsRef.current.has(messageId)) {
        console.log("🔄 Duplicate message ignored:", messageId);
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
          console.log("💾 Message saved to local DB:", messageId);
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
        console.log(
          "💬 ✅ New message for current conversation, adding immediately..."
        );

        // Update conversation ID if we didn't have it
        if (!conversationId && message.conversation_id) {
          console.log(
            "💬 Setting conversation ID from received message:",
            message.conversation_id
          );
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
            const msgId = typeof m._id === "string" ? m._id : String(m._id);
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

        const newMessage: IMessage = {
          _id: messageId, // Use the sanitized messageId from above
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
          data:
            message.message_type === "audio"
              ? {
                  // For sent messages, preserve original local file for waveform
                  file_url: originalFileUrl || message.file_url || undefined,
                  file_name: message.file_name || undefined,
                  mime_type: (message as any).mime_type,
                  duration: (message as any).duration_seconds
                    ? `${Math.floor((message as any).duration_seconds / 60)}:${String(Math.floor((message as any).duration_seconds % 60)).padStart(2, "0")} `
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
          console.log(
            "🔵 [REPLY WS] Message received via WebSocket has reply_to:",
            {
              messageId: message.id,
              messageText: message.message_text?.substring(0, 50),
              reply_to: message.reply_to,
              reply_toKeys: Object.keys(message.reply_to || {}),
              fullMessage: message,
            }
          );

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
            console.log(
              "✅ [REPLY WS] Normalized reply data added to message:",
              {
                messageId: message.id,
                replyTo: normalizedReply,
                replyToText: normalizedReply.text?.substring(0, 50),
                replyToUser: normalizedReply.user?.name,
              }
            );
          } else {
            console.warn("⚠️ [REPLY WS] Failed to normalize reply data:", {
              messageId: message.id,
              reply_to: message.reply_to,
              reply_toType: typeof message.reply_to,
            });
          }
        } else {
          console.log(
            "ℹ️ [REPLY WS] Message received via WebSocket has no reply_to:",
            {
              messageId: message.id,
              messageText: message.message_text?.substring(0, 50),
              hasReplyTo: !!message.reply_to,
              messageType: message.message_type,
            }
          );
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
                    new Date(message.created_at).getTime()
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
            console.log(
              "🔄 Message already in local state (or matching temp message exists), skipping"
            );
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
                      new Date(message.created_at).getTime()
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
                      new Date(message.created_at).getTime()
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
                    (m as any).messageData?.message_text || "{}"
                  );
                  const realLocationData = JSON.parse(
                    message.message_text || "{}"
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
                } catch (error) {
                  // If parsing fails, keep the temp message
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
                      new Date(message.created_at).getTime()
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

          console.log(
            "✅ Adding WebSocket/LiveKit message to local state immediately"
          );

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
                  locationData.session_id
                );
                console.log(
                  "📍 Mapped location message to session:",
                  messageId,
                  "->",
                  locationData.session_id
                );
              }
            } catch (error) {
              console.error(
                "❌ Failed to parse location data from message:",
                error
              );
            }
          }

          // Add new message (list is inverted, so prepend)
          return [newMessage, ...withoutTemp];
        });

        // DO NOT refetch - we already updated local state immediately
        // Refetching causes UI flicker and is unnecessary since we update state directly
      } else if (conversationId) {
        // Message for different conversation
        console.log(
          "💬 New message for different conversation:",
          message.conversation_id
        );
      } else {
        // No conversation ID yet, but we got a message - this might be for a new conversation
        if (message.conversation_id) {
          console.log(
            "💬 Setting conversation ID from received message:",
            message.conversation_id
          );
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
    [conversationId, refetchMessages, currentUserId]
  );

  // WebSocket hook for global notifications
  useChatWebSocket({
    onChatMessageReceived: handleNewMessage,
  });

  // Handle message edited events from WebSocket
  useEffect(() => {
    const handleMessageEdited = (data: any) => {
      console.log("✏️ [ChatBoard] Message edited event:", data);
      const { message_id, conversation_id, message_text, edited_at } = data;

      // Only update if it's in the current conversation
      if (conversation_id === conversationId) {
        setMessages((prev) =>
          prev.map((msg) => {
            const msgId = String(msg._id);
            const msgDataId = (msg as any).messageData?.id;
            if (msgId === message_id || msgDataId === message_id) {
              return {
                ...msg,
                text: message_text,
                messageData: {
                  ...(msg as any).messageData,
                  message_text: message_text,
                  is_edited: true,
                  edited_at: edited_at || new Date().toISOString(),
                },
              };
            }
            return msg;
          })
        );
      }
    };

    EventBus.on("message_edited", handleMessageEdited);
    return () => {
      EventBus.off("message_edited", handleMessageEdited);
    };
  }, [conversationId]);

  // Handle message deleted events from WebSocket
  useEffect(() => {
    const handleMessageDeleted = (data: any) => {
      console.log("🗑️ [ChatBoard] Message deleted event:", data);
      const { message_id, conversation_id } = data;

      // Only update if it's in the current conversation
      if (conversation_id === conversationId) {
        setMessages((prev) =>
          prev.map((msg) => {
            const msgId = String(msg._id);
            const msgDataId = (msg as any).messageData?.id;
            if (msgId === message_id || msgDataId === message_id) {
              return {
                ...msg,
                messageData: {
                  ...(msg as any).messageData,
                  is_deleted: true,
                  deleted_at: new Date().toISOString(),
                },
              };
            }
            return msg;
          })
        );
      }
    };

    EventBus.on("message_deleted", handleMessageDeleted);
    return () => {
      EventBus.off("message_deleted", handleMessageDeleted);
    };
  }, [conversationId]);

  // LiveKit hook for real-time in-room delivery (only when we have conversationId)
  const { sendLiveKitMessage, isConnected: isLiveKitConnected } =
    useLiveKitChat({
      conversationId: conversationId || null,
      onMessageReceived: handleNewMessage,
      enabled: !!conversationId, // Only enable when we have a conversation
    });

  // Typing indicator hook
  const { typingUsers, sendTyping } = useTypingIndicator({
    conversationId: conversationId || null,
    currentUserId: currentUserId || null,
    enabled: !!conversationId,
  });

  // Track if we've sent typing: true for current typing session
  const hasSentTypingRef = useRef(false);

  // Handle text changes with typing indicator
  const handleTextChange = useCallback(
    (newText: string) => {
      setText(newText);

      // Clear existing timeout for stopping typing
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = null;
      }

      // Clear debounce timeout
      if (typingDebounceRef.current) {
        clearTimeout(typingDebounceRef.current);
        typingDebounceRef.current = null;
      }

      // Send typing: true IMMEDIATELY when user types (with small debounce to avoid spam)
      if (newText.length > 0 && conversationId) {
        // Mark that user is typing
        hasSentTypingRef.current = true;

        // Send typing indicator immediately (debounced by 300ms to avoid spam on fast typing)
        // This triggers backend event right away so other user sees it immediately
        typingDebounceRef.current = setTimeout(() => {
          // Send immediately - this triggers backend event right away
          sendTyping(true).catch((err) => {
            console.error("Failed to send typing indicator:", err);
          });
        }, 300); // Small debounce (300ms) to batch rapid keystrokes

        // Start heartbeat ONLY if not already running (don't restart on every keystroke)
        if (!typingHeartbeatRef.current) {
          // Start heartbeat: send typing: true every 2.5 seconds while user is typing
          // This keeps the indicator alive on recipient's side (they auto-clear after 3 seconds)
          typingHeartbeatRef.current = setInterval(() => {
            if (conversationId && hasSentTypingRef.current) {
              // Send periodic heartbeat to keep indicator alive
              sendTyping(true).catch((err) => {
                console.error("Failed to send typing heartbeat:", err);
              });
            }
          }, 2500); // Send every 2.5 seconds (before 3-second auto-clear on recipient)
        }
      } else if (newText.length === 0 && conversationId) {
        // Text cleared - stop typing immediately
        if (hasSentTypingRef.current) {
          hasSentTypingRef.current = false;
          // Clear debounce
          if (typingDebounceRef.current) {
            clearTimeout(typingDebounceRef.current);
            typingDebounceRef.current = null;
          }
          // Clear heartbeat
          if (typingHeartbeatRef.current) {
            clearInterval(typingHeartbeatRef.current);
            typingHeartbeatRef.current = null;
          }
          sendTyping(false).catch((err) => {
            console.error("Failed to send typing indicator:", err);
          });
        }
      }

      // Send typing: false after 2 seconds of no typing (debounce)
      typingTimeoutRef.current = setTimeout(() => {
        if (conversationId && hasSentTypingRef.current) {
          hasSentTypingRef.current = false;
          // Clear debounce
          if (typingDebounceRef.current) {
            clearTimeout(typingDebounceRef.current);
            typingDebounceRef.current = null;
          }
          // Clear heartbeat when stopping
          if (typingHeartbeatRef.current) {
            clearInterval(typingHeartbeatRef.current);
            typingHeartbeatRef.current = null;
          }
          sendTyping(false).catch((err) => {
            console.error("Failed to send typing indicator:", err);
          });
        }
      }, 2000);
    },
    [sendTyping, conversationId]
  );

  // Cleanup typing timeout, debounce, and heartbeat on unmount or conversation change
  useEffect(() => {
    // Reset typing state when conversation changes
    hasSentTypingRef.current = false;

    // Clear any existing intervals/timeouts
    if (typingHeartbeatRef.current) {
      clearInterval(typingHeartbeatRef.current);
      typingHeartbeatRef.current = null;
    }
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }
    if (typingDebounceRef.current) {
      clearTimeout(typingDebounceRef.current);
      typingDebounceRef.current = null;
    }

    return () => {
      // Cleanup on unmount or conversation change
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = null;
      }
      if (typingHeartbeatRef.current) {
        clearInterval(typingHeartbeatRef.current);
        typingHeartbeatRef.current = null;
      }
      if (typingDebounceRef.current) {
        clearTimeout(typingDebounceRef.current);
        typingDebounceRef.current = null;
      }
      // Send typing: false when component unmounts or conversation changes
      if (conversationId && hasSentTypingRef.current) {
        hasSentTypingRef.current = false;
        sendTyping(false).catch((err) => {
          console.error("Failed to send typing indicator:", err);
        });
      }
    };
  }, [conversationId, sendTyping]);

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

        console.log("✏️ Editing message:", idToEdit, "New text:", messageText);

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
                messageText
              );
              console.log("💾 Message edited in SQLite:", idToEdit);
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

      console.log("🔍 Checking recipient/store:", {
        recipientId,
        storeId,
        chatId,
        finalRecipientId,
        finalStoreId,
        userData: userData
          ? { id: userData.id, name: userData.name || userData.store_name }
          : null,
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
          "Cannot send message: No recipient or store specified. Please go back and try again."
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
          name: userInfo?.name || userInfo?.full_name || "You",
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
              replyMessage.type ||
              (replyMessage as any).messageData?.message_type ||
              "text",
            image: replyMessage.image,
            video: replyMessage.video,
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
        read_at: null, // Default: not read yet (single checkmark)
        sync_status: "pending", // Mark as pending for status indicator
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

      console.log("💬 Adding optimistic message with temp ID:", tempId);

      // CRITICAL: Clear text input IMMEDIATELY (before any async operations)
      // This ensures the input clears instantly when user clicks send
      setText("");

      // Stop typing indicator when message is sent
      if (conversationId && hasSentTypingRef.current) {
        hasSentTypingRef.current = false;
        // Clear debounce
        if (typingDebounceRef.current) {
          clearTimeout(typingDebounceRef.current);
          typingDebounceRef.current = null;
        }
        // Clear heartbeat when message is sent
        if (typingHeartbeatRef.current) {
          clearInterval(typingHeartbeatRef.current);
          typingHeartbeatRef.current = null;
        }
        sendTyping(false).catch((err) => {
          console.error("Failed to send typing indicator:", err);
        });
      }

      // Clear reply message and editing message to hide the bars
      setReplyMessage(null);
      setEditingMessage(null);

      // Set sending flag to keep send icon visible during send process
      isSendingMessageRef.current = true;

      // Optimistically add message to UI IMMEDIATELY using functional update
      // This ensures the message appears instantly
      setMessages((prev) => {
        // Use GiftedChat.append for proper message ordering (newest at top for inverted list)
        const updated = GiftedChat.append(prev, [optimisticMessage]);
        return updated;
      });

      // If user is scrolled to top (viewing older messages), scroll to bottom immediately (WhatsApp behavior)
      if (isScrolledToTopRef.current && flatListRef.current) {
        // GiftedChat uses inverted FlatList, so scrollToOffset(0) scrolls to bottom (newest messages)
        try {
          flatListRef.current.scrollToOffset({ offset: 0, animated: true });
        } catch (error) {
          console.warn(
            "Failed to scroll to bottom after sending message:",
            error
          );
        }
      }

      // Play sent sound
      playSentSound();

      // Reset sending flag immediately so icons can appear right away
      // The API request will continue in the background
      isSendingMessageRef.current = false;

      // Save optimistic message to local DB in background (non-blocking)
      // This happens after clearing text and updating UI for instant feedback
      if (currentUserId) {
        // Don't await - let it run in background
        chatDB
          .initialize()
          .then(() =>
            chatDB.saveMessage(optimisticMessageData, currentUserId, "pending")
          )
          .then(() =>
            console.log("💾 Optimistic message saved to local DB:", tempId)
          )
          .catch((error) => {
            console.error(
              "❌ Failed to save optimistic message to local DB:",
              error
            );
            // Continue even if DB save fails
          });
      }

      // Send via API to persist message to backend (optimistic update already shown)
      try {
        let response: MessageDto;

        // Use dedicated reply endpoint if replying, otherwise use regular sendMessage
        if (replyMessage) {
          const replyRequest: SendReplyMessageRequest = {
            message_text: messageText,
            reply_to_message_id: String(replyMessage._id),
            conversation_id: conversationId || undefined,
          };

          // Always check recipientId first, only use store_id if recipientId is not available
          if (finalRecipientId) {
            replyRequest.recipient_id = finalRecipientId;
          } else if (finalStoreId) {
            replyRequest.store_id = finalStoreId;
          }

          if (!replyRequest.recipient_id && !replyRequest.store_id) {
            throw new Error("Neither recipient_id nor store_id provided");
          }

          console.log("📤 Sending reply message to API...");
          response = await sendReplyMessage(replyRequest);
        } else {
          const request: SendMessageRequest = {
            message_text: messageText,
            conversation_id: conversationId || undefined,
          };

          // Always check recipientId first, only use store_id if recipientId is not available
          if (finalRecipientId) {
            request.recipient_id = finalRecipientId;
          } else if (finalStoreId) {
            request.store_id = finalStoreId;
          }

          if (!request.recipient_id && !request.store_id) {
            throw new Error("Neither recipient_id nor store_id provided");
          }

          console.log("📤 Sending message to API...");
          response = await sendMessage(request);
        }

        if (!response) {
          throw new Error("No response from server");
        }

        console.log("✅ Message sent successfully:", response);

        // CRITICAL: Mark this message ID as received IMMEDIATELY (before any async operations)
        // This prevents WebSocket/LiveKit from adding it again when they receive it
        receivedMessageIdsRef.current.add(response.id);

        // Save server response to local DB (update from pending to synced)
        if (currentUserId) {
          try {
            await chatDB.initialize();

            // Ensure reply_to_data is preserved if server response doesn't include it
            // The server might return reply_to in a different format, so we need to ensure reply_to_data is saved
            const messageToSave = { ...response };
            if (
              optimisticMessageData.reply_to_data &&
              !messageToSave.reply_to_data &&
              !(messageToSave as any).reply_to_data
            ) {
              // Server response doesn't have reply_to_data, preserve it from our original request
              (messageToSave as any).reply_to_data =
                optimisticMessageData.reply_to_data;
              (messageToSave as any).reply_to_message_id =
                optimisticMessageData.reply_to_message_id;
              console.log(
                "🔵 [REPLY PRESERVE] Preserving reply_to_data from optimistic message:",
                {
                  reply_to_data: (messageToSave as any).reply_to_data,
                  reply_to_message_id: (messageToSave as any)
                    .reply_to_message_id,
                }
              );
            }

            // Debug: Log what we're saving to SQLite
            if (
              optimisticMessageData.reply_to_data ||
              (messageToSave as any).reply_to ||
              (messageToSave as any).reply_to_data
            ) {
            }

            await chatDB.saveMessage(messageToSave, currentUserId, "synced");
            // Update temp message to real message in DB
            await chatDB.updateMessageSyncStatus(tempId, "synced");
            console.log("💾 Server message saved to local DB:", response.id);
          } catch (saveError) {
            console.error(
              "❌ Failed to save server message to local DB:",
              saveError
            );
            // Don't throw - message is already in UI, just log the error
          }

          // Update messageData in UI state to reflect synced status
          // DON'T update the _id - keep it as temp ID to prevent duplicate messages
          // The message will be replaced naturally when WebSocket/LiveKit receives it or SQLite refetches
          setMessages((prev) => {
            return prev.map((msg) => {
              const id =
                typeof msg._id === "string" ? msg._id : String(msg._id);
              if (id === tempId) {
                return {
                  ...msg,
                  // Keep temp ID - don't update _id to prevent duplicate/flashing
                  messageData: {
                    ...(msg as any).messageData,
                    ...response, // Update with server response data
                    sync_status: "synced", // Update status to synced (set last to ensure it's not overwritten)
                  },
                };
              }
              return msg;
            });
          });

          // CRITICAL: Update conversation's last message preview in SQLite
          // This ensures the last message appears in ChatCard when user goes back to Chat.tsx
          const finalConversationId =
            response.conversation_id || conversationId;
          if (finalConversationId) {
            try {
              // Get current conversation from SQLite
              const conversations =
                await chatDB.getConversations(currentUserId);
              const currentConv = conversations.find(
                (c) => c.id === finalConversationId
              );

              if (currentConv) {
                // Update conversation with new last message
                await chatDB.saveConversation(
                  {
                    ...currentConv,
                    last_message_preview: response.message_text || "[Media]",
                    last_message_type: response.message_type,
                    last_message_at: response.created_at,
                    last_message_created_at: response.created_at,
                  },
                  currentUserId
                );
                console.log("💾 Updated conversation last message in SQLite");

                // CRITICAL: Invalidate conversations query so Chat.tsx refetches from SQLite
                // This ensures the updated last message appears immediately when user goes back
                queryClient.invalidateQueries({ queryKey: ["conversations"] });
                console.log(
                  "🔄 Invalidated conversations query to refresh Chat.tsx"
                );
              } else {
                // Conversation doesn't exist yet, create it with basic info
                // The full conversation will be synced from API later
                const newConv: ConversationDto = {
                  id: finalConversationId,
                  conversation_type: "user_to_vendor", // Default, will be updated by API sync
                  created_at: response.created_at,
                  updated_at: response.created_at,
                  last_message_at: response.created_at,
                  last_message_created_at: response.created_at,
                  last_message_preview: response.message_text || "[Media]",
                  last_message_type: response.message_type,
                  other_participant_id:
                    (recipientId as string) || (storeId as string) || "",
                  other_participant_name:
                    recipientName || userData?.name || "User",
                  other_participant_full_name:
                    recipientName || userData?.name || "User",
                  unread_count: 0, // Your own message, so unread is 0
                  room_name: `chat - ${finalConversationId} `,
                };
                await chatDB.saveConversation(newConv, currentUserId);
                console.log("💾 Created new conversation in SQLite");

                // CRITICAL: Invalidate conversations query so Chat.tsx refetches from SQLite
                // This ensures the new conversation appears immediately in the chat list
                queryClient.invalidateQueries({ queryKey: ["conversations"] });
                console.log(
                  "🔄 Invalidated conversations query to refresh Chat.tsx with new conversation"
                );
              }
            } catch (error) {
              console.error(
                "❌ Failed to update conversation in SQLite:",
                error
              );
            }
          }

          // DON'T refetch - WebSocket/LiveKit will handle the real message
          // Refetching here causes double display/flashing
        }

        // Mark this message ID as received BEFORE WebSocket/LiveKit can add it
        // This prevents echo from being added again
        receivedMessageIdsRef.current.add(response.id);

        // Update conversation ID if this was a new conversation
        const finalConversationId = response.conversation_id || conversationId;
        if (
          response.conversation_id &&
          response.conversation_id !== conversationId
        ) {
          setConversationId(response.conversation_id);
        }

        // Also send via LiveKit if connected
        if (isLiveKitConnected && response) {
          sendLiveKitMessage(response);
        }

        // Note: isSendingMessageRef.current was already reset earlier to show icons immediately
      } catch (error: any) {
        console.error("❌ Failed to send message:", error);

        // Mark message as failed in local DB
        if (currentUserId) {
          try {
            await chatDB.initialize();
            await chatDB.updateMessageSyncStatus(tempId, "failed");
            console.log("💾 Message marked as failed in local DB:", tempId);
          } catch (dbError) {
            console.error(
              "❌ Failed to update message status in local DB:",
              dbError
            );
          }
        }

        // Remove optimistic message on error
        setMessages((prev) =>
          prev.filter((m) => {
            const id = typeof m._id === "string" ? m._id : String(m._id);
            return !id.startsWith("temp-");
          })
        );

        isSendingMessageRef.current = false;
        setText(messageText); // Restore text

        Alert.alert(
          "Error",
          error?.message || "Failed to send message. Please try again."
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
      refetchMessages,
      chatId,
      userData,
    ]
  );

  // Send file message function (images, videos, documents)
  const sendFileMessage = useCallback(
    async (fileUri: string, mimeType: string, fileName?: string) => {
      try {
        // Determine recipient_id or store_id using helper
        const { finalRecipientId, finalStoreId } = getMessageRecipient({
          recipientId: recipientId as string | undefined,
          storeId: storeId as string | undefined,
          chatId: chatId as string | undefined,
        });

        if (!finalRecipientId && !finalStoreId) {
          Alert.alert(
            "Error",
            "Cannot send file: No recipient or store specified."
          );
          return;
        }

        // 1. Create optimistic file message immediately
        const tempId = `temp - file - ${Date.now()} -${Math.random()} `;
        const isImage = mimeType.startsWith("image/");
        const isVideo = mimeType.startsWith("video/");
        const messageType = isImage ? "image" : isVideo ? "video" : "document";

        const optimisticFileMessage: IMessage = {
          _id: tempId,
          text: "", // File messages have no text
          createdAt: new Date(),
          user: {
            _id: currentUserId || "1",
            name: "You",
          },
          type: messageType,
          image: isImage ? fileUri : undefined, // For images, use image prop
          video: isVideo ? fileUri : undefined, // For videos, use video prop
          data: {
            file_url: fileUri, // Local URI for now
            file_name: fileName || `file_${Date.now()} `,
            mime_type: mimeType,
          },
          sent: true,
          received: false, // Default: single checkmark (not read yet)
        } as any;

        // Add messageData for consistency with API messages
        const optimisticMessageData: MessageDto = {
          id: tempId,
          message_type: messageType,
          file_url: fileUri,
          file_name: fileName || `file_${Date.now()} `,
          sender_id: currentUserId || "1",
          conversation_id: conversationId || tempId,
          created_at: new Date().toISOString(),
          read_at: null, // Default: not read yet (single checkmark)
          sync_status: "pending", // Mark as pending for status indicator
        } as MessageDto & { sync_status?: string };
        (optimisticFileMessage as any).messageData = optimisticMessageData;
        // Add uploading state for loading indicator (like WhatsApp)
        (optimisticFileMessage as any).isUploading = true;

        // 2. Add optimistic message to UI immediately (appears in chat right away)
        setMessages((prev) => {
          const updated = GiftedChat.append(prev, [optimisticFileMessage]);

          return updated;
        });

        // Play sent sound
        playSentSound();

        // 3. Save optimistic message to local DB in background (non-blocking)
        if (currentUserId) {
          // Don't await - let it run in background
          chatDB
            .initialize()
            .then(() =>
              chatDB.saveMessage(
                optimisticMessageData,
                currentUserId,
                "pending"
              )
            )
            .then(() =>
              console.log(
                "💾 Optimistic file message saved to local DB:",
                tempId
              )
            )
            .catch((error) => {
              console.error(
                "❌ Failed to save optimistic file message to local DB:",
                error
              );
              // Continue even if DB save fails
            });
        }

        // 4. Get file info for upload
        const fileInfo = await FileSystem.getInfoAsync(fileUri);
        const fileSize = fileInfo.exists ? fileInfo.size || 0 : 0;

        let uploadResponse;
        try {
          uploadResponse = await uploadChatFile(fileUri, mimeType);
        } catch (uploadError: any) {
          console.error("❌ Failed to upload file:", uploadError);
          throw new Error(
            uploadError?.message || "Failed to upload file. Please try again."
          );
        }

        // 5. Build request for sending file message
        const request: SendFileMessageRequest = {
          file_url: uploadResponse.file_url, // Use uploaded URL
          file_name:
            uploadResponse.file_name || fileName || `file_${Date.now()} `,
          mime_type: uploadResponse.mime_type || mimeType,
          file_size: uploadResponse.file_size || fileSize,
          thumbnail_url: uploadResponse.thumbnail_url, // Optional thumbnail
          conversation_id: conversationId || undefined,
        };

        // Always check recipientId first, only use store_id if recipientId is not available
        if (finalRecipientId) {
          request.recipient_id = finalRecipientId;
        } else if (finalStoreId) {
          request.store_id = finalStoreId;
        }

        // 6. Send file message

        const response = await sendFileMessageApi(request);

        // CRITICAL: Mark this message ID as received IMMEDIATELY (before any async operations)
        // This prevents WebSocket/LiveKit from adding it again when they receive it
        if (response) {
          receivedMessageIdsRef.current.add(response.id);
        }

        // 7. Save server response to local DB (update from pending to synced)
        if (response) {
          if (currentUserId) {
            try {
              await chatDB.initialize();
              await chatDB.saveMessage(response, currentUserId, "synced");
              // Update temp message to real message in DB
              await chatDB.updateMessageSyncStatus(tempId, "synced");
              console.log("💾 File message saved to local DB:", response.id);
            } catch (saveError) {
              console.error(
                "❌ Failed to save file message to local DB:",
                saveError
              );
              // Don't throw - message is already in UI, just log the error
            }
          }

          // Remove loading indicator and update sync_status in optimistic message
          // DON'T update the _id - keep it as temp ID to prevent duplicate messages
          setMessages((prev) => {
            return prev.map((msg) => {
              const id =
                typeof msg._id === "string" ? msg._id : String(msg._id);
              if (id === tempId) {
                return {
                  ...msg,
                  // Keep temp ID - don't update _id to prevent duplicate/flashing
                  isUploading: false, // Remove loading state
                  messageData: {
                    ...(msg as any).messageData,
                    ...response, // Update with server response data
                    sync_status: "synced", // Update status to synced (set last to ensure it's not overwritten)
                  },
                };
              }
              return msg;
            });
          });

          // Update conversation ID if this was a new conversation
          const finalConversationId =
            response.conversation_id || conversationId;
          if (
            response.conversation_id &&
            response.conversation_id !== conversationId
          ) {
            setConversationId(response.conversation_id);
          }

          // Also send via LiveKit if connected
          if (isLiveKitConnected && response) {
            sendLiveKitMessage(response);
          }

          // DON'T manually update the temp message here - it causes flashing
          // The temp message will be replaced automatically by:
          // 1. WebSocket/LiveKit when it receives the message (handleNewMessage)
          // 2. OR the useEffect when SQLite is refetched and merged
          // This prevents double updates and flashing
        }
      } catch (error: any) {
        console.error("❌ Failed to send file:", error);

        // Mark message as failed in local DB
        if (currentUserId) {
          try {
            await chatDB.initialize();
            await chatDB.updateMessageSyncStatus(tempId, "failed");
          } catch (dbError) {
            console.error(
              "❌ Failed to update file message status in local DB:",
              dbError
            );
          }
        }

        // Remove optimistic message on error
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
      userData,
    ]
  );

  // Handle sending image from preview - Optimistic UI (like WhatsApp)
  const handleSendFromPreview = useCallback(() => {
    if (!previewImageUri || !previewImageMimeType) return;

    // Close preview immediately (optimistic UI)
    const imageUri = previewImageUri;
    const mimeType = previewImageMimeType;
    const fileName = previewImageFileName;

    setShowImagePreview(false);
    setPreviewImageUri(null);
    setPreviewImageMimeType("");
    setPreviewImageFileName(undefined);

    // Send file message in background (optimistic message already appears in chat)
    sendFileMessage(imageUri, mimeType, fileName).catch((error) => {
      console.error("Error sending image:", error);
      Alert.alert("Error", "Failed to send image. Please try again.");
    });
  }, [
    previewImageUri,
    previewImageMimeType,
    previewImageFileName,
    sendFileMessage,
  ]);

  // Handle canceling image preview
  const handleCancelPreview = useCallback(() => {
    setShowImagePreview(false);
    setPreviewImageUri(null);
    setPreviewImageMimeType("");
    setPreviewImageFileName(undefined);
  }, []);

  // Send audio message function
  const sendAudioMessage = useCallback(
    async (audioUri: string, duration: number) => {
      try {
        // Determine recipient_id or store_id using helper
        const { finalRecipientId, finalStoreId } = getMessageRecipient({
          recipientId: recipientId as string | undefined,
          storeId: storeId as string | undefined,
          chatId: chatId as string | undefined,
        });

        if (!finalRecipientId && !finalStoreId) {
          Alert.alert(
            "Error",
            "Cannot send audio: No recipient or store specified."
          );
          return;
        }

        // 1. Create optimistic audio message immediately
        const tempId = `temp - audio - ${Date.now()} -${Math.random()} `;
        const durationStr = `${Math.floor(duration / 60)}:${(duration % 60).toString().padStart(2, "0")} `;
        const optimisticAudioMessage: IMessage = {
          _id: tempId,
          text: "", // Audio messages have no text
          createdAt: new Date(),
          user: {
            _id: currentUserId || "1",
            name: "You",
          },
          type: "audio",
          data: {
            file_url: audioUri, // Local URI for now
            file_name: `audio_${Date.now()}.m4a`,
            duration: durationStr,
            isMp3: false,
          },
          sent: true,
          received: false, // Default: single checkmark (not read yet)
        } as any;

        // Add messageData for consistency with API messages
        const optimisticAudioMessageData: MessageDto = {
          id: tempId,
          message_type: "audio",
          file_url: audioUri,
          file_name: `audio_${Date.now()}.m4a`,
          sender_id: currentUserId || "1",
          conversation_id: conversationId || tempId,
          created_at: new Date().toISOString(),
          read_at: null, // Default: not read yet (single checkmark)
          sync_status: "pending", // Mark as pending for status indicator
        } as MessageDto & { sync_status?: string };
        (optimisticAudioMessage as any).messageData =
          optimisticAudioMessageData;

        // 2. Add optimistic message to UI immediately (appears in chat right away)
        setMessages((prev) => {
          const updated = GiftedChat.append(prev, [optimisticAudioMessage]);

          return updated;
        });

        // Play sent sound
        playSentSound();

        // 3. Save optimistic message to local DB in background (non-blocking)
        if (currentUserId) {
          // Don't await - let it run in background
          chatDB
            .initialize()
            .then(() =>
              chatDB.saveMessage(
                optimisticAudioMessageData,
                currentUserId,
                "pending"
              )
            )
            .then(() =>
              console.log(
                "💾 Optimistic audio message saved to local DB:",
                tempId
              )
            )
            .catch((error) => {
              console.error(
                "❌ Failed to save optimistic audio message to local DB:",
                error
              );
              // Continue even if DB save fails
            });
        }

        // 3. Get file info for upload
        const fileInfo = await FileSystem.getInfoAsync(audioUri);
        const fileSize = fileInfo.exists ? fileInfo.size || 0 : 0;
        const mimeType = "audio/m4a"; // Default for expo-av recordings

        // 4. Upload audio file first
        let uploadResponse;
        try {
          uploadResponse = await uploadChatAudio(audioUri);
        } catch (uploadError: any) {
          console.error("❌ Failed to upload audio:", uploadError);
          throw new Error(
            uploadError?.message ||
              "Failed to upload audio file. Please try again."
          );
        }

        // 5. Build request for sending audio message
        const request: SendAudioMessageRequest = {
          audio_url: uploadResponse.file_url, // Use uploaded URL
          mime_type: uploadResponse.mime_type || mimeType,
          file_size: uploadResponse.file_size || fileSize,
          duration_seconds: duration,
          conversation_id: conversationId || undefined,
        };

        // Always check recipientId first, only use store_id if recipientId is not available
        if (finalRecipientId) {
          request.recipient_id = finalRecipientId;
        } else if (finalStoreId) {
          request.store_id = finalStoreId;
        }

        // 6. Send audio message

        const response = await sendAudioMessageApi(request);

        // CRITICAL: Mark this message ID as received IMMEDIATELY (before any async operations)
        // This prevents WebSocket/LiveKit from adding it again when they receive it
        if (response) {
          receivedMessageIdsRef.current.add(response.id);
        }

        // 7. Save server response to local DB (update from pending to synced)
        if (response) {
          if (currentUserId) {
            try {
              await chatDB.initialize();
              await chatDB.saveMessage(response, currentUserId, "synced");
              // Update temp message to real message in DB
              await chatDB.updateMessageSyncStatus(tempId, "synced");
              console.log("💾 Audio message saved to local DB:", response.id);
            } catch (saveError) {
              console.error(
                "❌ Failed to save audio message to local DB:",
                saveError
              );
              // Don't throw - message is already in UI, just log the error
            }
          }

          // Update messageData in UI state to reflect synced status
          // DON'T update the _id - keep it as temp ID to prevent duplicate messages
          setMessages((prev) => {
            return prev.map((msg) => {
              const id =
                typeof msg._id === "string" ? msg._id : String(msg._id);
              if (id === tempId) {
                // Preserve original local file_url for waveform (if it's a local file)
                const originalFileUrl = (msg as any).data?.file_url;
                const isLocalFile =
                  originalFileUrl && originalFileUrl.startsWith("file://");

                return {
                  ...msg,
                  // Keep temp ID - don't update _id to prevent duplicate/flashing
                  // Preserve original data.file_url if it's a local file (for waveform)
                  data: isLocalFile
                    ? {
                        ...(msg as any).data,
                        file_url: originalFileUrl, // Keep original local file for waveform
                      }
                    : (msg as any).data,
                  messageData: {
                    ...(msg as any).messageData,
                    ...response, // Update with server response data
                    sync_status: "synced", // Update status to synced (set last to ensure it's not overwritten)
                  },
                };
              }
              return msg;
            });
          });

          // Update conversation ID if this was a new conversation
          const finalConversationId =
            response.conversation_id || conversationId;
          if (
            response.conversation_id &&
            response.conversation_id !== conversationId
          ) {
            setConversationId(response.conversation_id);
          }

          // Also send via LiveKit if connected
          if (isLiveKitConnected && response) {
            sendLiveKitMessage(response);
          }

          // DON'T manually update the temp message here - it causes flashing
          // The temp message will be replaced automatically by:
          // 1. WebSocket/LiveKit when it receives the message (handleNewMessage)
          // 2. OR the useEffect when SQLite is refetched and merged
          // This prevents double updates and flashing
        }
      } catch (error: any) {
        console.error("❌ Failed to send audio:", error);

        // Mark message as failed in local DB
        if (currentUserId) {
          try {
            await chatDB.initialize();
            await chatDB.updateMessageSyncStatus(tempId, "failed");
            console.log(
              "💾 Audio message marked as failed in local DB:",
              tempId
            );
          } catch (dbError) {
            console.error(
              "❌ Failed to update audio message status in local DB:",
              dbError
            );
          }
        }

        // Remove optimistic message on error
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
      userData,
    ]
  );

  const toggleAttachmentView = () => {
    if (showAttachmentView) {
      // Animate out smoothly
      attachmentHeight.value = withTiming(0, { duration: 250 });
      setTimeout(() => {
        setShowAttachmentView(false);
        setAttachmentViewHeight(0);
      }, 250);
    } else {
      // Always dismiss keyboard first
      Keyboard.dismiss();
      setShowCustomView(false);
      // On Android, set a default height immediately, then animate
      // Reduced height: 240 instead of 300, 220 instead of 280
      const defaultHeight =
        Platform.OS === "android"
          ? 240
          : keyboardHeight > 0
            ? Math.min(keyboardHeight, 240)
            : 220;

      // Set state immediately on Android for better visibility
      if (Platform.OS === "android") {
        // Set height value immediately before showing view to ensure it's visible
        attachmentHeight.value = defaultHeight;
        setAttachmentViewHeight(defaultHeight);
        setShowAttachmentView(true);
        // Small delay to ensure view is mounted, then animate for smoothness
        setTimeout(() => {
          attachmentHeight.value = withTiming(defaultHeight, { duration: 200 });
        }, 10);
      } else {
        // Wait for keyboard to dismiss on iOS, then show attachment with smooth animation
        setTimeout(() => {
          setShowAttachmentView(true);
          const exactHeight = keyboardHeight > 0 ? keyboardHeight : 280;
          attachmentHeight.value = withTiming(exactHeight, { duration: 250 });
          setAttachmentViewHeight(exactHeight);
        }, 300);
      }
    }
  };

  const animatedAccessoryStyle = useAnimatedStyle(() => {
    // If height is 0, ensure everything is 0
    if (attachmentHeight.value === 0) {
      return {
        height: 0,
        opacity: 0,
      };
    }
    // On Android, ensure full visibility when height > 0
    if (Platform.OS === "android") {
      return {
        height: attachmentHeight.value,
        opacity: 1, // Always fully visible on Android
      };
    }
    // Calculate opacity based on height for iOS - ensure it's always visible when height > 0
    const minHeight = keyboardHeight > 0 ? keyboardHeight : 280;
    const progress = attachmentHeight.value / minHeight;
    return {
      height: attachmentHeight.value,
      opacity: Math.min(Math.max(progress, 0.3), 1), // Ensure minimum opacity of 0.3 when visible
    };
  });

  const renderAccessory = () => {
    // Only render if attachment view is actually shown
    if (!showAttachmentView) {
      return null;
    }

    return (
      <Animated.View
        style={[styles.accessoryContainer, animatedAccessoryStyle]}
        pointerEvents="box-none"
      >
        <View
          style={{ flex: 1 }}
          onStartShouldSetResponder={() => true}
          onMoveShouldSetResponder={() => true}
        >
          <AttachModal
            visible={showAttachmentView}
            isUserToUser={chatType === "user_to_user"}
            onClose={() => {
              attachmentHeight.value = withTiming(0, { duration: 250 });
              setTimeout(() => {
                setShowAttachmentView(false);
                setAttachmentViewHeight(0);
              }, 250);
            }}
            onSelect={(option) => {
              handleAttachSelect(option);
              attachmentHeight.value = withTiming(0, { duration: 250 });
              setTimeout(() => {
                setShowAttachmentView(false);
                setAttachmentViewHeight(0);
              }, 250);
            }}
            inline={true}
          />
        </View>
      </Animated.View>
    );
  };
  const handleSelect = (option: DropdownOption) => {
    handleDropdownSelect(option);
    if (visible === undefined) {
      setVisible(false);
    }
    setVisible(false);
  };

  // Message action handlers
  const handleCopyMessage = useCallback(async (message: IMessage) => {
    try {
      const messageText = message.text || "";
      if (messageText) {
        Clipboard.setString(messageText);
        // You can show a toast here if you have toast configured
        console.log("✅ Message copied to clipboard");
      }
    } catch (error) {
      console.error("❌ Error copying message:", error);
      Alert.alert("Error", "Failed to copy message");
    }
  }, []);

  const handleReplyToMessage = useCallback((message: IMessage) => {
    setReplyMessage(message);
    inputRef.current?.focus();
  }, []);

  // Reusable handler for triggering dropdown menu on long press
  const handleMessageLongPress = useCallback((messageId: string) => {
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
  }, []);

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
                  })
                );

                // Update in SQLite (soft delete - just update the message text to empty and mark as deleted)
                if (currentUserId) {
                  try {
                    await chatDB.initialize();
                    // Update message text to empty string (soft delete indicator)
                    await chatDB.updateMessageText(
                      idToDelete,
                      currentUserId,
                      ""
                    );
                    console.log("💾 Message deleted in SQLite:", idToDelete);
                  } catch (error) {
                    console.error("❌ Failed to update message in DB:", error);
                  }
                }

                console.log("✅ Message deleted:", idToDelete);
              } catch (error: any) {
                console.error("❌ Error deleting message:", error);
                Alert.alert(
                  "Error",
                  error.message || "Failed to delete message"
                );
              }
            },
          },
        ]
      );
    },
    [currentUserId]
  );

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

  const handleEditMessage = useCallback((message: IMessage) => {
    // Set the message text in the input field for editing
    const messageText = message.text || "";
    setText(messageText);
    // DON'T set replyMessage - that's for replying, not editing
    // Clear any existing reply when editing
    setReplyMessage(null);
    inputRef.current?.focus();
    // Store the message being edited
    setEditingMessage(message);
  }, []);

  // Generate menu items for dropdown based on message type (matching the design image)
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
    ]
  );

  // Send contact message via LiveKit (no API needed per backend)
  const handleSendContact = useCallback(
    async (contactData: {
      user_id: string;
      name: string;
      phone?: string;
      profile_image_url?: string;
    }) => {
      if (!currentUserId || !contactData?.user_id) {
        console.error(
          "❌ Cannot send contact: missing user ID or contact data"
        );
        Alert.alert("Error", "Cannot send contact: invalid data.");
        return;
      }

      // Determine recipient_id or store_id using helper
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
          name: userInfo?.name || userInfo?.full_name || "You",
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
        sync_status: "synced", // Will be synced when sent via LiveKit
        contact_data: contactData,
      };

      (optimisticMessage as any).messageData = optimisticMessageData;

      // Optimistic UI
      setMessages((prev) => [optimisticMessage, ...prev]);

      // Persist in SQLite
      try {
        await chatDB.initialize();
        await chatDB.saveMessage(
          optimisticMessageData,
          currentUserId,
          "synced"
        );
        console.log("💾 Contact message saved to SQLite:", tempId);
      } catch (error) {
        console.error("❌ Failed to save contact message to SQLite:", error);
      }

      // Send via LiveKit if connected (no API call needed per backend)
      if (isLiveKitConnected && sendLiveKitMessage) {
        try {
          // Create proper MessageDto for LiveKit
          const liveKitMessage: MessageDto = {
            id: tempId,
            conversation_id: conversationId || tempId,
            sender_id: currentUserId || "1",
            sender_name: userInfo?.name || undefined,
            sender_full_name: userInfo?.full_name || undefined,
            sender_profile_image_url: userInfo?.profile_image_url || null,
            message_text: contactJson,
            message_type: "contact",
            created_at: new Date().toISOString(),
            read_at: null,
            contact_data: contactData,
          };

          await sendLiveKitMessage(liveKitMessage);
          console.log("✅ Contact message sent via LiveKit:", tempId);

          // Mark as received to prevent duplicate when LiveKit echoes back
          receivedMessageIdsRef.current.add(tempId);
        } catch (error) {
          console.error(
            "❌ Failed to send contact message via LiveKit:",
            error
          );
          // Update sync_status to 'pending' if LiveKit send fails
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
            })
          );
        }
      } else {
        console.warn(
          "⚠️ LiveKit not connected, contact message saved locally only"
        );
        // Update sync_status to 'pending' if LiveKit not available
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
          })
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
      userData?.id,
      userInfo?.full_name,
      userInfo?.name,
      userInfo?.profile_image_url,
      isLiveKitConnected,
      sendLiveKitMessage,
    ]
  );

  // Listen for contact selected events from DefaultCall (contact sharing)
  useEffect(() => {
    const handleContactSelected = (data: { contact: any }) => {
      if (!data?.contact) return;
      console.log("📇 [ChatBoard] Contact selected:", data.contact);
      setSelectedContact(data.contact);
      handleSendContact(data.contact);
    };

    EventBus.on("contact_selected", handleContactSelected);
    return () => {
      EventBus.off("contact_selected", handleContactSelected);
    };
  }, [handleSendContact]);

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

        console.log("✅ Location sharing session created:", session.session_id);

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
            name: userInfo?.name || userInfo?.full_name || "You",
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
          console.log(
            "📍 [handleSendLiveLocation] Optimistic message added to UI. Message ID:",
            tempMessageId,
            "Type:",
            optimisticMessage.type
          );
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
          console.log(
            "💾 Location sharing message saved to SQLite:",
            tempMessageId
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
          console.log("✅ Initial location update sent");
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
              sender_name: userInfo?.name || undefined,
              sender_full_name: userInfo?.full_name || undefined,
              sender_profile_image_url: userInfo?.profile_image_url || null,
              message_text: JSON.stringify(locationData),
              message_type: "live_location",
              created_at: session.started_at,
              read_at: null,
            };

            await sendLiveKitMessage(liveKitMessage);
            console.log("✅ Location sharing message sent via LiveKit");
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
      userData?.id,
      userInfo?.full_name,
      userInfo?.name,
      userInfo?.profile_image_url,
      isLiveKitConnected,
      sendLiveKitMessage,
    ]
  );

  // Listen for live location shared events from LiveLocation
  useEffect(() => {
    const handleLiveLocationShared = (data: {
      location: { latitude: number; longitude: number };
      durationMinutes: number;
      comment?: string;
    }) => {
      if (!data?.location) return;
      console.log("📍 [ChatBoard] Live location shared:", data);
      handleSendLiveLocation(data.location, data.durationMinutes, data.comment);
    };

    EventBus.on("live_location_shared", handleLiveLocationShared);

    return () => {
      EventBus.off("live_location_shared", handleLiveLocationShared);
    };
  }, [handleSendLiveLocation]);

  // Listen for static location shared events from LiveLocation
  useEffect(() => {
    const handleStaticLocationShared = async (data: {
      location: { latitude: number; longitude: number; accuracy?: number };
    }) => {
      if (!data?.location) return;

      console.log("📍 [ChatBoard] Static location shared:", data);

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
          name: userInfo?.name || userInfo?.full_name || "You",
          avatar: userInfo?.profile_image_url || undefined,
        },
        sent: true,
        received: false,
        type: "location", // Use location type for rendering
      } as any;

      const optimisticMessageData: MessageDto = {
        id: tempId,
        message_text: locationText,
        sender_id: currentUserId || "1",
        conversation_id: conversationId || tempId,
        created_at: new Date().toISOString(),
        message_type: "text", // Backend expects text, location data is in message_text
        read_at: null,
        sync_status: "pending",
      };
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
    userData,
    conversationId,
    userInfo,
    sendMessage,
  ]);

  // Listen for location sharing WebSocket events
  useEffect(() => {
    // Handle LocationSharingStarted event
    const handleLocationSharingStarted = (data: any) => {
      console.log("📍 [ChatBoard] Location sharing started event:", data);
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
      console.log("📍 [ChatBoard] Location update received:", data);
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
            } catch (error) {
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
            console.log(
              "📍 Mapped location message to session from update:",
              messageId,
              "->",
              data.session_id
            );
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
                console.log(
                  "📍 Updated location in message:",
                  messageId,
                  "to",
                  data.latitude,
                  data.longitude
                );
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
      console.log("🛑 [ChatBoard] Location sharing ended event:", data);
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
              return false;
            }
            return false;
          });
          if (foundMessage) {
            messageId = foundMessage._id as string;
            console.log(
              "✅ Found message by searching through messages:",
              messageId
            );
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
  }, []);
  const [activeLocationSessions, setActiveLocationSessions] = useState<
    Map<string, LocationSharingSessionDto>
  >(new Map());
  // Session restoration on mount - restore active location sharing sessions
  useEffect(() => {
    const restoreActiveSessions = async () => {
      if (!currentUserId) return;

      try {
        console.log("🔄 Restoring active location sharing sessions...");
        const sessions = await getActiveLocationSessions();

        if (sessions.length === 0) {
          console.log("✅ No active location sharing sessions to restore");
          return;
        }

        console.log(
          `✅ Found ${sessions.length} active location sharing session(s)`
        );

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
                console.log(
                  `🔄 Restarting location tracking for session ${session.session_id}`
                );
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
            } else {
              console.log(
                "⏰ Session expired, skipping restoration:",
                session.session_id
              );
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
  }, [currentUserId, messages, startLocationTracking]); // Run when messages are loaded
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
                console.log(
                  "✅ Found session_id in message data, using it:",
                  locationData.session_id
                );
                finalSessionId = locationData.session_id;
                locationSessionMap.current.set(messageId, finalSessionId);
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
          const currentSession = activeLocationSessions.get(finalSessionId);
          if (currentSession && currentSession.status !== "active") {
            console.log("📍 Session no longer active, stopping tracking");
            stopLocationSharing(messageId);
            return;
          }

          // Check expiration
          if (currentSession?.expires_at) {
            const expiresAt = new Date(currentSession.expires_at);
            if (new Date() > expiresAt) {
              console.log("📍 Session expired, stopping tracking");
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
            await sendLocationUpdate(finalSessionId, {
              latitude: currentLocation.coords.latitude,
              longitude: currentLocation.coords.longitude,
              accuracy: currentLocation.coords.accuracy || undefined,
              heading: currentLocation.coords.heading || undefined,
              speed: currentLocation.coords.speed || undefined,
            });
            console.log("✅ Location update sent to backend");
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
                      console.log(
                        "⏰ Location sharing time elapsed, marking as ended"
                      );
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
    [activeLocationSessions, messages]
  );
  // Location tracking refs
  const locationTrackingIntervalsRef = useRef<
    Map<string, ReturnType<typeof setInterval>>
  >(new Map());
  const timerIntervalsRef = useRef<Map<string, ReturnType<typeof setInterval>>>(
    new Map()
  );
  // Location session management: Maps messageId → sessionId
  const locationSessionMap = useRef<Map<string, string>>(new Map());
  // Active location sharing sessions

  // Start location tracking for a live location message

  // Cleanup intervals on unmount
  useEffect(() => {
    return () => {
      // Clear all location tracking intervals
      locationTrackingIntervalsRef.current.forEach((interval) => {
        clearInterval(interval);
      });
      locationTrackingIntervalsRef.current.clear();

      // Clear all timer intervals
      timerIntervalsRef.current.forEach((interval) => {
        clearInterval(interval);
      });
      timerIntervalsRef.current.clear();
    };
  }, []);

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
                console.log(
                  "✅ Found session_id in message data, using it:",
                  locationData.session_id
                );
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
            console.log(
              "✅ Location sharing stopped via API - backend will notify other user"
            );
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
    [currentUserId, messages]
  );

  // Listen for location sharing stopped from LiveLocation page
  useEffect(() => {
    const handleLiveLocationStopped = (data: {
      messageId: string;
      sessionId: string;
    }) => {
      console.log(
        "🛑 [ChatBoard] Location sharing stopped from LiveLocation page:",
        data
      );
      if (data.messageId) {
        stopLocationSharing(data.messageId);
      }
    };

    EventBus.on("live_location_stopped", handleLiveLocationStopped);

    return () => {
      EventBus.off("live_location_stopped", handleLiveLocationStopped);
    };
  }, [stopLocationSharing]);

  // Handle message layout measurement - use measureInWindow for accurate absolute positioning
  const handleMessageLayout = useCallback((messageId: string, event: any) => {
    const target = event.nativeEvent.target;
    if (target) {
      // Use findNodeHandle and measureInWindow for accurate positioning
      const { findNodeHandle } = require("react-native");
      const nodeHandle = findNodeHandle(target);
      if (nodeHandle) {
        const UIManager = require("react-native").UIManager;
        UIManager.measureInWindow(
          nodeHandle,
          (x: number, y: number, width: number, height: number) => {
            messageLayoutsRef.current.set(messageId, { x, y, width, height });
          }
        );
      } else {
        // Fallback to relative layout
        const { x, y, width, height } = event.nativeEvent.layout;
        messageLayoutsRef.current.set(messageId, { x, y, width, height });
      }
    } else {
      // Fallback to relative layout
      const { x, y, width, height } = event.nativeEvent.layout;
      messageLayoutsRef.current.set(messageId, { x, y, width, height });
    }
  }, []);

  // Custom Text Message Component - replaces Bubble completely
  const renderTextMessage = (
    props: any,
    isInBlurView: boolean = false,
    messageId?: string
  ) => {
    const { currentMessage } = props;
    const isCurrentUser =
      String(currentMessage.user._id) === String(currentUserId);
    const hasReply =
      currentMessage.replyTo || (currentMessage as any).messageData?.reply_to;
    const replyData =
      currentMessage.replyTo || (currentMessage as any).messageData?.reply_to;
    const msgStatus = isCurrentUser ? getMessageStatus(currentMessage) : null;
    const isForwarded =
      (currentMessage as any).is_forwarded ||
      (currentMessage as any).messageData?.is_forwarded;

    return (
      <View
        onLayout={(e) => {
          // Only measure layout if not in blur view and messageId is provided
          if (!isInBlurView && messageId) {
            const { x, y, width, height } = e.nativeEvent.layout;
            // Store layout - will be used by MessageDropdown for positioning
            messageLayoutsRef.current.set(messageId, { x, y, width, height });
          }
        }}
        style={{
          backgroundColor: isCurrentUser ? "#0D5FB0" : "#141414",
          borderRadius: 16,
          marginRight: isInBlurView ? 0 : 16,
          paddingHorizontal: 12,
          paddingTop: 10,

          paddingBottom: 10,
          marginBottom: isInBlurView ? 0 : 8,
          // In blur view, use exact width from layout to match normal view and prevent overlap
          // In normal view, use maxWidth to allow natural sizing
          ...(isInBlurView && messageId
            ? {
                width:
                  messageLayoutsRef.current.get(messageId)?.width || undefined,
                maxWidth:
                  messageLayoutsRef.current.get(messageId)?.width || "80%",
              }
            : {
                maxWidth: "80%",
              }),
          alignSelf: isInBlurView
            ? isCurrentUser
              ? "flex-end"
              : "flex-start"
            : isCurrentUser
              ? "flex-end"
              : "flex-start",
          flexShrink: 0,
          borderBottomRightRadius: 0,
          overflow: "visible", // Allow content to be visible
        }}
      >
        {/* Forwarded indicator - WhatsApp style */}
        {isForwarded && (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 4,
            }}
          >
            <Ionicons
              name="arrow-redo"
              size={14}
              color={isCurrentUser ? "rgba(255, 255, 255, 0.7)" : "#8F8F8F"}
            />
            <Typography
              size={12}
              weight="500"
              color={isCurrentUser ? "rgba(255, 255, 255, 0.7)" : "#8F8F8F"}
              style={{ marginLeft: 4 }}
            >
              Forwarded
            </Typography>
          </View>
        )}

        {/* Reply Header - Shows quoted message */}
        {hasReply && replyData && (
          <View
            style={{
              backgroundColor: isCurrentUser
                ? "rgba(255, 255, 255, 0.1)"
                : "rgba(0, 0, 0, 0.2)",
              borderRadius: 8,
              padding: 8,
              marginBottom: 8,
              borderLeftWidth: 3,
              borderLeftColor: isCurrentUser ? "#1288FC" : "#8F8F8F",
            }}
          >
            <Typography
              size={12}
              weight="600"
              color={isCurrentUser ? "#1288FC" : "#8F8F8F"}
              style={{ marginBottom: 2 }}
            >
              {replyData.user?.name || replyData.sender_name || "User"}
            </Typography>
            <Typography
              size={12}
              color={isCurrentUser ? "rgba(255, 255, 255, 0.7)" : "#8F8F8F"}
              numberOfLines={2}
              style={{ fontStyle: "italic" }}
            >
              {(() => {
                // Handle different reply data formats
                const replyType = replyData.type || replyData.message_type;
                const replyText =
                  replyData.text ||
                  replyData.message_text ||
                  replyData.preview_text ||
                  "Message";

                if (replyType === "audio") return "🎤 Audio";
                if (replyType === "image") return "📷 Photo";
                if (replyType === "video") return "🎥 Video";
                return replyText;
              })()}
            </Typography>
          </View>
        )}

        {/* Actual message text - WhatsApp-style deleted/edited handling */}
        {(() => {
          const isDeleted = (currentMessage as any).messageData?.is_deleted;
          const isEdited =
            (currentMessage as any).messageData?.edited_at ||
            (currentMessage as any).messageData?.is_edited;

          if (isDeleted) {
            // Show deleted placeholder (WhatsApp style - no original content)
            return (
              <Typography
                size={14}
                color={Colors.gray.medium}
                style={{ fontStyle: "italic" }}
              >
                🗑️ This message was deleted
              </Typography>
            );
          }

          // Show normal message with optional edited indicator
          // Ensure text is always a string and wrapped properly
          const messageText =
            currentMessage.text || currentMessage.message_text || "";
          const textString = messageText ? String(messageText) : "";

          return (
            <View style={{ marginBottom: 8, minHeight: 24 }}>
              {textString ? (
                <Typography
                  style={{
                    color: "#F7F7F7",
                    fontWeight: "400",
                    fontSize: 18,
                  }}
                >
                  {textString}
                </Typography>
              ) : (
                <Text style={{ color: "#fff", fontSize: 16, lineHeight: 24 }}>
                  {" "}
                </Text>
              )}
              {isEdited && (
                <Typography
                  size={11}
                  color={Colors.gray.medium}
                  style={{ marginTop: 4, fontStyle: "italic" }}
                >
                  (edited)
                </Typography>
              )}
            </View>
          );
        })()}

        {/* Time and status indicator */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "flex-end",
          }}
        >
          <Typography
            size={14}
            weight="500"
            color={isCurrentUser ? "#A0CFFE" : "#8F8F8F"}
          >
            {currentMessage?.createdAt
              ? new Date(currentMessage.createdAt).toLocaleTimeString("en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: true,
                })
              : "Invalid Date"}
          </Typography>
          {/* WhatsApp-style message status indicator */}
          {isCurrentUser && msgStatus && (
            <View style={{ marginLeft: 8 }}>
              <MessageStatusIndicator status={msgStatus} size={14} />
            </View>
          )}
        </View>
      </View>
    );
  };

  const renderBubble = (props: any) => {
    const { currentMessage } = props;
    // Compare with actual current user ID
    const isCurrentUser =
      String(currentMessage.user._id) === String(currentUserId);
    // Determine if message is read (same pattern as AudioPlayer)
    const isRead =
      isCurrentUser && !!(currentMessage as any).messageData?.read_at;

    // For audio and image messages, return null here - they're handled in renderMessage
    if (
      currentMessage.type === "audio" ||
      currentMessage.type === "image" ||
      (currentMessage as any).messageData?.message_type === "audio" ||
      (currentMessage as any).messageData?.message_type === "image"
    ) {
      return null;
    }

    // For text messages, return null - they're now handled in renderMessage with custom component
    if (currentMessage.type === "text") {
      return null;
    }

    if (currentMessage.type === "video") {
      // Handle video messages
      const videoUrl =
        currentMessage.video ||
        currentMessage.data?.file_url ||
        (currentMessage as any).messageData?.file_url;
      if (videoUrl) {
        // For now, show as image with play icon overlay
        // TODO: Add proper video player component
        return (
          <Bubble
            {...props}
            wrapperStyle={{
              left: {
                backgroundColor: "#fff",
                borderRadius: 16,
                marginHorizontal: 16,
                borderTopLeftRadius: 16,
                borderTopRightRadius: 16,
                borderBottomLeftRadius: 16,
                borderBottomRightRadius: 16,
              },
              right: {
                backgroundColor: "#1288FC",
                borderRadius: 16,
                borderTopLeftRadius: 16,
                marginHorizontal: 16,
                borderBottomLeftRadius: 16,
                borderBottomRightRadius: 16,
              },
            }}
            imageStyle={{
              left: { width: 200, height: 200, borderRadius: 10 },
              right: { width: 200, height: 200, borderRadius: 10 },
            }}
            image={{
              uri: videoUrl,
            }}
            textStyle={{
              left: {
                color: "#fff",
              },
              right: {
                color: "#fff",
              },
            }}
          />
        );
      }
    }
    if (currentMessage.type === "file" || currentMessage.type === "document") {
      // Handle document/file messages
      const fileUrl =
        currentMessage.data?.file_url ||
        (currentMessage as any).messageData?.file_url;
      const fileName =
        currentMessage.data?.file_name ||
        (currentMessage as any).messageData?.file_name ||
        "File";
      if (fileUrl) {
        return (
          <Bubble
            {...props}
            wrapperStyle={{
              left: {
                backgroundColor: "#fff",
                borderRadius: 16,
                borderTopLeftRadius: 16,
                borderTopRightRadius: 16,
                borderBottomLeftRadius: 16,
                borderBottomRightRadius: 16,
              },
              right: {
                backgroundColor: "#1288FC",
                borderRadius: 16,
                borderTopLeftRadius: 16,
                borderTopRightRadius: 16,
                borderBottomLeftRadius: 16,
                borderBottomRightRadius: 16,
              },
            }}
            textStyle={{
              left: {
                color: "#fff",
              },
              right: {
                color: "#fff",
              },
            }}
          >
            <View style={{ padding: 8 }}>
              <Ionicons
                name="document-text-outline"
                size={32}
                color={Colors.gray.medium}
              />
              <Typography
                size={14}
                weight="500"
                color={isCurrentUser ? Colors.white.dark : Colors.gray.medium}
              >
                {fileName}
              </Typography>
            </View>
          </Bubble>
        );
      }
    }
    if (currentMessage.type === "map") {
      return (
        <MapPreview
          msg={currentMessage}
          //  isCurrentUser={isCurrentUser}
        />
      );
    }
    return null;
  };

  // Update row ref for swipeable
  const updateRowRef = useCallback((ref: any, messageId: string) => {
    if (ref) {
      swipeableRowRef.current.set(messageId, ref);
    } else {
      swipeableRowRef.current.delete(messageId);
    }
  }, []);

  // Close swipeable when reply is set (immediately)
  useEffect(() => {
    if (replyMessage) {
      const messageId = String(replyMessage._id);
      // Close the swipeable immediately
      const swipeable = swipeableRowRef.current.get(messageId);
      if (swipeable) {
        swipeable.close();
      }
    }
  }, [replyMessage]);

  /**
   * Helper function to determine message status for WhatsApp-style checkmarks
   * - pending: Message is still being sent (temp ID or sync_status is 'pending')
   * - sent: Message sent to server (sync_status is 'synced' and no read_at)
   * - read: Message delivered/read by recipient (has read_at timestamp)
   */
  const getMessageStatus = (message: any): MessageStatus => {
    const messageId = String(message._id);
    const messageData = (message as any).messageData;

    // Priority 1: Check sync_status first (most reliable indicator)
    // If sync_status is explicitly set, use it (unless it's 'failed', then treat as pending)
    if (messageData?.sync_status) {
      if (messageData.sync_status === "synced") {
        // Message is synced - check if read
        if (messageData?.read_at) {
          return "read";
        }
        return "sent";
      } else if (messageData.sync_status === "pending") {
        return "pending";
      }
      // If sync_status is 'failed', treat as pending (still trying to send)
      return "pending";
    }

    // Priority 2: Check if message is read (has read_at timestamp)
    if (messageData?.read_at) {
      return "read";
    }

    // Priority 3: Check temp ID (fallback for optimistic messages without sync_status)
    if (messageId.startsWith("temp-")) {
      return "pending";
    }

    // Default to sent (message exists and has no pending indicators)
    return "sent";
  };

  const renderMessage = (props: any) => {
    const { currentMessage } = props;
    // Compare with actual current user ID
    const isCurrentUser =
      String(currentMessage.user._id) === String(currentUserId);
    const isSystemMessage = currentMessage.type === "system";
    const isRedText =
      currentMessage?.user._id === "vendor" &&
      currentMessage?.text?.includes("black, red and gray");
    // Get message status for checkmark display
    const messageStatus = isCurrentUser
      ? getMessageStatus(currentMessage)
      : null;

    // Create animation values for this message
    const messageId = String(currentMessage._id);
    const isNewMessage = !animatedMessageIds.current.has(messageId);

    // Create shared values for animation (only for new messages)
    const opacity = useSharedValue(isNewMessage ? 0 : 1);
    const translateY = useSharedValue(isNewMessage ? 10 : 0);
    const scale = useSharedValue(isNewMessage ? 0.95 : 1);

    // Animate new messages
    React.useEffect(() => {
      if (isNewMessage) {
        // Mark as animated
        animatedMessageIds.current.add(messageId);

        // Start animation with subtle WhatsApp-like effect (fast animation)
        opacity.value = withTiming(1, {
          duration: 80,
          easing: Easing.out(Easing.ease),
        });
        translateY.value = withTiming(0, {
          duration: 80,
          easing: Easing.out(Easing.ease),
        });
        scale.value = withTiming(1, {
          duration: 80,
          easing: Easing.out(Easing.ease),
        });
      }
    }, [isNewMessage, messageId, opacity, translateY, scale]);

    // Animated style for message
    const animatedMessageStyle = useAnimatedStyle(() => {
      return {
        opacity: opacity.value,
        transform: [{ translateY: translateY.value }, { scale: scale.value }],
      };
    }, []);

    // Render system messages without swipe
    if (isSystemMessage) {
      return (
        <Animated.View key={currentMessage._id} style={animatedMessageStyle}>
          {currentMessage.showDate && (
            <View style={styles.dateSeparatorContainer}>
              <DateSeparator date={new Date(currentMessage.createdAt)} />
            </View>
          )}
          <View style={styles.systemNotificationContainer}>
            <SystemNotification text={currentMessage} />
          </View>
        </Animated.View>
      );
    }

    // Handle contact messages - render contact card
    if (
      currentMessage.type === "contact" ||
      (currentMessage as any).messageData?.message_type === "contact"
    ) {
      const contactData =
        (currentMessage as any).messageData?.contact_data ||
        (() => {
          try {
            const msgText = (currentMessage as any).messageData?.message_text;
            return msgText ? JSON.parse(msgText) : null;
          } catch {
            return null;
          }
        })();

      if (!contactData || !contactData.user_id) {
        return null;
      }

      const menuItems = getMenuItems(currentMessage, isCurrentUser);
      const isDropdownOpen = activeDropdownMessageId === messageId;

      return (
        <Animated.View
          key={currentMessage._id}
          style={[
            animatedMessageStyle,
            { marginBottom: 18, overflow: "visible" },
          ]}
        >
          {currentMessage.showDate && (
            <View style={styles.dateSeparatorContainer}>
              <DateSeparator date={new Date(currentMessage.createdAt)} />
            </View>
          )}
          <TouchableOpacity
            activeOpacity={1}
            onLongPress={() => handleMessageLongPress(messageId)}
            onLayout={(e) => handleMessageLayout(messageId, e)}
            style={{
              width: "80%", // fixed width at 80% of screen
              alignSelf: isCurrentUser ? "flex-end" : "flex-start",
              paddingLeft: 16, // Safe zone for iOS back gesture
              // Balance for current user messages
              opacity: isDropdownOpen ? 0 : 1,
            }}
          >
            <Swipeable
              ref={(ref: any) => updateRowRef(ref, messageId)}
              friction={0.01}
              overshootFriction={6}
              rightThreshold={40}
              leftThreshold={-1000}
              activeOffsetX={[80, -1000]}
              activeOffsetY={[-1000, 1000]}
              hitSlop={{ left: -60, right: 0, top: 0, bottom: 0 }}
              overshootLeft={false}
              overshootRight={false}
              useNativeAnimations={true}
              enabled={true}
              shouldCancelWhenOutside={true}
              containerStyle={{
                width: "auto",
                paddingLeft: 16,
                alignSelf: "stretch",
              }}
              childrenContainerStyle={{
                alignSelf: isCurrentUser ? "flex-end" : "flex-start",
                width: "auto",
              }}
              renderLeftActions={(progress) => {
                const animatedStyle = useAnimatedStyle(() => ({
                  opacity: interpolate(
                    progress.value,
                    [0, 0.5, 1],
                    [0, 0.8, 1]
                  ),
                  transform: [
                    {
                      scale: interpolate(
                        progress.value,
                        [0, 0.5, 1],
                        [0.3, 0.8, 1]
                      ),
                    },
                    {
                      translateX: interpolate(progress.value, [0, 1], [-10, 0]),
                    },
                    {
                      rotate: `${interpolate(
                        progress.value,
                        [0, 1],
                        [-15, 0]
                      )}deg`,
                    },
                  ],
                }));

                return (
                  <Animated.View
                    style={[styles.swipeActionContainer as any, animatedStyle]}
                  >
                    <View style={styles.swipeAction as any}>
                      <Ionicons
                        name="arrow-back"
                        size={26}
                        color={Colors.gray.medium || "#8F8F8F"}
                      />
                    </View>
                  </Animated.View>
                );
              }}
              onSwipeableWillOpen={() => {
                // Strong haptic feedback when swiping (like WhatsApp)
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                swipeableRowRef.current.forEach((swipeable, id) => {
                  if (id !== messageId && swipeable) {
                    swipeable.close();
                  }
                });
                setReplyMessage(currentMessage);
                const swipeable = swipeableRowRef.current.get(messageId);
                if (swipeable) {
                  requestAnimationFrame(() => {
                    swipeable.close();
                  });
                  setTimeout(() => {
                    swipeable.close();
                  }, 10);
                }
              }}
              onSwipeableClose={() => {
                swipeableRowRef.current.delete(messageId);
              }}
            >
              <View
                style={{
                  alignSelf: isCurrentUser ? "flex-end" : "flex-start", // Constrain to message width
                  backgroundColor: isCurrentUser ? "#0D5FB0" : "#141414",
                  borderRadius: 16,
                  padding: 12,
                  marginHorizontal: 16,
                  borderBottomRightRadius: 0,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  {contactData.profile_image_url ? (
                    <Image
                      source={{ uri: contactData.profile_image_url }}
                      style={{ width: 50, height: 50, borderRadius: 25 }}
                    />
                  ) : (
                    <View
                      style={{
                        width: 50,
                        height: 50,
                        borderRadius: 25,
                        backgroundColor: Colors.gray.medium,
                        justifyContent: "center",
                        alignItems: "center",
                      }}
                    >
                      <Typography
                        size={20}
                        weight="600"
                        color={Colors.white.main}
                      >
                        {contactData.name?.[0]?.toUpperCase() || "?"}
                      </Typography>
                    </View>
                  )}
                  <View style={{ flex: 1 }}>
                    <Typography
                      size={16}
                      weight="600"
                      color={Colors.white.main}
                    >
                      {contactData.name}
                    </Typography>
                    {contactData.phone && (
                      <Typography
                        size={14}
                        color={Colors.gray.medium2}
                        style={{ marginTop: 2 }}
                      >
                        {contactData.phone}
                      </Typography>
                    )}
                  </View>
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "flex-end",
                      marginTop: 58,
                    }}
                  >
                    <Typography
                      size={12}
                      color={isCurrentUser ? "#A0CFFE" : "#8F8F8F"}
                    >
                      {new Date(currentMessage.createdAt).toLocaleTimeString(
                        "en-US",
                        {
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: true,
                        }
                      )}
                    </Typography>
                    {isCurrentUser && messageStatus && (
                      <View style={{ marginLeft: 8 }}>
                        <MessageStatusIndicator
                          status={messageStatus}
                          size={14}
                        />
                      </View>
                    )}
                  </View>
                </View>
                {/* Message/Invite Button - WhatsApp style */}
                {(() => {
                  const isContactOnKudiCall = !!contactData.user_id;

                  if (isContactOnKudiCall) {
                    // Contact is on KudiCall - Show "Message" button
                    return (
                      <TouchableOpacity
                        onPress={() => {
                          router.push({
                            pathname: "/(chats)/ChatBoard",
                            params: {
                              chatId: contactData.user_id,
                              chatType: "user",
                              recipientId: contactData.user_id,
                              recipientName: contactData.name || "",
                              data: JSON.stringify({
                                id: contactData.user_id,
                                name: contactData.name || "",
                                profile_image_url:
                                  contactData.profile_image_url || undefined,
                              }),
                            },
                          });
                        }}
                        style={{
                          marginTop: 12,
                          paddingVertical: 8,
                          paddingHorizontal: 16,
                          backgroundColor: isCurrentUser
                            ? "rgba(255, 255, 255, 0.2)"
                            : "rgba(255, 255, 255, 0.1)",
                          borderRadius: 8,
                          alignSelf: "center",
                        }}
                      >
                        <Typography
                          size={12}
                          weight="600"
                          color={isCurrentUser ? "#A0CFFE" : "#8F8F8F"}
                        >
                          Message
                        </Typography>
                      </TouchableOpacity>
                    );
                  } else {
                    // Contact is NOT on KudiCall - Show "Invite" button
                    return (
                      <TouchableOpacity
                        onPress={async () => {
                          try {
                            const inviteMessage =
                              `Join me on KudiCall! 🚀\n\n` +
                              `I'd love to connect with you on KudiCall. Download the app and let's chat!\n\n` +
                              `Download KudiCall now and start connecting! 💪`;

                            const result = await Share.share({
                              message: inviteMessage,
                              title: "Invite to KudiCall",
                            });

                            if (result.action === Share.sharedAction) {
                              console.log("✅ Invite shared successfully");
                            } else if (
                              result.action === Share.dismissedAction
                            ) {
                              // User dismissed - no action needed
                            }
                          } catch (error) {
                            console.error("❌ Error sharing invite:", error);
                            Alert.alert(
                              "Error",
                              "Failed to share invite. Please try again."
                            );
                          }
                        }}
                        style={{
                          marginTop: 8,
                          paddingVertical: 8,
                          paddingHorizontal: 12,
                          backgroundColor: isCurrentUser
                            ? "rgba(13, 95, 176, 0.3)"
                            : "rgba(13, 95, 176, 0.2)",
                          borderRadius: 8,
                          alignSelf: "flex-start",
                        }}
                      >
                        <Typography
                          size={12}
                          weight="600"
                          color={isCurrentUser ? "#A0CFFE" : "#0D5FB0"}
                        >
                          Invite
                        </Typography>
                      </TouchableOpacity>
                    );
                  }
                })()}
              </View>
            </Swipeable>
          </TouchableOpacity>
          <MessageDropdown
            visible={isDropdownOpen}
            onClose={() => setActiveDropdownMessageId(null)}
            options={menuItems}
            isCurrentUser={isCurrentUser}
            messageLayout={messageLayoutsRef.current.get(messageId)}
            messageContent={
              <View style={{ width: "80%" }}>
                <View
                  style={{
                    backgroundColor: isCurrentUser ? "#0D5FB0" : "#141414",
                    borderRadius: 16,
                    padding: 12,
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 12,
                    }}
                  >
                    {contactData.profile_image_url ? (
                      <Image
                        source={{ uri: contactData.profile_image_url }}
                        style={{ width: 50, height: 50, borderRadius: 25 }}
                      />
                    ) : (
                      <View
                        style={{
                          width: 50,
                          height: 50,
                          borderRadius: 25,
                          backgroundColor: Colors.gray.medium,
                          justifyContent: "center",
                          alignItems: "center",
                        }}
                      >
                        <Typography
                          size={20}
                          weight="600"
                          color={Colors.white.main}
                        >
                          {contactData.name?.[0]?.toUpperCase() || "?"}
                        </Typography>
                      </View>
                    )}
                    <View style={{ flex: 1 }}>
                      <Typography
                        size={16}
                        weight="600"
                        color={Colors.white.main}
                      >
                        {contactData.name}
                      </Typography>
                      {contactData.phone && (
                        <Typography
                          size={14}
                          color={Colors.gray.medium2}
                          style={{ marginTop: 2 }}
                        >
                          {contactData.phone}
                        </Typography>
                      )}
                    </View>
                  </View>
                  {/* Message/Invite Button in blur view */}
                  {(() => {
                    const isContactOnKudiCall = !!contactData.user_id;

                    if (isContactOnKudiCall) {
                      return (
                        <TouchableOpacity
                          onPress={() => {
                            setActiveDropdownMessageId(null);
                            router.push({
                              pathname: "/(chats)/ChatBoard",
                              params: {
                                chatId: contactData.user_id,
                                chatType: "user",
                                recipientId: contactData.user_id,
                                recipientName: contactData.name || "",
                                data: JSON.stringify({
                                  id: contactData.user_id,
                                  name: contactData.name || "",
                                  profile_image_url:
                                    contactData.profile_image_url || undefined,
                                }),
                              },
                            });
                          }}
                          style={{
                            marginTop: 8,
                            paddingVertical: 8,
                            paddingHorizontal: 12,
                            backgroundColor: isCurrentUser
                              ? "rgba(255, 255, 255, 0.2)"
                              : "rgba(255, 255, 255, 0.1)",
                            borderRadius: 8,
                            alignSelf: "flex-start",
                          }}
                        >
                          <Typography
                            size={12}
                            weight="600"
                            color={isCurrentUser ? "#A0CFFE" : "#8F8F8F"}
                          >
                            Message
                          </Typography>
                        </TouchableOpacity>
                      );
                    } else {
                      return (
                        <TouchableOpacity
                          onPress={async () => {
                            try {
                              setActiveDropdownMessageId(null);
                              const inviteMessage =
                                `Join me on KudiCall! 🚀\n\n` +
                                `I'd love to connect with you on KudiCall. Download the app and let's chat!\n\n` +
                                `Download KudiCall now and start connecting! 💪`;

                              const result = await Share.share({
                                message: inviteMessage,
                                title: "Invite to KudiCall",
                              });

                              if (result.action === Share.sharedAction) {
                                console.log("✅ Invite shared successfully");
                              }
                            } catch (error) {
                              console.error("❌ Error sharing invite:", error);
                              Alert.alert(
                                "Error",
                                "Failed to share invite. Please try again."
                              );
                            }
                          }}
                          style={{
                            marginTop: 8,
                            paddingVertical: 8,
                            paddingHorizontal: 12,
                            backgroundColor: isCurrentUser
                              ? "rgba(13, 95, 176, 0.3)"
                              : "rgba(13, 95, 176, 0.2)",
                            borderRadius: 8,
                            alignSelf: "flex-start",
                          }}
                        >
                          <Typography
                            size={12}
                            weight="600"
                            color={isCurrentUser ? "#A0CFFE" : "#0D5FB0"}
                          >
                            Invite
                          </Typography>
                        </TouchableOpacity>
                      );
                    }
                  })()}
                </View>
              </View>
            }
          />
        </Animated.View>
      );
    }

    // Handle live location messages - render with map preview
    if (
      currentMessage.type === "live_location" ||
      (currentMessage as any).messageData?.message_type === "live_location"
    ) {
      const locationData = (() => {
        try {
          const msgText = (currentMessage as any).messageData?.message_text;
          return msgText ? JSON.parse(msgText) : null;
        } catch {
          return null;
        }
      })();

      if (!locationData) {
        return null;
      }

      // If latitude/longitude are null or undefined, don't render the map yet
      // Wait for location update to arrive
      if (locationData.latitude == null || locationData.longitude == null) {
        console.log(
          "📍 Location data missing coordinates, waiting for update...",
          {
            session_id: locationData.session_id,
            hasLatitude: locationData.latitude != null,
            hasLongitude: locationData.longitude != null,
          }
        );
        return null;
      }

      const menuItems = getMenuItems(currentMessage, isCurrentUser);
      const isDropdownOpen = activeDropdownMessageId === messageId;

      // Calculate remaining time
      const now = new Date();
      const expiresAt = locationData.expires_at
        ? new Date(locationData.expires_at)
        : null;
      const remainingMs = expiresAt ? expiresAt.getTime() - now.getTime() : 0;

      // Check if time has elapsed or if already marked as ended
      const isExpired = expiresAt ? remainingMs <= 0 : false;
      const isActive =
        locationData.is_active === true &&
        !isExpired &&
        locationData.status !== "ended";

      // Format the end time as "Ending HH:MM AM/PM" or "Ended HH:MM AM/PM"
      // Use ended_at if available (when ended), otherwise use expires_at (when active)
      const endTime = locationData.ended_at
        ? new Date(locationData.ended_at)
        : expiresAt || now;

      const endTimeText =
        isActive && expiresAt
          ? `Ending ${expiresAt.toLocaleTimeString("en-US", {
              hour: "2-digit",
              minute: "2-digit",
              hour12: true,
            })}`
          : `Ended ${endTime.toLocaleTimeString("en-US", {
              hour: "2-digit",
              minute: "2-digit",
              hour12: true,
            })}`;

      const liveLocationContent = (
        <View style={{ width: "100%" }}>
          <View
            style={{
              backgroundColor: isCurrentUser ? "#0D5FB0" : "#141414",
              borderRadius: 16,

              overflow: "hidden",
              borderBottomRightRadius: 0,
              width: "100%",
            }}
          >
            <View style={{ height: 112, width: "100%" }}>
              <VendorStoreMap
                latitude={locationData.latitude}
                longitude={locationData.longitude}
                height={112}
                scrollEnabled={false}
                mainStoreImageUrl={undefined}
                vendors={[]}
                useLocationMarker={false}
                userImageUrl={
                  // If it's the current user's sent message, use their profile image from Redux
                  // If it's a received message, use the sender's profile image from messageData
                  isCurrentUser
                    ? userInfo?.profile_image_url || undefined
                    : (currentMessage as any).messageData
                        ?.sender_profile_image_url ||
                      currentMessage.user.avatar ||
                      undefined
                }
              />
            </View>
            <View className="p-2">
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginBottom: 8,
                }}
              >
                <Typography
                  size={12}
                  weight="600"
                  color={isCurrentUser ? "#DC6803" : "#8F8F8F"}
                  style={{ marginLeft: 6 }}
                >
                  {endTimeText}
                </Typography>
              </View>

              {locationData.comment && (
                <Typography
                  size={14}
                  color={isCurrentUser ? "rgba(255, 255, 255, 0.9)" : "#F7F7F7"}
                  style={{ marginTop: 4 }}
                >
                  {locationData.comment}
                </Typography>
              )}
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "flex-end",
                  marginTop: 8,
                }}
              >
                <Typography
                  size={12}
                  color={isCurrentUser ? "#A0CFFE" : "#8F8F8F"}
                >
                  {new Date(currentMessage.createdAt).toLocaleTimeString(
                    "en-US",
                    {
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: true,
                    }
                  )}
                </Typography>
                {isCurrentUser && messageStatus && (
                  <View style={{ marginLeft: 8 }}>
                    <MessageStatusIndicator status={messageStatus} size={14} />
                  </View>
                )}
              </View>
              {isActive && isCurrentUser && (
                <View style={{ alignSelf: "flex-end", marginTop: 8 }}>
                  <AppButton
                    height={40}
                    style={{ width: 114 }}
                    variant="danger"
                    title="stop"
                    handlePress={() => {
                      stopLocationSharing(messageId);
                    }}
                  />
                </View>
              )}
            </View>
          </View>
        </View>
      );

      return (
        <Animated.View
          key={currentMessage._id}
          style={[
            animatedMessageStyle,
            { marginBottom: 18, overflow: "visible" },
          ]}
        >
          {currentMessage.showDate && (
            <View style={styles.dateSeparatorContainer}>
              <DateSeparator date={new Date(currentMessage.createdAt)} />
            </View>
          )}
          <TouchableOpacity
            activeOpacity={1}
            onLongPress={() => handleMessageLongPress(messageId)}
            onLayout={(e) => handleMessageLayout(messageId, e)}
            style={{
              alignSelf: isCurrentUser ? "flex-end" : "flex-start",
              marginLeft: 0, // Safe zone for iOS back gesture
              marginRight: isCurrentUser ? 0 : 0, // Balance for current user messages
              opacity: isDropdownOpen ? 0 : 1,
            }}
          >
            <Swipeable
              ref={(ref: any) => updateRowRef(ref, messageId)}
              friction={0.01}
              overshootFriction={6}
              rightThreshold={40}
              leftThreshold={-1000}
              overshootLeft={false}
              overshootRight={false}
              useNativeAnimations={true}
              containerStyle={{
                width: "100%",
                alignSelf: "stretch",
              }}
              childrenContainerStyle={{
                marginHorizontal: 16,
                alignSelf: isCurrentUser ? "flex-end" : "flex-start",
                width: "auto",
              }}
              renderLeftActions={(progress) => {
                const animatedStyle = useAnimatedStyle(() => ({
                  opacity: interpolate(
                    progress.value,
                    [0, 0.5, 1],
                    [0, 0.8, 1]
                  ),
                  transform: [
                    {
                      scale: interpolate(
                        progress.value,
                        [0, 0.5, 1],
                        [0.3, 0.8, 1]
                      ),
                    },
                    {
                      translateX: interpolate(progress.value, [0, 1], [-10, 0]),
                    },
                    {
                      rotate: `${interpolate(
                        progress.value,
                        [0, 1],
                        [-15, 0]
                      )}deg`,
                    },
                  ],
                }));

                return (
                  <Animated.View
                    style={[styles.swipeActionContainer as any, animatedStyle]}
                  >
                    <View style={styles.swipeAction as any}>
                      <Ionicons
                        name="arrow-back"
                        size={26}
                        color={Colors.gray.medium || "#8F8F8F"}
                      />
                    </View>
                  </Animated.View>
                );
              }}
              onSwipeableWillOpen={() => {
                // Strong haptic feedback when swiping (like WhatsApp)
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                swipeableRowRef.current.forEach((swipeable, id) => {
                  if (id !== messageId && swipeable) {
                    swipeable.close();
                  }
                });
                setReplyMessage(currentMessage);
                const swipeable = swipeableRowRef.current.get(messageId);
                if (swipeable) {
                  requestAnimationFrame(() => {
                    swipeable.close();
                  });
                  setTimeout(() => {
                    swipeable.close();
                  }, 10);
                }
              }}
              onSwipeableClose={() => {
                swipeableRowRef.current.delete(messageId);
              }}
            >
              <View
                style={{
                  // height:195,
                  width: Dimensions.get("window").width * 0.8, // Set width to exactly 80% of screen width
                  maxWidth: Dimensions.get("window").width * 0.8, // Match text message width (80% max)
                  alignSelf: isCurrentUser ? "flex-end" : "flex-start", // Align based on sender
                }}
              >
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => {
                    // Prevent double-tap by checking if navigation is already in progress
                    const navigationKey = `location-nav-${messageId}`;
                    if ((global as any)[navigationKey]) {
                      return; // Already navigating, ignore
                    }
                    (global as any)[navigationKey] = true;
                    setTimeout(() => {
                      delete (global as any)[navigationKey];
                    }, 1000); // Clear after 1 second

                    // Extract location data from the message
                    const senderLocation = {
                      latitude: locationData.latitude,
                      longitude: locationData.longitude,
                      session_id: locationData.session_id,
                      status: locationData.status,
                      is_active: locationData.is_active,
                      expires_at: locationData.expires_at,
                      comment: locationData.comment,
                    };

                    // Combine userData with location data
                    const locationParams = {
                      ...(userData || {}),
                      location: senderLocation,
                      isViewingSharedLocation: !isCurrentUser, // True if viewing someone else's location
                      isCurrentUser: isCurrentUser, // Pass if current user is the sharer
                      messageId: messageId, // Pass message ID for stopping sharing
                      userName: isCurrentUser
                        ? userInfo?.full_name ||
                          userInfo?.name ||
                          currentMessage.user.name ||
                          "User"
                        : currentMessage.user.name || "User",
                      userAvatar: isCurrentUser
                        ? userInfo?.profile_image_url ||
                          currentMessage.user.avatar
                        : currentMessage.user.avatar ||
                          (currentMessage as any).messageData
                            ?.sender_profile_image_url,
                    };

                    console.log(
                      "📍 [ChatBoard] Navigating to LiveLocation with sender location:",
                      {
                        senderLocation,
                        isCurrentUser,
                        messageId,
                        locationParams,
                      }
                    );

                    // Navigate to LiveLocation page with location data
                    router.push({
                      pathname: "/(chats)/LiveLocation",
                      params: {
                        data: JSON.stringify(locationParams),
                      },
                    });
                  }}
                  style={{ width: "100%" }}
                >
                  {liveLocationContent}
                </TouchableOpacity>
              </View>
            </Swipeable>
          </TouchableOpacity>
          <MessageDropdown
            visible={isDropdownOpen}
            onClose={() => setActiveDropdownMessageId(null)}
            options={menuItems}
            isCurrentUser={isCurrentUser}
            messageLayout={messageLayoutsRef.current.get(messageId)}
            messageContent={
              <View style={{ width: "100%" }}>{liveLocationContent}</View>
            }
          />
        </Animated.View>
      );
    }

    // Handle static location messages - render with map preview (WhatsApp style)
    const messageText =
      currentMessage.text ||
      (currentMessage as any).messageData?.message_text ||
      "";
    let staticLocationData = null;

    // Try to parse as static location
    try {
      const parsed =
        typeof messageText === "string" ? JSON.parse(messageText) : messageText;
      if (
        parsed &&
        typeof parsed === "object" &&
        parsed.type === "static_location" &&
        parsed.latitude &&
        parsed.longitude
      ) {
        staticLocationData = parsed;
      }
    } catch {
      // Not a JSON location, continue to text message rendering
    }

    if (staticLocationData) {
      const menuItems = getMenuItems(currentMessage, isCurrentUser);
      const isDropdownOpen = activeDropdownMessageId === messageId;

      const staticLocationContent = (
        <View
          style={{
            backgroundColor: isCurrentUser ? "#0D5FB0" : "#141414",
            borderRadius: 16,
            overflow: "hidden",
            borderBottomRightRadius: 0,
            width: Dimensions.get("window").width * 0.8,
            maxWidth: Dimensions.get("window").width * 0.8,
          }}
        >
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => {
              const navigationKey = `static-location-nav-${messageId}`;
              if ((global as any)[navigationKey]) return;
              (global as any)[navigationKey] = true;
              setTimeout(() => {
                delete (global as any)[navigationKey];
              }, 1000);

              const locationParams = {
                ...(userData || {}),
                location: {
                  latitude: staticLocationData.latitude,
                  longitude: staticLocationData.longitude,
                },
                isViewingSharedLocation: !isCurrentUser,
                isCurrentUser: isCurrentUser,
                userName: isCurrentUser
                  ? userInfo?.full_name ||
                    userInfo?.name ||
                    currentMessage.user.name ||
                    "User"
                  : currentMessage.user.name || "User",
                userAvatar: isCurrentUser
                  ? userInfo?.profile_image_url || currentMessage.user.avatar
                  : currentMessage.user.avatar ||
                    (currentMessage as any).messageData
                      ?.sender_profile_image_url,
              };

              router.push({
                pathname: "/(chats)/LiveLocation",
                params: {
                  data: JSON.stringify(locationParams),
                },
              });
            }}
            style={{ width: "100%" }}
          >
            <View style={{ height: 200, width: "100%" }}>
              <VendorStoreMap
                latitude={staticLocationData.latitude}
                longitude={staticLocationData.longitude}
                height={200}
                scrollEnabled={false}
                mainStoreImageUrl={undefined}
                vendors={[]}
                useLocationMarker={true}
                userImageUrl={
                  isCurrentUser
                    ? userInfo?.profile_image_url || undefined
                    : (currentMessage as any).messageData
                        ?.sender_profile_image_url ||
                      currentMessage.user.avatar ||
                      undefined
                }
              />
            </View>
          </TouchableOpacity>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "flex-end",
              padding: 8,
            }}
          >
            <Typography size={12} color={isCurrentUser ? "#A0CFFE" : "#8F8F8F"}>
              {new Date(currentMessage.createdAt).toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
                hour12: true,
              })}
            </Typography>
            {isCurrentUser && messageStatus && (
              <View style={{ marginLeft: 8 }}>
                <MessageStatusIndicator status={messageStatus} size={14} />
              </View>
            )}
          </View>
        </View>
      );

      return (
        <Animated.View
          key={currentMessage._id}
          style={[
            animatedMessageStyle,
            { marginBottom: 18, overflow: "visible" },
          ]}
        >
          {currentMessage.showDate && (
            <View style={styles.dateSeparatorContainer}>
              <DateSeparator date={new Date(currentMessage.createdAt)} />
            </View>
          )}
          <TouchableOpacity
            activeOpacity={1}
            onLongPress={() => handleMessageLongPress(messageId)}
            onLayout={(e) => handleMessageLayout(messageId, e)}
            style={{
              alignSelf: isCurrentUser ? "flex-end" : "flex-start",
              marginLeft: 16, // Safe zone for iOS back gesture
              marginRight: isCurrentUser ? 16 : 0, // Balance for current user messages
              opacity: isDropdownOpen ? 0 : 1,
            }}
          >
            <Swipeable
              ref={(ref: any) => updateRowRef(ref, messageId)}
              friction={0.01}
              overshootFriction={6}
              rightThreshold={40}
              leftThreshold={-1000}
              overshootLeft={false}
              overshootRight={false}
              useNativeAnimations={true}
              containerStyle={{
                width: "100%",
                alignSelf: "stretch",
              }}
              childrenContainerStyle={{
                marginHorizontal: 16,
                alignSelf: isCurrentUser ? "flex-end" : "flex-start",
                width: "auto",
              }}
              renderLeftActions={(progress) => {
                const animatedStyle = useAnimatedStyle(() => ({
                  opacity: interpolate(
                    progress.value,
                    [0, 0.5, 1],
                    [0, 0.8, 1]
                  ),
                  transform: [
                    {
                      scale: interpolate(
                        progress.value,
                        [0, 0.5, 1],
                        [0.3, 0.8, 1]
                      ),
                    },
                    {
                      translateX: interpolate(progress.value, [0, 1], [-10, 0]),
                    },
                    {
                      rotate: `${interpolate(
                        progress.value,
                        [0, 1],
                        [-15, 0]
                      )}deg`,
                    },
                  ],
                }));

                return (
                  <Animated.View
                    style={[styles.swipeActionContainer as any, animatedStyle]}
                  >
                    <View style={styles.swipeAction as any}>
                      <Ionicons
                        name="arrow-back"
                        size={26}
                        color={Colors.gray.medium || "#8F8F8F"}
                      />
                    </View>
                  </Animated.View>
                );
              }}
              onSwipeableWillOpen={() => {
                // Strong haptic feedback when swiping (like WhatsApp)
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                swipeableRowRef.current.forEach((swipeable, id) => {
                  if (id !== messageId && swipeable) {
                    swipeable.close();
                  }
                });
                setReplyMessage(currentMessage);
                const swipeable = swipeableRowRef.current.get(messageId);
                if (swipeable) {
                  requestAnimationFrame(() => {
                    swipeable.close();
                  });
                  setTimeout(() => {
                    swipeable.close();
                  }, 10);
                }
              }}
              onSwipeableClose={() => {
                swipeableRowRef.current.delete(messageId);
              }}
            >
              {staticLocationContent}
            </Swipeable>
          </TouchableOpacity>
          <MessageDropdown
            visible={isDropdownOpen}
            onClose={() => setActiveDropdownMessageId(null)}
            options={menuItems}
            isCurrentUser={isCurrentUser}
            messageLayout={messageLayoutsRef.current.get(messageId)}
            messageContent={
              <View style={{ width: "100%" }}>{staticLocationContent}</View>
            }
          />
        </Animated.View>
      );
    }

    // Handle audio messages - render with swipeable
    if (
      currentMessage.type === "audio" ||
      (currentMessage as any).messageData?.message_type === "audio"
    ) {
      const menuItems = getMenuItems(currentMessage, isCurrentUser);
      const isDropdownOpen = activeDropdownMessageId === messageId;

      return (
        <Animated.View
          key={currentMessage._id}
          style={[
            animatedMessageStyle,
            { marginBottom: 18, overflow: "visible" },
          ]}
        >
          {currentMessage.showDate && (
            <View style={styles.dateSeparatorContainer}>
              <DateSeparator date={new Date(currentMessage.createdAt)} />
            </View>
          )}
          <View
            onLayout={(e) => handleMessageLayout(messageId, e)}
            style={{ overflow: "visible" }}
          >
            <Swipeable
              ref={(ref: any) => updateRowRef(ref, messageId)}
              friction={0.01}
              overshootFriction={6}
              rightThreshold={40}
              leftThreshold={-1000}
              overshootLeft={false}
              overshootRight={false}
              useNativeAnimations={true}
              enabled={true}
              containerStyle={{
                width: "100%",
                alignSelf: "stretch",
              }}
              childrenContainerStyle={{
                alignSelf: isCurrentUser ? "flex-end" : "flex-start",
                width: "auto",
              }}
              renderLeftActions={(progress) => {
                const animatedStyle = useAnimatedStyle(() => ({
                  opacity: interpolate(
                    progress.value,
                    [0, 0.5, 1],
                    [0, 0.8, 1]
                  ),
                  transform: [
                    {
                      scale: interpolate(
                        progress.value,
                        [0, 0.5, 1],
                        [0.3, 0.8, 1]
                      ),
                    },
                    {
                      translateX: interpolate(progress.value, [0, 1], [-10, 0]),
                    },
                    {
                      rotate: `${interpolate(
                        progress.value,
                        [0, 1],
                        [-15, 0]
                      )}deg`,
                    },
                  ],
                }));

                return (
                  <Animated.View
                    style={[styles.swipeActionContainer as any, animatedStyle]}
                  >
                    <View style={styles.swipeAction as any}>
                      <Ionicons
                        name="arrow-back"
                        size={26}
                        color={Colors.gray.medium || "#8F8F8F"}
                      />
                    </View>
                  </Animated.View>
                );
              }}
              onSwipeableWillOpen={() => {
                // Strong haptic feedback when swiping (like WhatsApp)
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                swipeableRowRef.current.forEach((swipeable, id) => {
                  if (id !== messageId && swipeable) {
                    swipeable.close();
                  }
                });
                setReplyMessage(currentMessage);
                const swipeable = swipeableRowRef.current.get(messageId);
                if (swipeable) {
                  requestAnimationFrame(() => {
                    swipeable.close();
                  });
                  setTimeout(() => {
                    swipeable.close();
                  }, 10);
                }
              }}
              onSwipeableClose={() => {
                swipeableRowRef.current.delete(messageId);
              }}
            >
              <View
                style={{
                  backgroundColor: isCurrentUser ? "#0D5FB0" : "#141414",
                  borderRadius: 16,
                  paddingLeft: 12,
                  marginRight: 16,
                  paddingRight: 0, // Remove right padding to allow swipe to edge
                  paddingVertical: 10,
                  borderTopLeftRadius: 16,
                  borderTopRightRadius: 16,
                  borderBottomLeftRadius: 16,
                  borderBottomRightRadius: 0, // Remove bottom right border radius
                  overflow: "visible", // Allow dropdown to overflow
                  width: Dimensions.get("window").width * 0.8, // Set width to exactly 80% of screen width
                  maxWidth: Dimensions.get("window").width * 0.8, // Match text message width (80% max)
                  alignSelf: isCurrentUser ? "flex-end" : "flex-start", // Align based on sender
                }}
              >
                <AudioPlayer
                  msg={currentMessage}
                  isCurrentUser={isCurrentUser}
                  status={messageStatus || undefined}
                  onReply={() => handleReplyToMessage(currentMessage)}
                  onForward={() => handleForwardMessage(currentMessage)}
                  onStatus={() => {
                    // Handle status view - you can customize this
                    console.log("Status pressed for audio message");
                  }}
                  onCopy={() => {
                    // For audio messages, copy the audio URL or info
                    const audioUrl =
                      (currentMessage as any).data?.file_url ||
                      (currentMessage as any).messageData?.file_url;
                    if (audioUrl) {
                      Clipboard.setString(audioUrl);
                      console.log("✅ Audio URL copied to clipboard");
                    }
                  }}
                  onEdit={() => {
                    // Audio messages typically can't be edited, but keeping for consistency
                    console.log("Edit pressed for audio message");
                  }}
                  onDelete={() => handleDeleteMessage(currentMessage)}
                  currentUserId={currentUserId}
                  onLongPressStart={async (messageId, layout) => {
                    // Check if message is near the bottom of the screen
                    const { height: SCREEN_HEIGHT } = Dimensions.get("window");

                    // Audio player has extra 20px height (10px top padding + 10px bottom padding)
                    const audioPlayerExtraHeight = 20;
                    const actualMessageHeight =
                      layout.height + audioPlayerExtraHeight;

                    const dropdownHeight = 300; // Approximate dropdown height (6 items * 48px + padding)
                    const statusBarSafeZone = Math.max(insets.top, 24) + 20; // Status bar + extra buffer
                    const bottomSafeZone = 120; // Buffer from bottom

                    // Calculate space above and below the message
                    const spaceAbove = layout.y - statusBarSafeZone;
                    const spaceBelow = SCREEN_HEIGHT - layout.y - layout.height;

                    // Total space needed: message height (with audio padding) + dropdown + spacing
                    const spaceNeeded =
                      actualMessageHeight + dropdownHeight + 40; // 40px spacing between message and dropdown
                    const availableSpace = spaceBelow;

                    // Check if message is too close to TOP (status bar) OR BOTTOM
                    const tooCloseToTop = spaceAbove < actualMessageHeight;
                    const tooCloseToBottom = availableSpace < spaceNeeded;
                    const needsScroll = tooCloseToTop || tooCloseToBottom;

                    // If message is too close to top or bottom, scroll it to center
                    if (needsScroll && flatListRef.current) {
                      // Find message index in the messages array
                      const messageIndex = messages.findIndex((m) => {
                        const id =
                          typeof m._id === "string" ? m._id : String(m._id);
                        return id === messageId;
                      });

                      if (messageIndex >= 0) {
                        try {
                          // Calculate optimal viewPosition to ensure audio player doesn't enter status bar
                          // We need: statusBarSafeZone + actualMessageHeight + spacing = top position
                          // viewPosition = (statusBarSafeZone + actualMessageHeight + spacing) / SCREEN_HEIGHT
                          const minTopPosition =
                            statusBarSafeZone + actualMessageHeight + 20; // 20px spacing
                          const optimalViewPosition = Math.min(
                            0.35,
                            Math.max(0.25, minTopPosition / SCREEN_HEIGHT)
                          ); // Between 25% and 35% from top

                          // GiftedChat uses inverted FlatList
                          // Position message to ensure audio player (with extra height) stays below status bar
                          flatListRef.current.scrollToIndex({
                            index: messageIndex,
                            animated: true,
                            viewPosition: optimalViewPosition, // Dynamic positioning based on safe area
                          });

                          // Wait for scroll animation to complete
                          await new Promise((resolve) =>
                            setTimeout(resolve, 450)
                          ); // Increased wait time
                        } catch (error) {
                          console.error("❌ Failed to scroll:", error);
                          // Fallback: wait for layout to settle
                          await new Promise((resolve) =>
                            setTimeout(resolve, 300)
                          );
                        }
                      }
                    } else {
                      // Even if space seems available, add small delay for layout stability
                      await new Promise((resolve) => setTimeout(resolve, 150));
                    }
                  }}
                  onDownloadComplete={(messageId, localPath) => {
                    // Update message state with local file path
                    setMessages((prev) => {
                      return prev.map((msg) => {
                        const id =
                          typeof msg._id === "string"
                            ? msg._id
                            : String(msg._id);
                        if (id === messageId) {
                          return {
                            ...msg,
                            messageData: {
                              ...(msg as any).messageData,
                              local_file_path: localPath,
                            },
                            data: {
                              ...(msg as any).data,
                              local_file_path: localPath,
                            },
                            local_file_path: localPath,
                          };
                        }
                        return msg;
                      });
                    });
                  }}
                />
              </View>
            </Swipeable>
          </View>
        </Animated.View>
      );
    }

    // Handle image messages - render with swipeable
    if (currentMessage.type === "image") {
      const imageUrl =
        currentMessage.image ||
        currentMessage.data?.file_url ||
        (currentMessage as any).messageData?.file_url;
      if (imageUrl) {
        const menuItems = getMenuItems(currentMessage, isCurrentUser);
        const isDropdownOpen = activeDropdownMessageId === messageId;

        const imageContent = (
          <View>
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => {
                const index = imageMessages.findIndex(
                  (img) => img.uri === imageUrl
                );
                if (index >= 0 && imageMessages.length > 0) {
                  setImageViewerIndex(index);
                  setImageViewerVisible(true);
                }
              }}
              onLongPress={() => handleMessageLongPress(messageId)}
            >
              <View style={{ position: "relative" }}>
                <Image
                  source={{ uri: imageUrl }}
                  style={{
                    width: Dimensions.get("window").width * 0.65,
                    height: Dimensions.get("window").width * 0.65 * 0.6, // Maintain aspect ratio (60% of width)
                    borderRadius: 10,
                    resizeMode: "cover",
                  }}
                  onLoad={() => {}}
                />
                {(currentMessage as any).isUploading && (
                  <WhatsAppLoadingIndicator />
                )}
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    // justifyContent: 'flex-end',
                    marginTop: 4,
                    paddingRight: 0, // Remove right padding to allow swipe to edge
                  }}
                >
                  <Typography size={14} weight="500" color="#8F8F8F">
                    {currentMessage?.createdAt
                      ? new Date(currentMessage.createdAt).toLocaleTimeString(
                          "en-US",
                          { hour: "2-digit", minute: "2-digit", hour12: true }
                        )
                      : "Invalid Date"}
                  </Typography>
                  {isCurrentUser && messageStatus && (
                    <View style={{ marginLeft: 8 }}>
                      <MessageStatusIndicator
                        status={messageStatus}
                        size={14}
                      />
                    </View>
                  )}
                </View>
              </View>
            </TouchableOpacity>
          </View>
        );

        return (
          <Animated.View
            key={currentMessage._id}
            style={[
              animatedMessageStyle,
              { marginBottom: 18, overflow: "visible" },
            ]}
          >
            {currentMessage.showDate && (
              <View style={styles.dateSeparatorContainer}>
                <DateSeparator date={new Date(currentMessage.createdAt)} />
              </View>
            )}
            <TouchableOpacity
              activeOpacity={1}
              onLongPress={() => handleMessageLongPress(messageId)}
              onLayout={(e) => handleMessageLayout(messageId, e)}
              style={{
                maxWidth: "100%", // Reduced to 65% of screen width
                alignSelf: isCurrentUser ? "flex-end" : "flex-start", // Align based on sender
                marginRight: 16, // Add horizontal margin
                opacity: isDropdownOpen ? 0 : 1,
              }}
            >
              <Swipeable
                ref={(ref: any) => updateRowRef(ref, messageId)}
                friction={0.01}
                overshootFriction={6}
                rightThreshold={40}
                leftThreshold={-1000}
                overshootLeft={false}
                overshootRight={false}
                useNativeAnimations={true}
                containerStyle={{
                  width: "100%",
                  alignSelf: "stretch",
                }}
                childrenContainerStyle={{
                  alignSelf: isCurrentUser ? "flex-end" : "flex-start",
                  width: "auto",
                }}
                renderLeftActions={(progress) => {
                  const animatedStyle = useAnimatedStyle(() => ({
                    opacity: interpolate(
                      progress.value,
                      [0, 0.5, 1],
                      [0, 0.8, 1]
                    ),
                    transform: [
                      {
                        scale: interpolate(
                          progress.value,
                          [0, 0.5, 1],
                          [0.3, 0.8, 1]
                        ),
                      },
                      {
                        translateX: interpolate(
                          progress.value,
                          [0, 1],
                          [-10, 0]
                        ),
                      },
                      {
                        rotate: `${interpolate(
                          progress.value,
                          [0, 1],
                          [-15, 0]
                        )}deg`,
                      },
                    ],
                  }));

                  return (
                    <Animated.View
                      style={[
                        styles.swipeActionContainer as any,
                        animatedStyle,
                      ]}
                    >
                      <View style={styles.swipeAction as any}>
                        <Ionicons
                          name="arrow-back"
                          size={26}
                          color={Colors.gray.medium || "#8F8F8F"}
                        />
                      </View>
                    </Animated.View>
                  );
                }}
                onSwipeableWillOpen={() => {
                  // Strong haptic feedback when swiping (like WhatsApp)
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                  swipeableRowRef.current.forEach((swipeable, id) => {
                    if (id !== messageId && swipeable) {
                      swipeable.close();
                    }
                  });
                  setReplyMessage(currentMessage);
                  const swipeable = swipeableRowRef.current.get(messageId);
                  if (swipeable) {
                    requestAnimationFrame(() => {
                      swipeable.close();
                    });
                    setTimeout(() => {
                      swipeable.close();
                    }, 10);
                  }
                }}
                onSwipeableClose={() => {
                  swipeableRowRef.current.delete(messageId);
                }}
              >
                {imageContent}
              </Swipeable>
            </TouchableOpacity>
            <MessageDropdown
              visible={isDropdownOpen}
              onClose={() => setActiveDropdownMessageId(null)}
              options={menuItems}
              isCurrentUser={isCurrentUser}
              messageLayout={messageLayoutsRef.current.get(messageId)}
              messageContent={
                <View style={{ width: "100%" }}>{imageContent}</View>
              }
            />
          </Animated.View>
        );
      }
    }

    // Handle file/document messages - render with document icon and filename
    if (
      currentMessage.type === "file" ||
      currentMessage.type === "document" ||
      (currentMessage as any).messageData?.message_type === "file" ||
      (currentMessage as any).messageData?.message_type === "document"
    ) {
      const fileUrl =
        currentMessage.data?.file_url ||
        (currentMessage as any).messageData?.file_url;
      const fileName =
        currentMessage.data?.file_name ||
        (currentMessage as any).messageData?.file_name ||
        "Document";
      const mimeType =
        currentMessage.data?.mime_type ||
        (currentMessage as any).messageData?.mime_type ||
        "";

      // Determine icon based on file type
      const getFileIcon = () => {
        if (mimeType.includes("pdf")) return "document-text";
        if (mimeType.includes("word") || mimeType.includes("doc"))
          return "document";
        if (mimeType.includes("excel") || mimeType.includes("sheet"))
          return "grid";
        if (
          mimeType.includes("powerpoint") ||
          mimeType.includes("presentation")
        )
          return "easel";
        if (mimeType.includes("zip") || mimeType.includes("rar"))
          return "archive";
        return "document-text-outline";
      };

      const menuItems = getMenuItems(currentMessage, isCurrentUser);
      const isDropdownOpen = activeDropdownMessageId === messageId;

      const fileContent = (
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => {
            // Open file when tapped
            if (fileUrl) {
              // Check if it's a PDF - open in built-in viewer
              if (
                mimeType.includes("pdf") ||
                fileUrl.toLowerCase().endsWith(".pdf")
              ) {
                setPdfViewerSource(fileUrl);
                setPdfViewerFileName(fileName);
                setPdfViewerVisible(true);
              } else {
                // For other file types, open externally
                Linking.openURL(fileUrl).catch((err) => {
                  console.error("Failed to open file:", err);
                  Alert.alert("Error", "Could not open file");
                });
              }
            }
          }}
          onLongPress={() => handleMessageLongPress(messageId)}
        >
          <View
            style={{
              backgroundColor: isCurrentUser ? "#0D5FB0" : "#1E1E1E",
              borderRadius: 12,
              padding: 12,
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
              minWidth: 200,
            }}
          >
            <View
              style={{
                width: 44,
                height: 44,
                borderRadius: 8,
                backgroundColor: isCurrentUser
                  ? "rgba(255,255,255,0.15)"
                  : "rgba(255,255,255,0.1)",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Ionicons
                name={getFileIcon() as any}
                size={24}
                color={isCurrentUser ? "#fff" : "#8F8F8F"}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Typography
                size={14}
                weight="600"
                color={isCurrentUser ? "#fff" : "#F7F7F7"}
                numberOfLines={1}
              >
                {fileName}
              </Typography>
              <Typography
                size={12}
                color={isCurrentUser ? "#A0CFFE" : "#8F8F8F"}
              >
                {mimeType.includes("pdf")
                  ? "PDF Document"
                  : mimeType.includes("doc")
                    ? "Word Document"
                    : "Document"}
              </Typography>
            </View>
          </View>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "flex-end",
              marginTop: 4,
            }}
          >
            <Typography size={12} color="#8F8F8F">
              {currentMessage?.createdAt
                ? new Date(currentMessage.createdAt).toLocaleTimeString(
                    "en-US",
                    {
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: true,
                    }
                  )
                : ""}
            </Typography>
            {isCurrentUser && messageStatus && (
              <View style={{ marginLeft: 8 }}>
                <MessageStatusIndicator status={messageStatus} size={14} />
              </View>
            )}
          </View>
        </TouchableOpacity>
      );

      return (
        <Animated.View
          key={currentMessage._id}
          style={[
            animatedMessageStyle,
            { marginBottom: 18, overflow: "visible" },
          ]}
        >
          {currentMessage.showDate && (
            <View style={styles.dateSeparatorContainer}>
              <DateSeparator date={new Date(currentMessage.createdAt)} />
            </View>
          )}
          <TouchableOpacity
            activeOpacity={1}
            onLongPress={() => handleMessageLongPress(messageId)}
            onLayout={(e) => handleMessageLayout(messageId, e)}
            style={{
              alignSelf: isCurrentUser ? "flex-end" : "flex-start",
              marginHorizontal: 16,
              opacity: isDropdownOpen ? 0 : 1,
            }}
          >
            <Swipeable
              ref={(ref: any) => updateRowRef(ref, messageId)}
              friction={0.01}
              overshootFriction={6}
              rightThreshold={40}
              leftThreshold={-1000}
              overshootLeft={false}
              overshootRight={false}
              useNativeAnimations={true}
              renderLeftActions={(progress) => {
                const animatedStyle = useAnimatedStyle(() => ({
                  opacity: interpolate(
                    progress.value,
                    [0, 0.5, 1],
                    [0, 0.8, 1]
                  ),
                  transform: [
                    {
                      scale: interpolate(
                        progress.value,
                        [0, 0.5, 1],
                        [0.3, 0.8, 1]
                      ),
                    },
                    {
                      translateX: interpolate(progress.value, [0, 1], [-10, 0]),
                    },
                    {
                      rotate: `${interpolate(progress.value, [0, 1], [-15, 0])}deg`,
                    },
                  ],
                }));
                return (
                  <Animated.View
                    style={[styles.swipeActionContainer as any, animatedStyle]}
                  >
                    <View style={styles.swipeAction as any}>
                      <Ionicons
                        name="arrow-back"
                        size={26}
                        color={Colors.gray.medium || "#8F8F8F"}
                      />
                    </View>
                  </Animated.View>
                );
              }}
              onSwipeableWillOpen={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                swipeableRowRef.current.forEach((swipeable, id) => {
                  if (id !== messageId && swipeable) {
                    swipeable.close();
                  }
                });
                setReplyMessage(currentMessage);
                const swipeable = swipeableRowRef.current.get(messageId);
                if (swipeable) {
                  requestAnimationFrame(() => swipeable.close());
                  setTimeout(() => swipeable.close(), 10);
                }
              }}
              onSwipeableClose={() => {
                swipeableRowRef.current.delete(messageId);
              }}
            >
              {fileContent}
            </Swipeable>
          </TouchableOpacity>
          <MessageDropdown
            visible={isDropdownOpen}
            onClose={() => setActiveDropdownMessageId(null)}
            options={menuItems}
            isCurrentUser={isCurrentUser}
            messageLayout={messageLayoutsRef.current.get(messageId)}
            messageContent={
              <View style={{ width: "100%" }}>{fileContent}</View>
            }
          />
        </Animated.View>
      );
    }

    // Render swipeable row for regular messages
    const menuItems = getMenuItems(currentMessage, isCurrentUser);
    const isDropdownOpen = activeDropdownMessageId === messageId;

    return (
      <Animated.View
        key={currentMessage._id}
        style={[
          animatedMessageStyle,
          {
            marginBottom: 11,
            overflow: "visible", // Allow content to be visible and not clipped
            flexShrink: 0, // Prevent collapsing
          },
        ]}
      >
        {currentMessage.showDate && (
          <View style={styles.dateSeparatorContainer}>
            <DateSeparator date={new Date(currentMessage.createdAt)} />
          </View>
        )}
        <TouchableOpacity
          activeOpacity={1}
          delayLongPress={500}
          style={{ flexShrink: 0 }} // Prevent TouchableOpacity from clipping content
          onPress={() => {
            // Dismiss keyboard when tapping on text message (same behavior as audio/image messages)
            Keyboard.dismiss();
          }}
          onLongPress={() => handleMessageLongPress(messageId)}
        >
          <Swipeable
            ref={(ref: any) => updateRowRef(ref, messageId)}
            friction={0.01}
            overshootFriction={6}
            rightThreshold={40}
            leftThreshold={-1000}
            overshootLeft={false}
            overshootRight={false}
            useNativeAnimations={true}
            activeOffsetX={[80, -1000]}
            containerStyle={{
              flexShrink: 1,
            }}
            childrenContainerStyle={{
              alignSelf: isCurrentUser ? "flex-end" : "flex-start",
              width: "auto",
              maxWidth: "80%",
              flexShrink: 1,
              minHeight: undefined,
            }}
            renderLeftActions={(progress) => {
              // renderLeftActions: When you swipe RIGHT, it reveals the LEFT side action (reply icon)
              const animatedStyle = useAnimatedStyle(() => ({
                opacity: interpolate(progress.value, [0, 0.5, 1], [0, 0.8, 1]),
                transform: [
                  {
                    scale: interpolate(
                      progress.value,
                      [0, 0.5, 1],
                      [0.3, 0.8, 1]
                    ),
                  },
                  {
                    translateX: interpolate(progress.value, [0, 1], [-10, 0]),
                  },
                  {
                    rotate: `${interpolate(
                      progress.value,
                      [0, 1],
                      [-15, 0]
                    )}deg`,
                  },
                ],
              }));

              return (
                <Animated.View
                  style={[styles.swipeActionContainer as any, animatedStyle]}
                >
                  <View style={styles.swipeAction as any}>
                    <Ionicons
                      name="arrow-back"
                      size={26}
                      color={Colors.gray.medium || "#8F8F8F"}
                    />
                  </View>
                </Animated.View>
              );
            }}
            onSwipeableWillOpen={() => {
              // Strong haptic feedback when swiping (like WhatsApp)
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
              // Close any other open swipeables first
              swipeableRowRef.current.forEach((swipeable, id) => {
                if (id !== messageId && swipeable) {
                  swipeable.close();
                }
              });
              setReplyMessage(currentMessage);
              // Close this swipeable immediately after setting reply
              // Use multiple approaches to ensure it closes
              const swipeable = swipeableRowRef.current.get(messageId);
              if (swipeable) {
                // Try closing immediately
                requestAnimationFrame(() => {
                  swipeable.close();
                });
                // Also try with a tiny delay as fallback
                setTimeout(() => {
                  swipeable.close();
                }, 10);
              }
            }}
            onSwipeableClose={() => {
              // Clear the swipeable ref when it closes
              swipeableRowRef.current.delete(messageId);
            }}
          >
            {!isDropdownOpen && renderTextMessage(props, false, messageId)}
          </Swipeable>
        </TouchableOpacity>
        <MessageDropdown
          visible={isDropdownOpen}
          onClose={() => {
            setActiveDropdownMessageId(null);
            messageScrollOffsetsRef.current.delete(messageId);
          }}
          options={getMenuItems(currentMessage, isCurrentUser)}
          isCurrentUser={isCurrentUser}
          messageLayout={messageLayoutsRef.current.get(messageId)}
          scrollOffset={messageScrollOffsetsRef.current.get(messageId) || 0}
          messageContent={
            // Render a copy of the text message content to display above blur
            <View style={{ width: "100%", flex: 1 }}>
              {renderTextMessage(props, true, messageId)}
            </View>
          }
        />
      </Animated.View>
    );
  };

  const renderActions = (props: any) => {
    return null; // Actions will be combined with send button
  };

  const renderInputToolbar = (props: any) => {
    // Keep send icon visible if we're sending a message (prevents UI flicker)
    const hasText = text.trim().length > 0 || isSendingMessageRef.current;

    return (
      <View>
        {/* Custom input toolbar */}
        <View
          style={[
            styles.customInputToolbarContainer,
            isRecording && styles.customInputToolbarContainerRecording,
          ]}
        >
          <View
            style={[
              styles.customInputWrapper,
              isRecording && styles.customInputWrapperRecording,
            ]}
          >
            {renderComposer(props)}
            {!isRecording && (
              <View style={styles.iconsContainer}>
                {!hasText && (
                  <TouchableOpacity
                    onPress={() => {
                      if (showAttachmentView) {
                        // Immediately hide attachment view to switch icon instantly
                        setShowAttachmentView(false);
                        setAttachmentViewHeight(0);
                        // Animate height down
                        attachmentHeight.value = withTiming(0, {
                          duration: 250,
                        });
                        // Focus input to bring up keyboard
                        inputRef.current?.focus();
                      } else {
                        // Open attachment view
                        toggleAttachmentView();
                      }
                    }}
                    style={styles.actionsBtn}
                    hitSlop={{ top: 5, bottom: 5, left: 5, right: 5 }}
                    activeOpacity={0.7}
                    delayPressIn={0}
                    onPressIn={(e) => {
                      // Stop event propagation to prevent triggering microphone
                      e.stopPropagation();
                    }}
                  >
                    {showAttachmentView ? (
                      <Ionicons
                        name="keypad-outline"
                        size={24}
                        color="#DADADA"
                      />
                    ) : (
                      <AttachIcon />
                    )}
                  </TouchableOpacity>
                )}
                {renderSend(props)}
              </View>
            )}
          </View>
        </View>

        {/* WhatsApp-style recording view with LinearGradient - positioned below input toolbar */}
        {isRecording && (
          <LinearGradient
            colors={["#1F1F1F", "#0A0A0A"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={styles.recordingGradientOverlay}
          >
            {/* Timer, wave, and send icon in one row */}
            <View style={styles.recordingContentRow}>
              <Text style={styles.recordingTimer}>{formattedTimer}</Text>
              <View style={styles.recordingWaveContainer}>
                <AudioRecorderWave volume={0} isActive={isWaveActive} />
              </View>
              {renderSend(props)}
            </View>

            {/* Bottom section: Pause/Play and Delete buttons */}
            <View style={styles.recordingBottomSection}>
              <TouchableOpacity
                onPress={isPaused ? resumeRecording : pauseRecording}
                style={styles.recordingControlButton}
              >
                <Ionicons
                  name={isPaused ? "play" : "pause"}
                  size={24}
                  color={Colors.white.light}
                />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={cancelRecording}
                style={styles.recordingDeleteButton}
              >
                <Ionicons name="trash-outline" size={24} color="#FF3B30" />
              </TouchableOpacity>
            </View>
          </LinearGradient>
        )}

        {/* Render accessory below the input toolbar */}
        {renderAccessory()}
        {/* Hidden default toolbar for GiftedChat's internal handling */}
        <InputToolbar
          {...props}
          containerStyle={styles.hiddenToolbar}
          primaryStyle={{ opacity: 0 }}
        />
      </View>
    );
  };

  // Handle input field press to dismiss attachment
  const handleInputPress = useCallback(() => {
    if (showAttachmentView) {
      // Immediately reset everything - no animation, instant removal
      attachmentHeight.value = 0;
      setAttachmentViewHeight(0);
      setShowAttachmentView(false);
      Keyboard.dismiss();
      setTimeout(() => {
        inputRef.current?.blur();
      }, 50);
    }
  }, [showAttachmentView]);

  // Handle tap outside to dismiss attachment modal
  const handleChatAreaPress = useCallback(() => {
    // Dismiss keyboard when tapping on chat area
    Keyboard.dismiss();

    // Close all open swipeables when tapping on chat area
    swipeableRowRef.current.forEach((swipeable) => {
      if (swipeable) {
        swipeable.close();
      }
    });

    if (showAttachmentView) {
      attachmentHeight.value = withTiming(0, { duration: 250 });
      setTimeout(() => {
        setShowAttachmentView(false);
        setAttachmentViewHeight(0);
      }, 250);
    }
  }, [showAttachmentView]);

  const renderComposer = (props: any) => {
    // Keep input fully active when recording, just make it transparent
    return (
      <TouchableOpacity
        activeOpacity={1}
        onPress={handleInputPress}
        style={{ flex: 1 }}
      >
        <TextInput
          {...props}
          ref={inputRef}
          style={[
            styles.textInput,
            {
              minHeight: 44,
              maxHeight: 100,
              backgroundColor: "transparent", // Always transparent background
              color: isRecording ? "transparent" : "#fff", // Hide text color when recording but keep input active
            },
            props.textInputStyle,
          ]}
          value={text}
          onChangeText={isRecording ? () => {} : handleTextChange} // Prevent text changes when recording but keep input active
          placeholderTextColor="#454545"
          placeholder={isRecording ? "" : "Type here"} // Hide placeholder when recording
          multiline
          scrollEnabled={true}
          showSoftInputOnFocus={!showAttachmentView}
          editable={true} // Always editable to keep focus
          onContentSizeChange={(e) => {
            // Prevent height reset - let GiftedChat handle it naturally
            if (props.onContentSizeChange) {
              props.onContentSizeChange(e);
            }
          }}
          onFocus={() => {
            // If attachment view is active, dismiss it completely without opening keyboard
            if (showAttachmentView) {
              // Immediately reset height and state
              attachmentHeight.value = 0;
              setAttachmentViewHeight(0);
              setShowAttachmentView(false);
              // Dismiss keyboard and blur input
              Keyboard.dismiss();
              setTimeout(() => {
                inputRef.current?.blur();
              }, 50);
              return;
            }
            if (showCustomView) {
              setShowCustomView(false);
            }
          }}
        />
      </TouchableOpacity>
    );
  };

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTransparent: Platform.OS === "ios",
      headerBlurEffect: Platform.OS === "ios" ? "dark" : undefined, // iOS native blur
      headerStyle:
        Platform.OS === "android"
          ? {
              backgroundColor: "#141414",
            }
          : {
              paddingVertical: 12,
            },
      headerTitleContainerStyle: {
        paddingVertical: Platform.OS === "ios" ? 8 : 0,
      },
      headerLeftContainerStyle: {
        paddingVertical: Platform.OS === "ios" ? 8 : 0,
        paddingLeft: Platform.OS === "ios" ? 0 : 4,
      },
      headerRightContainerStyle: {
        paddingVertical: Platform.OS === "ios" ? 8 : 0,
        paddingRight: Platform.OS === "ios" ? 0 : 4,
      },
      headerLeft: () => (
        <View className="flex-row items-center gap-x-2">
          <BackButton
            handlePress={() => router.back()}
            otherStyles="width: 10%"
          />
          <View className="flex-row gap-x-2 items-center">
            <Image
              source={{ uri: userData?.profile_image_url }}
              className="w-10 h-10 rounded-full"
            />
            <Typography
              size={20}
              numberOfLines={1}
              weight="700"
              style={{ color: Colors.white.dark, flexShrink: 1 }}
            >
              {getChatTitle()}
            </Typography>
            {chatType === "official" && (
              <Image
                source={Icons.verified}
                className="h-[18px] w-[18px] rounded-full ml-2"
              />
            )}
          </View>
        </View>
      ),
      headerTitle: "",
      headerRight: () => (
        <View className="">
          {/* Show call and menu icons for all chats except KudiCall AI and Official KudiCall */}
          {chatType !== "official" && chatType !== "ai" && (
            <View className="flex-row">
              <TouchableOpacity
                onPress={handleCallPress}
                className="flex-row justify-center items-center h-9 w-9 p-1.5 bg-gray-100 rounded-full mr-5"
              >
                <Ionicons
                  name="call-outline"
                  size={22}
                  color={Colors.white.light}
                />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  Keyboard.dismiss();
                  setVisible(true);
                  // Use ref to present the bottom sheet
                  setTimeout(() => {
                    if (bottomSheetRef.current) {
                      bottomSheetRef.current.present();
                    }
                  }, 50);
                }}
                className="flex-row justify-center items-center h-9 w-9 bg-gray-100 rounded-full"
              >
                <MaterialIcons
                  name="more-vert"
                  size={24}
                  color={Colors.white.light}
                />
              </TouchableOpacity>
            </View>
          )}
        </View>
      ),
    });
  }, [navigation, chatType]);

  // Animate icon transition when text changes or recording state changes
  useEffect(() => {
    const hasText = text.trim().length > 0;

    if (hasText || isRecording) {
      // Show send icon when there's text OR when recording - instant appearance
      sendIconScale.value = withTiming(1, { duration: 50 });
      sendIconOpacity.value = withTiming(1, { duration: 50 });

      // Hide attach icon quickly
      attachIconScale.value = withTiming(0, { duration: 50 });
      attachIconRotation.value = withTiming(90, { duration: 50 });
      attachIconOpacity.value = withTiming(0, { duration: 50 });
    } else {
      // Show attach icon
      attachIconScale.value = withTiming(1, { duration: 150 });
      attachIconRotation.value = withTiming(0, { duration: 150 });
      attachIconOpacity.value = withTiming(1, { duration: 150 });

      sendIconScale.value = withTiming(0, { duration: 150 });
      sendIconOpacity.value = withTiming(0, { duration: 150 });
    }
  }, [text, isRecording]);

  const sendIconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: sendIconScale.value }],
    opacity: sendIconOpacity.value,
  }));

  const renderSend = useCallback(
    (props: any) => {
      // Keep send icon visible if we're sending a message (prevents UI flicker)
      const hasText = text.trim().length > 0 || isSendingMessageRef.current;

      return (
        <View style={styles.sendContainer}>
          <TouchableOpacity
            onPress={async () => {
              if (isRecording) {
                // Stop recording and send audio
                const result = await stopRecording();
                if (result) {
                  await sendAudioMessage(result.uri, result.duration);
                }
              } else if (hasText && !isSending) {
                // Send text message - create message object and call onSend immediately
                // onSend will handle optimistic update
                const messageToSend: IMessage = {
                  _id: `temp - ${Date.now()} -${Math.random()} `, // Ensure unique ID
                  text: text.trim(),
                  createdAt: new Date(),
                  user: {
                    _id: currentUserId || "1",
                    name: "You",
                  },
                };
                // Call onSend immediately - it will update UI optimistically
                onSend([messageToSend]);
              } else if (!hasText) {
                // Start recording
                await startRecording();
              }
            }}
            onLongPress={async () => {
              // Long press to cancel recording
              if (isRecording) {
                await cancelRecording();
              }
            }}
            style={[
              styles.sendBtn,
              isSending && hasText && styles.sendBtnDisabled,
            ]}
            disabled={isSending && hasText}
            hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
            activeOpacity={0.7}
            delayPressIn={0}
            delayPressOut={0}
          >
            {hasText ? (
              <Animated.View style={[sendIconStyle, styles.sendIconWrapper]}>
                <SendIcon width={24} height={24} />
              </Animated.View>
            ) : isRecording ? (
              // Show send icon when recording (like WhatsApp)
              <Animated.View style={[sendIconStyle, styles.sendIconWrapper]}>
                <SendIcon width={24} height={24} />
              </Animated.View>
            ) : (
              <View style={{ marginBottom: -2 }}>
                <MicrophoneIcon color="#DADADA" />
              </View>
            )}
          </TouchableOpacity>
        </View>
      );
    },
    [
      text,
      isRecording,
      isSending,
      currentUserId,
      onSend,
      sendAudioMessage,
      startRecording,
      cancelRecording,
      stopRecording,
      sendIconStyle,
    ]
  );

  const inputAreaHeight = 150; // Approximate height of input area + attachment modal
  const { callActive } = useCall();
  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1 }}>
        {showAttachmentView && (
          <TouchableOpacity
            activeOpacity={1}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom:
                attachmentViewHeight > 0
                  ? attachmentViewHeight + inputAreaHeight
                  : inputAreaHeight,
              zIndex: 998,
            }}
            onPress={handleChatAreaPress}
          />
        )}
        <ImageBackground
          source={images.ChatBg}
          style={{
            flex: 1,

            paddingTop: callActive
              ? Platform.OS === "ios"
                ? 20
                : 0
              : Platform.OS === "ios"
                ? insets.top + 20
                : 20,
            paddingBottom: showAttachmentView ? 0 : insets.bottom,
          }}
          resizeMode="cover"
        >
          {/* 
            ONLY show loading spinner if:
            1. We're loading for the first time (isPending)
            2. We have NO cached messages (formattedMessages.length === 0)
            3. We have a conversationId
            This way, if cached messages exist, they show immediately without spinner
          */}
          {isLoadingMessages && conversationId && (
            <View
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                justifyContent: "center",
                alignItems: "center",
                zIndex: 1,
                backgroundColor: Colors.primary.main,
              }}
            >
              <ActivityIndicator size="large" color={Colors.white.main} />
              <Typography
                size={16}
                style={{ marginTop: 15, color: Colors.white.main }}
              >
                Loading messages...
              </Typography>
            </View>
          )}

          {/* Always show GiftedChat - it will display cached messages immediately */}

          <View style={{ flex: 1 }}>
            {/* WhatsApp-like background pattern */}

            <GiftedChat
              messages={Array.isArray(messages) ? messages : []}
              onSend={(msgs) => onSend(msgs)}
              user={{
                _id: currentUserId || "1", // Use real user ID
                name: "You",
              }}
              renderActions={renderActions}
              // renderAccessory={renderAccessory}
              renderBubble={renderBubble}
              renderInputToolbar={renderInputToolbar}
              renderComposer={renderComposer}
              renderSend={renderSend}
              renderMessage={renderMessage}
              renderAvatar={null}
              showAvatarForEveryMessage={false}
              minComposerHeight={44}
              maxComposerHeight={100}
              minInputToolbarHeight={60}
              renderChatFooter={() => {
                return (
                  <View>
                    {/* Typing Indicator Footer */}
                    {typingUsers.size > 0 && (
                      <View
                        style={{
                          paddingHorizontal: 16,
                          paddingVertical: 8,
                          alignItems: "flex-start",
                        }}
                      >
                        <Typography size={14} weight="400" color="#666">
                          {typingUsers.size === 1
                            ? "typing..."
                            : `${typingUsers.size} people are typing...`}
                        </Typography>
                      </View>
                    )}
                    {/* Editing Message Indicator */}
                    {editingMessage && (
                      <View
                        style={{
                          flexDirection: "row",
                          marginHorizontal: 16,
                          alignItems: "center",
                          justifyContent: "space-between",
                          backgroundColor: "#1288FC",
                          paddingHorizontal: 12,
                          paddingVertical: 10,
                          borderRadius: 12,
                          marginBottom: 8,
                        }}
                      >
                        <View
                          style={{
                            flexDirection: "row",
                            alignItems: "center",
                            flex: 1,
                          }}
                        >
                          <Ionicons
                            name="create-outline"
                            size={16}
                            color="#F7F7F7"
                            style={{ marginRight: 8 }}
                          />
                          <Typography
                            size={14}
                            weight="600"
                            style={{ color: "#F7F7F7" }}
                          >
                            Editing message
                          </Typography>
                          <Typography
                            size={12}
                            style={{
                              color: "#F7F7F7",
                              marginLeft: 8,
                              opacity: 0.8,
                            }}
                            numberOfLines={1}
                          >
                            {editingMessage.text &&
                            editingMessage.text.length > 30
                              ? editingMessage.text.substring(0, 30) + "..."
                              : editingMessage.text}
                          </Typography>
                        </View>
                        <TouchableOpacity
                          onPress={() => {
                            setEditingMessage(null);
                            setText("");
                          }}
                        >
                          <Ionicons name="close" size={20} color="#8F8F8F" />
                        </TouchableOpacity>
                      </View>
                    )}
                    {/* Reply Message Bar */}
                    {replyMessage &&
                      !editingMessage &&
                      (() => {
                        const isReplyFromCurrentUser =
                          String(replyMessage.user._id) ===
                          String(currentUserId);
                        return (
                          <ReplyMessageBar
                            message={replyMessage}
                            clearReply={() => setReplyMessage(null)}
                            isCurrentUser={isReplyFromCurrentUser}
                          />
                        );
                      })()}
                  </View>
                );
              }}
              // onPress={handleChatAreaPress}
              // listViewProps={
              //   {
              //     scrollEventThrottle: 16,
              //     maxToRenderPerBatch: 10,
              //     // windowSize: 10,
              //     initialNumToRender: 15,
              //     removeClippedSubviews: false, // Disable clipping to prevent messages from being cut off
              //     // Track scroll position to detect if user is viewing older messages
              //     onScroll: (event: any) => {
              //       const offset = event.nativeEvent.contentOffset.y;
              //       scrollOffsetRef.current = offset;
              //       // For inverted FlatList, offset > 50 means user is scrolled up (viewing older messages)
              //       // offset near 0 means user is at bottom (viewing newest messages)
              //       isScrolledToTopRef.current = offset > 50;
              //     },

              //     contentContainerStyle: {
              //       // Add horizontal padding to GiftedChat (like FlatList) so messages can swipe to edge
              //       paddingTop: 40, // No top padding - messages should start from top
              //       paddingBottom: 20,
              //       flexGrow: 1, // Allow content to grow and fill space
              //       // With inverted={true}, flex-end pushes messages to bottom when there are few
              //       // This makes messages appear at the bottom (like WhatsApp) instead of middle
              //       justifyContent: "flex-end",
              //     },
              //   } as any
              // }
              listViewProps={
                {
                  ref: setFlatListRef, // Connect to flatListRef for scroll control
                  scrollEventThrottle: 8, // Reduced from 16ms for faster response
                  maxToRenderPerBatch: 10,
                  initialNumToRender: 15,
                  removeClippedSubviews: false,

                  // Track scroll to show/hide scroll-to-bottom button
                  onScroll: (event: any) => {
                    const offset = event.nativeEvent.contentOffset.y;
                    scrollOffsetRef.current = offset;

                    // For inverted list: offset > 50 means user has scrolled up
                    const isScrolledUp = offset > 50; // Very low threshold for instant appearance

                    // Only update state if it changed to avoid unnecessary re-renders
                    if (isScrolledUp !== showScrollToBottom) {
                      console.log(
                        "Scroll button visibility changed:",
                        isScrolledUp
                      );
                      setShowScrollToBottom(isScrolledUp);
                    }
                  },

                  onScrollToIndexFailed: () => {}, // Prevent errors

                  contentContainerStyle: {
                    paddingTop: 40,
                    paddingBottom: 20,
                    flexGrow: 1,
                    justifyContent: "flex-end",
                  },
                } as any
              }
              renderDay={(props: any) => {
                if (!props.currentMessage || !props.currentMessage.createdAt) {
                  return null;
                }
                // Custom date header
                return (
                  <View style={{ marginTop: 16, marginBottom: 8 }}>
                    <DateSeparator
                      date={new Date(props.currentMessage.createdAt)}
                    />
                  </View>
                );
              }}
              messagesContainerStyle={{
                width: "100%",
                paddingLeft: 16,
              }}
              keyboardShouldPersistTaps="handled"
              isKeyboardInternallyHandled={true}
              bottomOffset={bottomOffset}
              inverted
              isLoadingEarlier={false && messages.length > 0} // Only show loading if we have messages (background refresh)
              isScrollToBottomEnabled={false} // Disabled - using custom button instead
            />

            {/* Custom Scroll-to-Bottom Button - Always rendered, visibility controlled by state */}
            {showScrollToBottom && (
              <Animated.View
                entering={FadeIn.duration(200)}
                exiting={FadeOut.duration(200)}
                style={[
                  styles.scrollToBottomContainer,
                  styles.scrollToBottomButton,
                ]}
              >
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => {
                    // Haptic feedback for better UX
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

                    console.log("Button tapped at:", Date.now());
                    console.log(
                      "flatListRef.current exists:",
                      !!flatListRef.current
                    );

                    // Scroll to bottom quickly by jumping to first message
                    if (flatListRef.current) {
                      try {
                        // For inverted list, index 0 = newest message at bottom
                        // scrollToIndex with animated: false for instant scroll
                        flatListRef.current.scrollToIndex({
                          index: 0,
                          animated: false, // Instant scroll for better UX
                          viewPosition: 0, // Position at top of viewport (bottom for inverted)
                        });
                        console.log("scrollToIndex called at:", Date.now());
                      } catch (error) {
                        console.log("scrollToIndex error:", error);
                        // Fallback to scrollToOffset if scrollToIndex fails
                        try {
                          flatListRef.current.scrollToOffset({
                            offset: 0,
                            animated: false, // Instant scroll for fallback too
                          });
                          console.log("scrollToOffset fallback called");
                        } catch (e) {
                          console.log("Scroll error:", e);
                        }
                      }
                    } else {
                      console.log("flatListRef is null - cannot scroll!");
                    }

                    // Hide button after a small delay to ensure scroll position updates
                    setTimeout(() => {
                      setShowScrollToBottom(false);
                    }, 100);
                  }}
                  style={{
                    width: 40,
                    height: 40,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <Ionicons
                    name="chevron-down"
                    size={24}
                    color={Colors.white.light}
                  />
                </TouchableOpacity>
              </Animated.View>
            )}
          </View>
        </ImageBackground>
      </View>

      <BottomSheetModal
        ref={bottomSheetRef}
        visible={visible}
        onClose={() => {
          setVisible(false);
          if (bottomSheetRef.current) {
            bottomSheetRef.current.close();
          }
        }}
        snapPoints={["45%"]}
      >
        {moreVerticalOptions && moreVerticalOptions?.length > 0 ? (
          moreVerticalOptions?.map((option, index) => {
            const islast = index === moreVerticalOptions.length - 1;
            return (
              <TouchableOpacity
                key={option.id}
                onPress={() => handleSelect(option)}
                style={{
                  paddingVertical: 12,
                  flexDirection: "row",
                  alignItems: "center",
                  columnGap: 10,
                  borderBottomWidth: islast ? 0 : 1, // Add border to all except last item
                  borderBottomColor: Colors.gray.light, // Ensure this color is defined
                }}
              >
                <View>{option.icon}</View>
                <Typography
                  size={16}
                  weight="500"
                  color={Colors.white.mediumLight}
                >
                  {option.label}
                </Typography>
              </TouchableOpacity>
            );
          })
        ) : (
          <View style={{ padding: 20 }}>
            <Typography size={16} color={Colors.white.mediumLight}>
              No options available
            </Typography>
          </View>
        )}
      </BottomSheetModal>

      {/* Image Viewer Modal */}
      {imageMessages.length > 0 && (
        <ImageView
          images={imageMessages}
          imageIndex={imageViewerIndex}
          visible={imageViewerVisible}
          onRequestClose={() => setImageViewerVisible(false)}
          swipeToCloseEnabled={true}
          doubleTapToZoomEnabled={true}
          presentationStyle="overFullScreen"
          backgroundColor="rgba(0, 0, 0, 1)"
        />
      )}

      {/* PDF Viewer Modal */}
      <PDFViewer
        visible={pdfViewerVisible}
        source={pdfViewerSource}
        fileName={pdfViewerFileName}
        onClose={() => setPdfViewerVisible(false)}
      />

      {/* Image Preview Modal (before sending) */}
      <ImagePreviewModal
        visible={showImagePreview}
        imageUri={previewImageUri}
        onSend={handleSendFromPreview}
        onCancel={handleCancelPreview}
      />

      {/* Message Options Modal */}
      {/* Message Options Modal - Only show for non-text messages */}
      {/* Text messages now use MessageDropdown with blur effect */}
      {selectedMessage &&
        (selectedMessage as any).type !== "text" &&
        (selectedMessage as any).messageData?.message_type !== "text" && (
          <MessageOptionsModal
            visible={showMessageOptions}
            onClose={() => {
              setShowMessageOptions(false);
              setSelectedMessage(null);
            }}
            messagePosition={messageOptionsPosition}
            isCurrentUser={
              String(selectedMessage.user._id) === String(currentUserId)
            }
            options={[
              {
                id: "reply",
                label: "Reply",
                icon: "arrow-undo",
                onPress: () => handleMessageOption("reply"),
              },
              {
                id: "forward",
                label: "Forward",
                icon: "send",
                onPress: () => handleMessageOption("forward"),
              },
              {
                id: "copy",
                label: "Copy",
                icon: "copy",
                onPress: () => handleMessageOption("copy"),
              },
              {
                id: "delete",
                label: "Delete",
                icon: "trash",
                onPress: () => handleMessageOption("delete"),
                color: "#FF3B30",
              },
            ]}
          />
        )}
    </View>
    // </View>
  );
}

interface Styles {
  container: ViewStyle;
  chatContainer: ViewStyle;
  customInputToolbarContainer: ViewStyle;
  customInputToolbarContainerRecording: ViewStyle;
  customInputWrapper: ViewStyle;
  customInputWrapperRecording: ViewStyle;
  hiddenToolbar: ViewStyle;
  sendContainer: ViewStyle;
  iconsContainer: ViewStyle;
  sendBtn: ViewStyle;
  sendBtnDisabled: ViewStyle;
  sendIconWrapper: ViewStyle;
  attachBtn: ViewStyle;
  actionsBtn: ViewStyle;
  accessoryContainer: ViewStyle;
  customViewContainer: ViewStyle;
  customKeyboard: ViewStyle;
  attachmentView: ViewStyle;
  optionsGrid: ViewStyle;
  emojiButton: ViewStyle;
  attachmentButton: ViewStyle;
  closeButton: ViewStyle;
  messageContainerLeft: ViewStyle;
  messageContainerRight: ViewStyle;
  bubbleLeft: ViewStyle;
  bubbleRight: ViewStyle;
  dateSeparatorContainer: ViewStyle;
  systemNotificationContainer: ViewStyle;
  messageWrapper: ViewStyle;
  scrollToBottomContainer: ViewStyle;
  scrollToBottomButton: ViewStyle;
  recordingOverlay: ViewStyle;
  recordingContainer: ViewStyle;
  recordingDuration: TextStyle;
  recordingDurationInline: TextStyle;
  pauseButton: ViewStyle;
  deleteButton: ViewStyle;
  recordingGradientOverlay: ViewStyle;
  recordingContentRow: ViewStyle;
  recordingTimer: TextStyle;
  recordingWaveContainer: ViewStyle;
  recordingBottomSection: ViewStyle;
  recordingControlButton: ViewStyle;
  recordingDeleteButton: ViewStyle;
  cancelButton: ViewStyle;
  cancelButtonText: TextStyle;
  textInput: TextStyle;
  customTitle: TextStyle;
  attachmentIcon: TextStyle;
  attachmentLabel: TextStyle;
  emoji: TextStyle;
  closeText: TextStyle;
  bubbleTextLeft: TextStyle;
  bubbleTextRight: TextStyle;
  swipeActionContainer: ViewStyle;
  swipeAction: ViewStyle;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#141414" },
  chatContainer: {
    flex: 1,
    backgroundColor: "#0A0A0A", // Darker background for chat area, different from wrapper
  },
  customInputToolbarContainer: {
    paddingBottom: Platform.OS === "ios" ? 8 : 0,
    paddingTop: 8,
    backgroundColor: "#141414",
    borderTopColor: "#333",
    borderRadius: 55,
    alignItems: "center",
    marginHorizontal: 8,
    marginBottom: 8,
  },
  customInputToolbarContainerRecording: {
    opacity: 0.3, // Reduce opacity of the entire container while keeping it functional
  },
  customInputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    position: "relative", // Allow absolute positioning of gradient overlay
  },
  customInputWrapperRecording: {
    // Additional styles when recording if needed
  },
  textInput: {
    backgroundColor: "transparent",
    borderRadius: 18,
    paddingHorizontal: 10,
    paddingTop: 12,
    paddingBottom: 12,
    fontSize: 16,
    color: "#fff",
    marginVertical: 4,
    textAlignVertical: "center",
    includeFontPadding: false,
  },
  hiddenToolbar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 0,
    opacity: 0,
  },
  sendContainer: { flexDirection: "row", alignItems: "center" },
  iconsContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  sendBtn: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#141414",
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    minHeight: 44,
    minWidth: 44,
  },
  sendIconWrapper: {
    width: 24,
    height: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  sendBtnDisabled: { opacity: 0.5 },
  attachBtn: {
    paddingHorizontal: 6,
    paddingVertical: 5,
    backgroundColor: "#141414",
    borderRadius: 20,
    marginLeft: 4,
    width: 36,
    height: 36,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  actionsBtn: {
    paddingHorizontal: 6,
    paddingVertical: 5,
    backgroundColor: "#141414",
    borderRadius: 20,
    marginRight: 4,
    minWidth: 36,
    minHeight: 36,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    zIndex: 10,
    elevation: Platform.OS === "android" ? 5 : 0,
  },
  accessoryContainer: {
    backgroundColor: "#141414",
    paddingTop: 30,
    overflow: "hidden",
    ...(Platform.OS === "android" && {
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
      elevation: 10,
      zIndex: 1000,
    }),
  },
  customViewContainer: {
    overflow: "hidden",
    backgroundColor: "#fff",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  customKeyboard: { backgroundColor: "#fff", padding: 16 },
  attachmentView: {
    backgroundColor: "#fff",
    padding: 16,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  customTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 16,
    color: "#333",
  },
  optionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    justifyContent: "space-between",
    marginBottom: 16,
  },
  emojiButton: {
    width: 60,
    height: 60,
    backgroundColor: "#f0f0f0",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  attachmentButton: {
    width: "30%",
    aspectRatio: 1,
    backgroundColor: "#f0f0f0",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  attachmentIcon: { fontSize: 32 },
  attachmentLabel: { fontSize: 14, color: "#333", marginTop: 4 },
  emoji: { fontSize: 32 },
  closeButton: {
    marginTop: "auto",
    backgroundColor: "#007AFF",
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  closeText: { color: "#fff", fontWeight: "600", fontSize: 16 },
  messageContainerLeft: {
    alignItems: "flex-start",
    marginLeft: 8,
    marginRight: 16,
  },
  messageContainerRight: {
    alignItems: "flex-end",
    marginLeft: 16,
    marginRight: 8,
  },
  bubbleLeft: {
    backgroundColor: "#333",
    borderRadius: 10,
    padding: 10,
    marginLeft: 8,
    marginRight: 16,
  },
  bubbleRight: {
    backgroundColor: Colors.primary.main,
    borderRadius: 10,
    padding: 10,
    marginLeft: 16,
    marginRight: 8,
  },
  bubbleTextLeft: {
    color: "#fff",
    fontSize: 16,
  },
  bubbleTextRight: {
    color: Colors.white.dark || "#F5F5F5",
    fontSize: 16,
  },
  dateSeparatorContainer: {
    alignItems: "center",
    marginVertical: 8,
  },
  systemNotificationContainer: {
    alignItems: "center",
    marginVertical: 4,
    marginHorizontal: 8,
  },
  scrollToBottomContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary.main || "#141414",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 10, // Increased elevation for Android
  },
  scrollToBottomButton: {
    position: "absolute",
    right: 16,
    bottom: 100,
    zIndex: 9999, // Very high z-index to appear above everything
    elevation: 10, // For Android
  },
  messageWrapper: {
    marginVertical: 4,
  },
  recordingOverlay: {
    position: "absolute",
    bottom: 100,
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 1000,
  },
  recordingContainer: {
    backgroundColor: Colors.primary.main || "#141414",
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 15,
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  recordingDuration: {
    color: Colors.white.light || "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    minWidth: 50,
  },
  recordingDurationInline: {
    color: Colors.white.light || "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    minWidth: 50,
  },
  pauseButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  deleteButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255, 59, 48, 0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  recordingGradientOverlay: {
    // marginHorizontal: 8,
    marginTop: 4,
    height: 160, // Increased height to extend beyond input and show buttons
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12, // Border radius of 12px
    justifyContent: "center",
  },
  recordingContentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginBottom: 12,
  },
  recordingTimer: {
    color: Colors.white.light,
    fontSize: 16,
    fontWeight: "600",
    minWidth: 50,
  },
  recordingWaveContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    height: 40,
  },
  recordingBottomSection: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 24,
  },
  recordingControlButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  recordingDeleteButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255, 59, 48, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  cancelButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 15,
    backgroundColor: "#FF3B30",
  },
  cancelButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  swipeActionContainer: {
    width: 120, // Increased width to position arrow far from message
    justifyContent: "center",
    alignItems: "flex-start",
    paddingLeft: 16, // Add padding to position arrow further left
    paddingRight: 0,
    marginLeft: 0,
    marginRight: 0,
  },
  swipeAction: {
    width: 32,
    height: "100%",
    justifyContent: "center",
    alignItems: "flex-start",
  },
}) as Styles;

export default ChatBoard;

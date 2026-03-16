import DateSeparator from "@/components/chats/DateSeparator";
import TopHeader from "@/components/ui/TopHeader";
import ImagePreviewModal from "@/components/chats/ImagePreviewModal";
import MapPreview from "@/components/chats/MapPreview";
import MessageOptionsModal from "@/components/chats/MessageOptionsModal";
import {
  getMessageStatus,
  normalizeReplyData,
  normalizeProductMessageDto,
  isImageMessage,
  isAudioMessage,
  isFileMessage,
  isLocationMessage,
  isContactMessage,
  isInstantProductMessage,
  isCustomProductMessage,
} from "@/utils/chat";
import ReplyMessageBar from "@/components/chats/ReplyMessageBar";
import SystemNotification from "@/components/chats/SystemNotification";
import ContactMessage from "@/components/chats/MessageType/ContactMessage";
import ImageMessage from "@/components/chats/MessageType/ImageMessage";
import ProductMessage from "@/components/chats/MessageType/ProductMessage";
import AudioMessage from "@/components/chats/MessageType/AudioMessage";
import TextMessage from "@/components/chats/MessageType/TextMessage";
import FileMessage from "@/components/chats/MessageType/FileMessage";
import LiveLocationMessage from "@/components/chats/MessageType/LiveLocationMessage";
import VideoMessage from "@/components/chats/MessageType/VideoMessage";
import StaticLocationMessage from "@/components/chats/MessageType/StaticLocationMessage";
import Typography from "@/components/formatting/Typography";
import AudioRecorderWave from "@/components/HomeSearchAnything/comps/AudioRecorder";
import { AttachIcon } from "@/components/icons/AttachIcon";
import { MicrophoneIcon } from "@/components/icons/Microphone";
import { SendIcon } from "@/components/icons/SendIcon";
import AttachModal from "@/components/modals/AttachModal";
import { DropdownOption } from "@/components/modals/DropdownMenu";
import type { StoreSubOption } from "@/components/modals/AttachModal";
import PDFViewer from "@/components/modals/PDFViewer";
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
import { ConversationDto, MessageDto } from "@/helpers/types/chats/chat.type";
import EventBus from "@/helpers/utils/eventBus";
import {
  useCreateChatRequest,
  useAddMessageToRequest,
  useGetMyPendingRequestFor,
  useGetRequestMessages,
  CreateChatRequestPayload,
} from "@/helpers/utils/chatRequestApi";
import { useAudioRecorder } from "@/hooks/chat/useAudioRecorder";
import useChatWebSocket from "@/hooks/chat/useChatWebSocket";
import useGetMessages from "@/hooks/chat/useGetMessages";
import useLiveKitChat from "@/hooks/chat/useLiveKitChat";
import useMarkMessagesAsRead from "@/hooks/chat/useMarkMessagesAsRead";
import useSendMessage from "@/hooks/chat/useSendMessage";
import useTypingIndicator from "@/hooks/chat/useTypingIndicator";
import useLocationSharing from "@/hooks/chat/useLocationSharing";
import useCallHandling from "@/hooks/chat/useCallHandling";
import useMessageActions from "@/hooks/chat/useMessageActions";
import useMediaPicker from "@/hooks/chat/useMediaPicker";
import useMessageSending from "@/hooks/chat/useMessageSending";
import useNewMessageHandler from "@/hooks/chat/useNewMessageHandler";
import { RootState } from "@/redux/store";
import { chatDB } from "@/services/database/chatDatabase";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useQueryClient } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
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
  ImageBackground,
  Keyboard,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { styles } from "@/styles/ChatBoard.styles";
import {
  Bubble,
  GiftedChat,
  IMessage,
  InputToolbar,
} from "react-native-gifted-chat";
import ImageView from "react-native-image-viewing";
import Animated, {
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSelector } from "react-redux";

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
    keywordId,
    storeCategoryId,
    conversationId: paramConversationId,
    scrollToMessageId,
  } = useLocalSearchParams();
  const userData = data ? JSON.parse(data as string) : null;

  // Detect if this is a keyword or category chat (before vendor accepts)
  // Note: useLocalSearchParams returns string | string[], so we need to handle both
  const chatTypeStr = Array.isArray(chatType) ? chatType[0] : chatType;
  const isKeywordChat = chatTypeStr === "keyword" || userData?.isKeyword === true;
  const isCategoryChat = chatTypeStr === "category" || userData?.isCategory === true;
  const isRequestChat = isKeywordChat || isCategoryChat; // Either keyword or category request

  // Keyword chat request state and hooks
  const [keywordRequestId, setKeywordRequestId] = useState<string | null>(null);
  const createChatRequestMutation = useCreateChatRequest();
  const addMessageToRequestMutation = useAddMessageToRequest();

  // Look up existing pending request for this keyword/category on mount
  const keywordIdStr = Array.isArray(keywordId) ? keywordId[0] : keywordId || null;
  const storeCategoryIdStr = Array.isArray(storeCategoryId) ? storeCategoryId[0] : storeCategoryId || null;
  const { data: existingPendingRequest } = useGetMyPendingRequestFor(
    isRequestChat ? keywordIdStr : null,
    isRequestChat ? storeCategoryIdStr : null
  );

  // When an existing pending request is found, set the keywordRequestId so messages load
  useEffect(() => {
    if (existingPendingRequest?.id && !keywordRequestId) {
      setKeywordRequestId(existingPendingRequest.id);
    }
  }, [existingPendingRequest, keywordRequestId]);

  // Fetch messages for existing pending request
  const { data: pendingRequestMessages = [] } = useGetRequestMessages(
    keywordRequestId || null
  );

  // State for conversation
  const [conversationId, setConversationId] = useState<string | null>(
    (paramConversationId as string) || null,
  );

  // Track received message IDs for deduplication
  const receivedMessageIdsRef = useRef<Set<string>>(new Set());
  const handleNewMessageRef = useRef<(payload: any) => void>(() => {});

  // Local messages state for optimistic updates
  const [messages, setMessages] = useState<IMessage[]>([]);
  const [text, setText] = useState("");
  const [replyMessage, setReplyMessage] = useState<IMessage | null>(null);
  const [editingMessage, setEditingMessage] = useState<IMessage | null>(null);
  const [, setSelectedContact] = useState<{
    user_id: string;
    name: string;
    phone?: string;
    profile_image_url?: string;
  } | null>(null);
  const swipeableRowRef = useRef<Map<string, any>>(new Map());
  // Location session management: Maps messageId → sessionId (created here so handleNewMessage can use it)
  const locationSessionMap = useRef<Map<string, string>>(new Map());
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
    null,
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
    [isRecording, isPaused],
  );

  // Message options modal state
  const [showMessageOptions, setShowMessageOptions] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<IMessage | null>(null);
  const [messageOptionsPosition] = useState({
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

  // Build dynamic store options based on user/store ownership
  const storeOptions = useMemo((): StoreSubOption[] => {
    const userHasStore = !!(storeInfo?.id || userInfo?.store_id);
    const resolvedStoreId = Array.isArray(storeId) ? storeId[0] : storeId;
    // Other has store: we're chatting with a store (storeId) OR the other user has store_id
    const otherHasStore = !!resolvedStoreId || !!(userData as any)?.store_id;
    const otherStoreId = resolvedStoreId || (userData as any)?.store_id;
    const otherStoreName =
      (userData as any)?.store_name || (userData as any)?.name || "Store";

    const options: StoreSubOption[] = [];

    if (userHasStore) {
      options.push({
        id: "instant_product",
        label: "Instant product",
        action: "instant_product",
      });
      options.push({
        id: "my_store",
        label: "My store",
        action: "my_store",
        imageUrl:
          storeInfo?.logo_image_url || storeInfo?.banner_image_url || null,
      });
    }

    if (otherHasStore && otherStoreId) {
      options.push({
        id: "other_store",
        label: otherStoreName,
        action: "other_store",
        imageUrl: userData?.profile_image_url || userData?.featured_image
      });
    }

    if (!userHasStore) {
      options.push({
        id: "create_store",
        label: "Create store",
        action: "create_store",
      });
    }

    return options;
  }, [
    storeInfo?.id,
    storeInfo?.logo_image_url,
    storeInfo?.banner_image_url,
    userInfo?.store_id,
    storeId,
    userData,
  ]);

  const handleStoreOptionSelect = useCallback(
    (option: StoreSubOption) => {
      switch (option.action) {
        case "instant_product":
          router.push({
            pathname: "/(product)/InstantProduct",
            params: {
              title: "Add product",
              source: "chat",
              conversationId: conversationId || undefined,
              recipientId: (Array.isArray(recipientId) ? recipientId[0] : recipientId) || undefined,
              storeId: storeInfo?.id || undefined,
            },
          });
          break;
        case "my_store":
          router.push({
            pathname: "/(account)/VendorsProfile",
            params: {
              source: "chat",
              chatConversationId: conversationId || "",
              chatRecipientId: (Array.isArray(recipientId) ? recipientId[0] : recipientId) || "",
              chatStoreId: storeInfo?.id || "",
            },
          });
          break;
        case "other_store": {
          const resolvedStoreId = Array.isArray(storeId) ? storeId[0] : storeId;
          const targetStoreId = resolvedStoreId || (userData as any)?.store_id;
          const vendorData = userData || { id: targetStoreId };
          if (targetStoreId) {
            router.push({
              pathname: "/(call)/UsersProfile",
              params: {
                vendor: JSON.stringify(vendorData),
                id: targetStoreId,
                source: "chat",
                chatConversationId: conversationId || "",
                chatRecipientId: (Array.isArray(recipientId) ? recipientId[0] : recipientId) || "",
                chatStoreId: targetStoreId,
              },
            });
          }
          break;
        }
        case "create_store":
          router.push("/(account)/CreateStore");
          break;
      }
    },
    [conversationId, recipientId, storeId, userData]
  );

  // Call handling hook
  const { handleCallPress } = useCallHandling({
    chatType,
    storeId,
    recipientId,
    chatId,
    userInfo,
    storeInfo,
    userData,
  });

  // Message actions hook
  const {
    handleReplyToMessage,
    handleDeleteMessage,
    handleForwardMessage,
    handleMessageLongPress,
    handleMessageOption,
    getMenuItems,
  } = useMessageActions({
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
  });

  const convertedMessages = useMemo(() => {
    if (!apiMessages || apiMessages.length === 0) {
      return [];
    }

    return apiMessages.map((rawMsg: MessageDto) => {
      const msg = normalizeProductMessageDto({ ...rawMsg });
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
        } catch (error) {
          console.warn(
            "⚠️ [REPLY PARSE] Failed to parse reply_to_data:",
            error,
          );
        }
      }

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

      return messageResult;
    }) as IMessage[];
  }, [apiMessages, currentUserId]);

  // Collect all image messages for the image viewer gallery
  const imageMessages = useMemo(() => {
    const seenUris = new Set<string>();
    return messages
      .filter((msg) => {
        const extMsg = msg as any;
        const msgType = extMsg.type || extMsg.messageData?.message_type;
        return (
          msgType === "image" &&
          (extMsg.image ||
            extMsg.data?.file_url ||
            extMsg.messageData?.file_url)
        );
      })
      .map((msg) => {
        const extMsg = msg as any;
        const imageUrl =
          extMsg.image || extMsg.data?.file_url || extMsg.messageData?.file_url;
        return {
          uri: imageUrl || "",
        };
      })
      .filter((img) => {
        // Deduplicate by URI to prevent "two children with same key" error
        if (seenUris.has(img.uri)) {
          return false;
        }
        seenUris.add(img.uri);
        return true;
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
        String(m._id).startsWith("temp-"),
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
                new Date(tempMsg.createdAt).getTime(),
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
                new Date(prevMsg.createdAt).getTime(),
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
  }, [convertedMessages, apiMessages]);



  // Scroll to specific message when scrollToMessageId is provided (from "Show in chat" feature)
  const hasScrolledToMessageRef = useRef<string | null>(null);
  useEffect(() => {
    // Only scroll if we have a scrollToMessageId, messages are loaded, and we haven't scrolled yet
    if (
      !scrollToMessageId ||
      messages.length === 0 ||
      hasScrolledToMessageRef.current === scrollToMessageId
    ) {
      return;
    }

    // Find the message index
    const messageIndex = messages.findIndex((m) => {
      const id = typeof m._id === "string" ? m._id : String(m._id);
      return id === scrollToMessageId;
    });

    if (messageIndex >= 0 && flatListRef.current) {
      // Mark that we've scrolled to this message
      hasScrolledToMessageRef.current = scrollToMessageId as string;

      // Give time for the list to render properly
      setTimeout(() => {
        try {
          flatListRef.current?.scrollToIndex({
            index: messageIndex,
            animated: true,
            viewPosition: 0.5, // Center the message on screen
          });
        } catch (error) {
          console.error("❌ Failed to scroll to message:", error);
          // Fallback: try scrollToOffset
          try {
            flatListRef.current?.scrollToOffset({
              offset: messageIndex * 100, // Estimate average message height
              animated: true,
            });
          } catch (fallbackError) {
            console.error("❌ Fallback scroll also failed:", fallbackError);
          }
        }
      }, 500); // Wait for messages to render
    }
  }, [scrollToMessageId, messages]);

  // Invalidate conversations API whenever ChatBoard mounts/comes into focus
  useFocusEffect(
    React.useCallback(() => {
      // Emit event that this conversation is now open (so Chat.tsx knows not to increment unread_count)
      if (conversationId) {
        EventBus.emit("conversation_opened", {
          conversation_id: conversationId,
        });
      }

      // Invalidate conversations query to refetch fresh data
      queryClient.invalidateQueries({ queryKey: ["conversations"] });

      // Cleanup: emit conversation_closed when screen loses focus
      return () => {
        if (conversationId) {
          EventBus.emit("conversation_closed", {
            conversation_id: conversationId,
          });
        }
      };
    }, [queryClient, conversationId]),
  );

  useEffect(() => {
    if (conversationId) {
      receivedMessageIdsRef.current.clear();
      // Refetch messages when conversationId changes to ensure we have the latest
      refetchMessages();
    }
  }, [conversationId, refetchMessages]);

  // Mark messages as read when conversation opens (like WhatsApp)
  useEffect(() => {
    if (conversationId && currentUserId) {
      // 1. Reset unread count in SQLite immediately (frontend-first)
      const resetUnreadInDB = async () => {
        try {
          await chatDB.initialize();
          await chatDB.resetUnreadCount(conversationId, currentUserId);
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
        },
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

      // Only call API if there are unread messages
      if (unreadMessageIds.length > 0) {
        markAsRead({
          conversationId: conversationId,
          messageIds: unreadMessageIds,
        }).catch((error) => {
          console.error("❌ Failed to mark messages as read:", error);
          // Silently fail - unread count already reset in frontend
        });
      }
    }
  }, [conversationId, currentUserId, markAsRead, queryClient, messages]);

  // Listen for messages_read WebSocket event to update read status
  useEffect(() => {
    const handleMessagesRead = async (data: {
      conversation_id: string;
      message_ids: string[];
      read_by: string;
      timestamp: string;
    }) => {
      // Only update if this is our conversation
      if (data.conversation_id !== conversationId) {
        return;
      }

      // Update SQLite database
      try {
        await chatDB.initialize();
        for (const messageId of data.message_ids || []) {
          await chatDB.markMessageAsRead(messageId, data.timestamp);
        }
      } catch (error) {
        console.error("❌ [ChatBoard] Failed to update SQLite:", error);
      }

      // Update messages in state (only if they exist)
      setMessages((prev) => {
        const updated = prev.map((msg) => {
          const msgId = String(msg._id);
          const msgDataId = (msg as any).messageData?.id;

          // Check BOTH _id and messageData.id (for temp messages that have real IDs in messageData)
          const isMatch =
            data.message_ids?.includes(msgId) ||
            (msgDataId && data.message_ids?.includes(String(msgDataId)));

          if (isMatch) {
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

        return updated;
      });
    };

    EventBus.on("messages_read", handleMessagesRead);

    return () => {
      EventBus.off("messages_read", handleMessagesRead);
    };
  }, [conversationId]);

  const bottomOffset = useMemo(() => {
    if (showAttachmentView && attachmentViewHeight > 0 && !isKeyboardVisible) {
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
  const sendIconOpacity = useSharedValue(0);
  const [visible, setVisible] = useState(false);
  const bottomSheetRef = useRef<BottomSheetModalRef>(null);

  // Media picker functions are handled by useMediaPicker hook

  const getChatTitle = useCallback(() => {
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
  }, [chatType, recipientName, userData?.name, userData?.store_name]);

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
      },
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
      },
    );
    return () => {
      show.remove();
      hide.remove();
    };
  }, [showAttachmentView, keyboardHeight, attachmentHeight, customViewHeight]);

  // Handle new messages from WebSocket or LiveKit
  const { handleNewMessage } = useNewMessageHandler({
    conversationId,
    setConversationId,
    currentUserId,
    messages,
    setMessages,
    receivedMessageIdsRef,
    locationSessionMap,
    refetchMessages,
  });

  // WebSocket hook for global notifications
  useChatWebSocket({
    onChatMessageReceived: handleNewMessage,
  });

  // Keep ref updated so useFocusEffect can call it when consuming pending instant product
  useEffect(() => {
    handleNewMessageRef.current = handleNewMessage;
  }, [handleNewMessage]);

  // When current user sends a product message (from cart or store), add to chat immediately
  useEffect(() => {
    const handler = (payload: any) => {
      if (payload?.conversation_id && payload.conversation_id === conversationId) {
        handleNewMessage(payload);
      }
    };
    EventBus.on("product_message_sent", handler);
    return () => EventBus.off("product_message_sent", handler);
  }, [conversationId, handleNewMessage]);

  // Navigate to product detail when receiver taps "View"
  const handleViewProduct = useCallback((product: any) => {
    const productId = product?.id || product?.product_id;
    const resolvedStoreId = Array.isArray(storeId) ? storeId[0] : storeId;
    const storeName = (userData as any)?.store_name || (userData as any)?.name || "Store";
    const storeImage = (userData as any)?.logo_image_url || (userData as any)?.profile_image_url || (userData as any)?.banner_image_url || "";

    // Build a product object matching VendorProfileProductView's expected format
    const productParam = {
      product: {
        id: productId,
        product_name: product?.product_name || "Product",
        price: product?.price,
        description: product?.product_description || "",
        category_name: product?.category_name || "",
      },
      images: product?.image_url ? [{ url: product.image_url }] : [],
    };

    router.push({
      pathname: "/(call)/VendorProfileProductView",
      params: {
        id: productId || "",
        product: JSON.stringify(productParam),
        storeName,
        storeImage,
        ...(conversationId ? { chatConversationId: conversationId } : {}),
        ...(recipientId ? { chatRecipientId: Array.isArray(recipientId) ? recipientId[0] : recipientId } : {}),
        ...(resolvedStoreId ? { chatStoreId: resolvedStoreId } : {}),
      },
    } as any);
  }, [storeId, userData, conversationId, recipientId]);

  // Handle message edited events from WebSocket
  useEffect(() => {
    const handleMessageEdited = (data: any) => {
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
          }),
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
          }),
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

  // Location sharing hook
  const { stopLocationSharing } = useLocationSharing({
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
  });

  // Track if we've sent typing: true for current typing session
  const hasSentTypingRef = useRef(false);

  // Message sending hook
  const {
    onSend,
    sendFileMessage,
    sendAudioMessage,
    handleSendContact,
    handleSendFromPreview,
    handleCancelPreview,
  } = useMessageSending({
    currentUserId,
    recipientId,
    storeId,
    chatId,
    conversationId,
    setConversationId,
    userInfo,
    userData,
    recipientName,
    messages,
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
  });

  // Handle keyword/category chat message sending (chat requests)
  const handleRequestChatSend = useCallback(
    async (newMessages: IMessage[] = []) => {
      console.log("🔑 handleRequestChatSend called!", { isKeywordChat, isCategoryChat, isRequestChat, newMessages: newMessages.length });
      
      if (!newMessages.length || !currentUserId) {
        console.warn("⚠️ Cannot send: no messages or user ID");
        return;
      }

      const messageText = newMessages[0].text?.trim();
      if (!messageText) {
        console.warn("⚠️ Cannot send: empty message");
        return;
      }

      // Optimistically add the message to the screen immediately
      const optimisticMessage: IMessage = {
        _id: `temp-req-${Date.now()}`,
        text: messageText,
        createdAt: new Date(),
        user: {
          _id: currentUserId,
          name: "You",
        },
        sent: true,
        received: false,
        pending: true,
      } as IMessage;

      setMessages((prev) =>
        GiftedChat.append(prev, [optimisticMessage])
      );

      // Clear the input field
      setText("");

      try {
        if (keywordRequestId) {
          // Request already exists — add message to it
          await addMessageToRequestMutation.mutateAsync({
            requestId: keywordRequestId,
            payload: { message_text: messageText },
          });
        } else {
          // No existing request — create a new one
          const keywordIdStr = Array.isArray(keywordId) ? keywordId[0] : keywordId;
          const storeCategoryIdStr = Array.isArray(storeCategoryId) ? storeCategoryId[0] : storeCategoryId;
          const payload: CreateChatRequestPayload = {
            message_text: messageText,
            ...(chatType === "category" && storeCategoryIdStr ? { store_category_id: Number(storeCategoryIdStr) } : {}),
            ...(chatType === "keyword" && keywordIdStr ? { keyword_id: keywordIdStr } : {}),
          };
          const result = await createChatRequestMutation.mutateAsync(payload);
          console.log(result, keywordRequestId);
          setKeywordRequestId(result.id);
        }
      } catch (error) {
        console.error("❌ Failed to send request message:", error);
        // Remove optimistic message on failure
        setMessages((prev) =>
          prev.filter((m) => String(m._id) !== String(optimisticMessage._id))
        );
      }
    },
    [
      currentUserId,
      keywordRequestId,
      keywordId,
      storeCategoryId,
      chatType,
      isKeywordChat,
      isCategoryChat,
      isRequestChat,
      createChatRequestMutation,
      addMessageToRequestMutation,
    ]
  );

  // Sync pending request messages from API into GiftedChat messages state
  useEffect(() => {
    if (!pendingRequestMessages || pendingRequestMessages.length === 0 || !currentUserId) {
      return;
    }

    // Convert KeywordChatRequestMessageDto[] to IMessage[]
    const converted: IMessage[] = pendingRequestMessages.map((msg) => ({
      _id: msg.id,
      text: msg.message_text || "",
      createdAt: new Date(msg.created_at),
      user: {
        _id: currentUserId,
        name: "You",
      },
      sent: true,
      received: false,
      ...(msg.message_type === "image" && msg.file_url ? { image: msg.file_url } : {}),
      ...(msg.file_url ? { data: { file_url: msg.file_url, file_name: msg.file_name } } : {}),
    } as IMessage));

    setMessages((prev) => {
      const messageMap = new Map<string, IMessage>();

      // Add existing messages (preserve any non-request messages)
      prev.forEach((m) => {
        const id = String(m._id);
        messageMap.set(id, m);
      });

      // Add/replace with API messages (these are the source of truth)
      converted.forEach((m) => {
        messageMap.set(String(m._id), m);
      });

      // Remove temp request messages that now have real equivalents
      const tempReqIds = Array.from(messageMap.keys()).filter((id) => id.startsWith("temp-req-"));
      tempReqIds.forEach((tempId) => {
        const tempMsg = messageMap.get(tempId);
        if (!tempMsg) return;
        // Check if a real message with same text exists
        const hasReal = converted.some(
          (m) => m.text === tempMsg.text && Math.abs(
            new Date(m.createdAt).getTime() - new Date(tempMsg.createdAt).getTime()
          ) < 10000
        );
        if (hasReal) {
          messageMap.delete(tempId);
        }
      });

      // Sort newest first (GiftedChat expects this order)
      const sorted = Array.from(messageMap.values()).sort((a, b) => {
        const timeA = a.createdAt instanceof Date ? a.createdAt.getTime() : new Date(a.createdAt).getTime();
        const timeB = b.createdAt instanceof Date ? b.createdAt.getTime() : new Date(b.createdAt).getTime();
        return timeB - timeA;
      });

      return sorted;
    });
  }, [pendingRequestMessages, currentUserId])
  // watch for data to see if it is keyword or category so we can set the keywordRequestId
  const isUuid = (id: string) => {
    return /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(id);
  }
  
  useEffect(() => {
    if (data) {
      console.log(data);
      const info = JSON.parse(data as string);
      if ((info.store_category_id || info.keyword_id) && info.status && isUuid(info.id)) setKeywordRequestId(info.id);
    }
  }, [data])

  // Use request chat handler (keyword/category) or regular handler based on chat type
  const handleSend = isRequestChat ? handleRequestChatSend : onSend;

  // Media picker hook
  const { handleAttachSelect, toggleAttachmentView } = useMediaPicker({
    setShowAttachmentView,
    setAttachmentViewHeight,
    setShowImagePreview,
    setPreviewImageUri,
    setPreviewImageMimeType,
    setPreviewImageFileName,
    setShowCustomView,
    attachmentHeight,
    showAttachmentView,
    keyboardHeight,
    sendFileMessage,
    data: typeof data === "string" ? data : undefined,
    userData,
  });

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
    [sendTyping, conversationId],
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

  // Message sending is handled by useMessageSending hook
  // Media picker functions (toggleAttachmentView, openCamera, etc.) are handled by useMediaPicker hook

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
            storeOptions={storeOptions}
            onStoreOptionSelect={(option) => {
              handleStoreOptionSelect(option);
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

  // Message actions are handled by useMessageActions hook
  // Message sending is handled by useMessageSending hook (onSend, sendFileMessage, sendAudioMessage, handleSendContact)

  // Listen for contact selected events from DefaultCall (contact sharing)
  useEffect(() => {
    const handleContactSelected = (data: { contact: any }) => {
      if (!data?.contact) return;
      setSelectedContact(data.contact);
      handleSendContact(data.contact);
    };

    EventBus.on("contact_selected", handleContactSelected);
    return () => {
      EventBus.off("contact_selected", handleContactSelected);
    };
  }, [handleSendContact]);

  // Location sharing is now handled by useLocationSharing hook

  // Handle message layout measurement - use onLayout event data
  const handleMessageLayout = useCallback((messageId: string, event: any) => {
    const { x, y, width, height } = event.nativeEvent.layout;
    messageLayoutsRef.current.set(messageId, { x, y, width, height });
  }, []);

  const renderBubble = (props: any) => {
    const { currentMessage } = props;
    // Compare with actual current user ID
    const isCurrentUser =
      String(currentMessage.user._id) === String(currentUserId);
    // Determine if message is read (same pattern as AudioPlayer)

    // For audio and image messages, return null here - they're handled in renderMessage
    if (isAudioMessage(currentMessage) || isImageMessage(currentMessage)) {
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
        return <VideoMessage props={props} videoUrl={videoUrl} />;
      }
    }
    if (isFileMessage(currentMessage)) {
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

  const renderMessage = (props: any) => {
    const { currentMessage } = props;
    // Compare with actual current user ID
    const isCurrentUser =
      String(currentMessage.user._id) === String(currentUserId);
    const isSystemMessage = currentMessage.type === "system";
    // Get message status for checkmark display
    const messageStatus = isCurrentUser
      ? getMessageStatus(currentMessage)
      : null;

    // Create animation values for this message
    const messageId = String(currentMessage._id);
    const isNewMessage = !animatedMessageIds.current.has(messageId);

    // Mark message as animated on first render
    if (isNewMessage) {
      animatedMessageIds.current.add(messageId);
    }

    // Use entering animation for new messages (no hooks needed)
    const enteringAnimation = isNewMessage
      ? FadeIn.duration(80).withInitialValues({
          opacity: 0,
          transform: [{ translateY: 10 }, { scale: 0.95 }],
        })
      : undefined;

    // Render system messages without swipe
    if (isSystemMessage) {
      return (
        <Animated.View key={currentMessage._id} entering={enteringAnimation}>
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
    if (isContactMessage(currentMessage)) {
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
        return <></>;
      }

      return (
        <ContactMessage
          currentMessage={currentMessage}
          isCurrentUser={isCurrentUser}
          messageId={messageId}
          messageStatus={messageStatus}
          enteringAnimation={enteringAnimation}
          menuItems={getMenuItems(currentMessage, isCurrentUser)}
          isDropdownOpen={activeDropdownMessageId === messageId}
          contactData={contactData}
          onLongPress={handleMessageLongPress}
          onLayout={handleMessageLayout}
          onSwipeReply={setReplyMessage}
          onSwipeableClose={(id) => swipeableRowRef.current.delete(id)}
          onDropdownClose={() => setActiveDropdownMessageId(null)}
          updateRowRef={updateRowRef}
          messageLayout={messageLayoutsRef.current.get(messageId)}
          swipeableRowRef={swipeableRowRef}
        />
      );
    }

    // Handle custom product messages (cart_product or shared_product)
    if (isCustomProductMessage(currentMessage)) {
      const instantProduct =
        (currentMessage as any).messageData?.instant_product ?? null;
      if (instantProduct && instantProduct.product_name) {
        const eventType = (currentMessage as any).messageData?.custom_event_type;
        const productVariant = eventType === "cart_product" ? "cart_added" as const : "vendor_sent" as const;
        return (
          <ProductMessage
            currentMessage={currentMessage}
            isCurrentUser={isCurrentUser}
            messageId={messageId}
            messageStatus={messageStatus}
            enteringAnimation={enteringAnimation}
            menuItems={getMenuItems(currentMessage, isCurrentUser)}
            isDropdownOpen={activeDropdownMessageId === messageId}
            instantProduct={instantProduct}
            variant={productVariant}
            recipientName={userData?.name ?? userData?.store_name ?? undefined}
            recipientAvatar={userData?.profile_image_url ?? (userData as any)?.logo_image_url ?? (userData as any)?.banner_image_url ?? undefined}
            onViewProduct={handleViewProduct}
            onLongPress={handleMessageLongPress}
            onLayout={handleMessageLayout}
            onSwipeReply={setReplyMessage}
            onSwipeableClose={(id) => swipeableRowRef.current.delete(id)}
            onDropdownClose={() => setActiveDropdownMessageId(null)}
            updateRowRef={updateRowRef}
            messageLayout={messageLayoutsRef.current.get(messageId)}
            swipeableRowRef={swipeableRowRef}
          />
        );
      }
    }

    // Handle instant product messages (vendor sent to customer or cart added)
    if (isInstantProductMessage(currentMessage)) {
      const instantProduct =
        (currentMessage as any).messageData?.instant_product ?? null;
      if (!instantProduct || !instantProduct.product_name) {
        return <></>;
      }
      const productVariant = instantProduct.quantity != null && Number(instantProduct.quantity) > 0
        ? "cart_added" as const
        : "vendor_sent" as const;
      return (
        <ProductMessage
          currentMessage={currentMessage}
          isCurrentUser={isCurrentUser}
          messageId={messageId}
          messageStatus={messageStatus}
          enteringAnimation={enteringAnimation}
          menuItems={getMenuItems(currentMessage, isCurrentUser)}
          isDropdownOpen={activeDropdownMessageId === messageId}
          instantProduct={instantProduct}
          variant={productVariant}
          recipientName={userData?.name ?? userData?.store_name ?? undefined}
          recipientAvatar={userData?.profile_image_url ?? (userData as any)?.logo_image_url ?? (userData as any)?.banner_image_url ?? undefined}
          onViewProduct={handleViewProduct}
          onLongPress={handleMessageLongPress}
          onLayout={handleMessageLayout}
          onSwipeReply={setReplyMessage}
          onSwipeableClose={(id) => swipeableRowRef.current.delete(id)}
          onDropdownClose={() => setActiveDropdownMessageId(null)}
          updateRowRef={updateRowRef}
          messageLayout={messageLayoutsRef.current.get(messageId)}
          swipeableRowRef={swipeableRowRef}
        />
      );
    }

    // Handle live location messages - render with map preview
    if (isLocationMessage(currentMessage)) {
      const locationData = (() => {
        try {
          const msgText = (currentMessage as any).messageData?.message_text;
          return msgText ? JSON.parse(msgText) : null;
        } catch {
          return null;
        }
      })();

      if (!locationData) {
        return <></>;
      }

      // If latitude/longitude are null or undefined, don't render the map yet
      if (locationData.latitude == null || locationData.longitude == null) {
        return <></>;
      }

      return (
        <LiveLocationMessage
          currentMessage={currentMessage}
          isCurrentUser={isCurrentUser}
          messageId={messageId}
          messageStatus={messageStatus}
          enteringAnimation={enteringAnimation}
          menuItems={getMenuItems(currentMessage, isCurrentUser)}
          isDropdownOpen={activeDropdownMessageId === messageId}
          locationData={locationData}
          userInfo={userInfo}
          userData={userData}
          onLongPress={handleMessageLongPress}
          onLayout={handleMessageLayout}
          onSwipeReply={setReplyMessage}
          onSwipeableClose={(id) => swipeableRowRef.current.delete(id)}
          onDropdownClose={() => setActiveDropdownMessageId(null)}
          onStopSharing={stopLocationSharing}
          updateRowRef={updateRowRef}
          messageLayout={messageLayoutsRef.current.get(messageId)}
          swipeableRowRef={swipeableRowRef}
        />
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
      return (
        <StaticLocationMessage
          currentMessage={currentMessage}
          isCurrentUser={isCurrentUser}
          messageId={messageId}
          messageStatus={messageStatus}
          enteringAnimation={enteringAnimation}
          menuItems={getMenuItems(currentMessage, isCurrentUser)}
          isDropdownOpen={activeDropdownMessageId === messageId}
          staticLocationData={staticLocationData}
          userInfo={userInfo}
          userData={userData}
          onLongPress={handleMessageLongPress}
          onLayout={handleMessageLayout}
          onSwipeReply={setReplyMessage}
          onSwipeableClose={(id) => swipeableRowRef.current.delete(id)}
          onDropdownClose={() => setActiveDropdownMessageId(null)}
          updateRowRef={updateRowRef}
          messageLayout={messageLayoutsRef.current.get(messageId)}
          swipeableRowRef={swipeableRowRef}
        />
      );
    }

    // Handle audio messages - render with swipeable
    if (
      currentMessage.type === "audio" ||
      (currentMessage as any).messageData?.message_type === "audio"
    ) {
      return (
        <AudioMessage
          currentMessage={currentMessage}
          isCurrentUser={isCurrentUser}
          messageId={messageId}
          messageStatus={messageStatus}
          enteringAnimation={enteringAnimation}
          currentUserId={currentUserId}
          insets={insets}
          messages={messages}
          flatListRef={flatListRef}
          onSwipeReply={setReplyMessage}
          onSwipeableClose={(id) => swipeableRowRef.current.delete(id)}
          onLayout={handleMessageLayout}
          onReply={handleReplyToMessage}
          onForward={handleForwardMessage}
          onDelete={handleDeleteMessage}
          updateRowRef={updateRowRef}
          swipeableRowRef={swipeableRowRef}
          onDownloadComplete={(msgId, localPath) => {
            setMessages((prev) => {
              return prev.map((msg) => {
                const id =
                  typeof msg._id === "string" ? msg._id : String(msg._id);
                if (id === msgId) {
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
      );
    }

    // Handle image messages - render with swipeable
    if (currentMessage.type === "image") {
      const imageUrl =
        currentMessage.image ||
        currentMessage.data?.file_url ||
        (currentMessage as any).messageData?.file_url;
      if (imageUrl) {
        return (
          <ImageMessage
            currentMessage={currentMessage}
            isCurrentUser={isCurrentUser}
            messageId={messageId}
            messageStatus={messageStatus}
            enteringAnimation={enteringAnimation}
            menuItems={getMenuItems(currentMessage, isCurrentUser)}
            isDropdownOpen={activeDropdownMessageId === messageId}
            imageUrl={imageUrl}
            imageMessages={imageMessages}
            onLongPress={handleMessageLongPress}
            onLayout={handleMessageLayout}
            onSwipeReply={setReplyMessage}
            onSwipeableClose={(id) => swipeableRowRef.current.delete(id)}
            onDropdownClose={() => setActiveDropdownMessageId(null)}
            onImagePress={(index) => {
              setImageViewerIndex(index);
              setImageViewerVisible(true);
            }}
            updateRowRef={updateRowRef}
            messageLayout={messageLayoutsRef.current.get(messageId)}
            swipeableRowRef={swipeableRowRef}
          />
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

      return (
        <FileMessage
          currentMessage={currentMessage}
          isCurrentUser={isCurrentUser}
          messageId={messageId}
          messageStatus={messageStatus}
          enteringAnimation={enteringAnimation}
          menuItems={getMenuItems(currentMessage, isCurrentUser)}
          isDropdownOpen={activeDropdownMessageId === messageId}
          fileUrl={fileUrl}
          fileName={fileName}
          mimeType={mimeType}
          onLongPress={handleMessageLongPress}
          onLayout={handleMessageLayout}
          onSwipeReply={setReplyMessage}
          onSwipeableClose={(id) => swipeableRowRef.current.delete(id)}
          onDropdownClose={() => setActiveDropdownMessageId(null)}
          onPdfOpen={(url, name) => {
            setPdfViewerSource(url);
            setPdfViewerFileName(name);
            setPdfViewerVisible(true);
          }}
          updateRowRef={updateRowRef}
          messageLayout={messageLayoutsRef.current.get(messageId)}
          swipeableRowRef={swipeableRowRef}
        />
      );
    }
    return (
      <TextMessage
        currentMessage={currentMessage}
        isCurrentUser={isCurrentUser}
        messageId={messageId}
        enteringAnimation={enteringAnimation}
        menuItems={getMenuItems(currentMessage, isCurrentUser)}
        isDropdownOpen={activeDropdownMessageId === messageId}
        currentUserId={currentUserId}
        onLongPress={handleMessageLongPress}
        onSwipeReply={setReplyMessage}
        onSwipeableClose={(id) => swipeableRowRef.current.delete(id)}
        onDropdownClose={() => setActiveDropdownMessageId(null)}
        updateRowRef={updateRowRef}
        messageLayout={messageLayoutsRef.current.get(messageId)}
        messageLayoutsRef={messageLayoutsRef}
        messageScrollOffsetsRef={messageScrollOffsetsRef}
        swipeableRowRef={swipeableRowRef}
      />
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
  }, [showAttachmentView, attachmentHeight]);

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
  }, [showAttachmentView, attachmentHeight]);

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
      headerShown: false,
    });
  }, [navigation]);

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
  }, [
    text,
    isRecording,
    sendIconScale,
    sendIconOpacity,
    attachIconScale,
    attachIconRotation,
    attachIconOpacity,
  ]);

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
                // Send text message - create message object and call handleSend immediately
                // handleSend will route to keyword chat or regular chat handler
                const messageToSend: IMessage = {
                  _id: `temp-${Date.now()}-${Math.random()}`, // Ensure unique ID
                  text: text.trim(),
                  createdAt: new Date(),
                  user: {
                    _id: currentUserId || "1",
                    name: "You",
                  },
                };
                // Call handleSend immediately - routes to keyword or regular handler
                handleSend([messageToSend]);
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
      handleSend,
      sendAudioMessage,
      startRecording,
      cancelRecording,
      stopRecording,
      sendIconStyle,
    ],
  );

  const inputAreaHeight = 150; // Approximate height of input area + attachment modal
  useCall();
  return (
    <View style={{ flex: 1, backgroundColor: "#141414" }}>
      {/* Header */}
      <View
        style={{
          backgroundColor: "#141414",
          paddingTop: insets.top,
        }}
      >
        <TopHeader
          title={getChatTitle()}
          routeTo={() => router.back()}
          profileImage={userData?.profile_image_url || userData?.featured_image}
          icon={chatType === "official" ? Icons.verified : undefined}
          actionBtn={
            chatType !== "official" && chatType !== "ai" ? (
              <View style={{ flexDirection: "row", gap: 20 }}>
                <TouchableOpacity
                  onPress={handleCallPress}
                  style={{
                    flexDirection: "row",
                    justifyContent: "center",
                    alignItems: "center",
                    height: 36,
                    width: 36,
                    padding: 6,
                    backgroundColor: "#2C2C2E",
                    borderRadius: 18,
                  }}
                >
                  <Ionicons
                    name="call-outline"
                    size={22}
                    color={Colors.white.light}
                  />
                </TouchableOpacity>

                {/* Only show ellipsis menu for non-keyword/category chats */}
                {!isRequestChat && (                  <TouchableOpacity
                    onPress={() => {
                      Keyboard.dismiss();
                      setVisible(true);
                      setTimeout(() => {
                        if (bottomSheetRef.current) {
                          bottomSheetRef.current.present();
                        }
                      }, 50);
                    }}
                    style={{
                      flexDirection: "row",
                      justifyContent: "center",
                      alignItems: "center",
                      height: 36,
                      width: 36,
                      backgroundColor: "#2C2C2E",
                      borderRadius: 18,
                    }}
                  >
                    <Ionicons
                      name="ellipsis-vertical"
                      size={24}
                      color={Colors.white.light}
                    />
                  </TouchableOpacity>
                )}
              </View>
            ) : undefined
          }
        />
      </View>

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
            {/* Keyword/Category chat warning message */}
            {isRequestChat && (
              <View
                style={{
                  paddingHorizontal: 16,
                  paddingTop: 8,
                  alignItems: "center",
                }}
              >
                <Typography
                  size={14}
                  weight="400"
                  color="#DC6803"
                  align="center"
                >
                  This temporary chat will clear when a vendor responds to it
                </Typography>
              </View>
            )}

            {/* WhatsApp-like background pattern */}

            <GiftedChat
              messages={Array.isArray(messages) ? messages : []}
              onSend={(msgs) => handleSend(msgs)}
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

            {/* Custom Scroll-to-Bottom Button - Hidden when recording to avoid obstructing send button */}
            {showScrollToBottom && !isRecording && (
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
                      } catch (error) {
                        console.error("Error scrolling to index:", error);
                        // Fallback to scrollToOffset if scrollToIndex fails
                        try {
                          flatListRef.current.scrollToOffset({
                            offset: 0,
                            animated: false, // Instant scroll for fallback too
                          });
                        } catch (e) {
                          console.error("Error scrolling to offset:", e);
                          // Scroll error - ignore
                        }
                      }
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

export default ChatBoard;

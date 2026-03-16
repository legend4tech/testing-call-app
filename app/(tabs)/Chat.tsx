import AccountBottomSheet from "@/components/bottomsheet/AccountBottomSheet";
import Typography from "@/components/formatting/Typography";
import MessageIcon from "@/components/icons/MessageIcon";
import { SearchIcon } from "@/components/icons/SearchIcon";
import NotificationModal from "@/components/modals/NotificationModal";
import AppTabs from "@/components/ui/AppTabs";
import ChatCard from "@/components/ui/ChatCard";
import IncomingRequestCard from "@/components/ui/IncomingRequestCard";
import PendingRequestCard from "@/components/ui/PendingRequestCard";
import { BottomSheetModal } from "@/components/ui/CustomBottomSheet";
import FloatingActionButton from "@/components/ui/homeModules/FloatingActionButton";
import MainSearchBar from "@/components/ui/MainSearchBar";
import { SwipeableTabs } from "@/components/ui/SwipeableTabs";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import images from "@/constants/images";
import { useCall } from "@/contexts/CallContext";
import { chats as dummyChats } from "@/data/dummyData";
import { ConversationDto, MessageDto } from "@/helpers/types/chats/chat.type";
import {
  KeywordChatRequestDto,
  NewChatRequestEvent,
} from "@/helpers/types/chats/chatRequest.type";
import EventBus from "@/helpers/utils/eventBus";
import { useGetIncomingRequests, useGetMyPendingRequests } from "@/helpers/utils/chatRequestApi";
import useChatWebSocket from "@/hooks/chat/useChatWebSocket";
import useChatRequestWebSocket, {
  eventToRequestDto,
} from "@/hooks/chat/useChatRequestWebSocket";
import useGetConversations from "@/hooks/chat/useGetConversations";
import { useSafeNavigation } from "@/hooks/useSafeNavigation";
import useToggleSearchbar from "@/hooks/useToggleSearchbar";
import { RootState } from "@/redux/store";
import { chatDB } from "@/services/database/chatDatabase";
import { useQueryClient } from "@tanstack/react-query";
import React, { useCallback, useMemo, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  FlatList,
  Image,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSelector } from "react-redux";
import GroupUser from "@/components/icons/GroupUser";
import ProfileUser from "@/components/icons/ProfileUser";
const tabList = [
  { label: "All", value: 1 },
  { label: " Unread", value: 2 },
  { label: " Team", value: 3 },
  { label: " Groups", value: 4 },
  { label: "Favorite", value: 5 },
];
const tabs = [
  { id: 1, label: "All", key: "All" },
  { id: 2, label: "Unread", key: "Unread" },
  { id: 3, label: "Team", key: "Team" },
  { id: 4, label: "Groups", key: "Groups" },
  { id: 5, label: "Favorite", key: "Favorite" },
];

const Chat = () => {
  const [visible, setVisible] = useState(false);
  const { userInfo, userAccounts, storeInfo } = useSelector(
    (state: RootState) => state.user
  );
  const insets = useSafeAreaInsets();
  const { navigate } = useSafeNavigation();
  const {
    conversations,
    isPending: isLoadingConversations,
    refetch: refetchConversations,
  } = useGetConversations();
  const queryClient = useQueryClient();
  const currentUserId = userInfo?.id;
  const { callActive } = useCall();

  // Incoming chat requests for vendors
  const {
    data: incomingRequests = [],
    refetch: refetchIncomingRequests,
  } = useGetIncomingRequests();

  // My pending chat requests (as sender) - waiting for vendor reply
  const {
    data: myPendingRequests = [],
  } = useGetMyPendingRequests();

  // Local state for real-time incoming requests (from WebSocket)
  const [realtimeRequests, setRealtimeRequests] = useState<KeywordChatRequestDto[]>([]);

  // Listen for new chat requests via WebSocket
  useChatRequestWebSocket({
    onNewChatRequest: (event: NewChatRequestEvent) => {
      // Convert event to DTO and add to realtime requests
      const newRequest = eventToRequestDto(event);
      setRealtimeRequests((prev) => {
        // Avoid duplicates
        if (prev.some((r) => r.id === newRequest.id)) {
          return prev;
        }
        return [newRequest, ...prev];
      });
      // Also refetch to sync with server
      refetchIncomingRequests();
    },
    onChatRequestAccepted: () => {
      refetchConversations();
    },
    onChatRequestExpired: (data) => {
      // Remove expired request from realtime state
      setRealtimeRequests((prev) => prev.filter((r) => r.id !== data.request_id));
      refetchIncomingRequests();
    },
    onChatRequestDeclined: (data) => {
      // Remove declined request from realtime state
      setRealtimeRequests((prev) => prev.filter((r) => r.id !== data.request_id));
    },
  });

  // Merge API requests with realtime requests (deduplicated)
  const allIncomingRequests = useMemo(() => {
    const combined = [...realtimeRequests];
    console.log("incomingRequests", incomingRequests);
    incomingRequests.forEach((req) => {
      if (!combined.some((r) => r.id === req.id)) {
        combined.push(req);
      }
    });
    // Sort by created_at descending (newest first)
    return combined.sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }, [incomingRequests, realtimeRequests]);

  // Track currently open conversation ID (set when navigating to ChatBoard)
  // This helps us know if we should increment unread_count or not
  const openConversationIdRef = useRef<string | null>(null);

  // Listen to WebSocket messages to update conversation list in real-time
  // When a new message arrives, optimistically update unread_count if appropriate
  useChatWebSocket({
    onChatMessageReceived: async (message: MessageDto) => {
      const isFromCurrentUser =
        currentUserId && message.sender_id === currentUserId;
      const isOpenConversation =
        openConversationIdRef.current === message.conversation_id;

      // CRITICAL: Never update unread_count for messages you send yourself
      // Unread count is only for messages you RECEIVE from others
      if (isFromCurrentUser) {
        // This is YOUR message - just update the preview, never touch unread_count
        let updatedConv: ConversationDto | null = null;

        queryClient.setQueryData<ConversationDto[]>(
          ["conversations"],
          (oldData) => {
            if (!oldData || !Array.isArray(oldData)) return oldData;

            return oldData.map((conv) => {
              if (conv.id === message.conversation_id) {
                updatedConv = {
                  ...conv,
                  last_message_preview: message.message_text || "[Media]",
                  last_message_type: message.message_type,
                  last_message_at: message.created_at,
                  last_message_created_at: message.created_at,
                  // Keep existing unread_count - don't change it for your own messages
                  unread_count: conv.unread_count || 0,
                };
                return updatedConv;
              }
              return conv;
            });
          }
        );

        // Also update SQLite so it persists and shows on next load
        if (currentUserId && updatedConv) {
          try {
            await chatDB.initialize();
            await chatDB.saveConversation(updatedConv, currentUserId);
            // Also save the message itself to SQLite so it appears in ChatBoard
            await chatDB.saveMessage(message, currentUserId, "synced");
          } catch (error) {
            console.error(
              "❌ Failed to update conversation/message in SQLite:",
              error
            );
          }
        }

        // Don't refetch - prevents blinking when you send messages
        return;
      }

      // Message is from someone else - this is when we might need to increment unread_count
      // Only increment if the conversation is NOT currently open
      if (!isOpenConversation) {
        const newPreview = message.message_text || "[Media]";
        const newMessageTime = message.created_at;

        // Store optimistic unread_count before refetch (for merging later)
        let optimisticUnreadCount: number | null = null;

        // Optimistically update the conversation in the cache
        let updatedConv: ConversationDto | null = null;

        queryClient.setQueryData<ConversationDto[]>(
          ["conversations"],
          (oldData) => {
            if (!oldData || !Array.isArray(oldData)) {
              // If cache is empty, create a new conversation entry
              optimisticUnreadCount = 1;
              updatedConv = {
                id: message.conversation_id,
                conversation_type: "user_to_vendor", // Default, will be updated by refetch
                created_at: message.created_at,
                updated_at: message.created_at,
                last_message_at: newMessageTime,
                last_message_created_at: newMessageTime,
                last_message_preview: newPreview,
                last_message_type: message.message_type,
                other_participant_id: message.sender_id,
                other_participant_name:
                  message.sender_full_name || message.sender_name || "User",
                other_participant_full_name:
                  message.sender_full_name || message.sender_name || "User",
                other_participant_profile_image_url:
                  message.sender_profile_image_url,
                unread_count: 1, // Set to 1 immediately
                room_name: `chat-${message.conversation_id}`,
              };
              return [updatedConv];
            }

            // Check if conversation exists in cache
            const conversationExists = oldData.some(
              (conv) => conv.id === message.conversation_id
            );

            if (conversationExists) {
              // Conversation exists - always increment unread_count for new messages
              return oldData.map((conv) => {
                if (conv.id === message.conversation_id) {
                  // Always increment unread_count for new messages (don't check if preview changed)
                  const newUnreadCount = (conv.unread_count || 0) + 1;
                  optimisticUnreadCount = newUnreadCount;
                  updatedConv = {
                    ...conv,
                    unread_count: newUnreadCount,
                    last_message_preview: newPreview,
                    last_message_type: message.message_type,
                    last_message_at: newMessageTime,
                    last_message_created_at: newMessageTime,
                  };
                  return updatedConv;
                }
                return conv;
              });
            } else {
              // Conversation doesn't exist in cache - create a temporary entry
              // This ensures unread count shows immediately
              optimisticUnreadCount = 1;
              updatedConv = {
                id: message.conversation_id,
                conversation_type: "user_to_vendor", // Default, will be updated by refetch
                created_at: message.created_at,
                updated_at: message.created_at,
                last_message_at: newMessageTime,
                last_message_created_at: newMessageTime,
                last_message_preview: newPreview,
                last_message_type: message.message_type,
                other_participant_id: message.sender_id,
                other_participant_name:
                  message.sender_full_name || message.sender_name || "User",
                other_participant_full_name:
                  message.sender_full_name || message.sender_name || "User",
                other_participant_profile_image_url:
                  message.sender_profile_image_url,
                unread_count: 1, // Set to 1 immediately
                room_name: `chat-${message.conversation_id}`,
              };
              return [updatedConv, ...oldData];
            }
          }
        );

        // Also update SQLite so it persists and shows on next load
        if (currentUserId && updatedConv) {
          try {
            await chatDB.initialize();

            // CRITICAL: Increment unread count in SQLite FIRST (before updating other fields)
            // This ensures we properly increment instead of replacing
            // updateConversationUnreadCount reads current value from SQLite and increments it atomically
            if (optimisticUnreadCount !== null && optimisticUnreadCount > 0) {
              // Increment by 1 for each new message
              await chatDB.updateConversationUnreadCount(
                message.conversation_id,
                currentUserId,
                1 // Increment by 1 for each new message
              );
            }

            // CRITICAL: Update conversation fields WITHOUT touching unread_count
            // The unread_count was already incremented above, so we only update other fields
            // This prevents race conditions where saveConversation might overwrite the incremented value
            await chatDB.updateConversationFields(
              message.conversation_id,
              currentUserId,
              {
                last_message_preview: newPreview,
                last_message_type: message.message_type,
                last_message_at: newMessageTime,
                last_message_created_at: newMessageTime,
                // DO NOT include unread_count here - it was already incremented above
              }
            );

            // CRITICAL: Also save the message itself to SQLite so it appears in ChatBoard
            await chatDB.saveMessage(message, currentUserId, "synced");
          } catch (error) {
            console.error(
              "❌ Failed to update conversation/message in SQLite:",
              error
            );
          }
        }

        // Refetch immediately after SQLite update to sync with database
        // The optimistic update is already in the cache, so this will merge with SQLite data
        // Use a small delay to ensure SQLite write has completed
        setTimeout(() => {
          refetchConversations().then(() => {
            // After refetch, ensure we preserve the correct unread_count from SQLite
            // SQLite is the source of truth after we've updated it
            queryClient.setQueryData<ConversationDto[]>(
              ["conversations"],
              (refetchedData) => {
                if (!refetchedData || !Array.isArray(refetchedData))
                  return refetchedData;

                // Use the refetched data (from SQLite) which has the correct unread_count
                // The SQLite data is the source of truth after we've updated it
                return refetchedData;
              }
            );
          });
        }, 300); // Small delay to ensure SQLite write completes
      } else {
        // Message from someone else, but conversation is open
        // Just update preview, unread_count should stay at 0
        let updatedConv: ConversationDto | null = null;

        queryClient.setQueryData<ConversationDto[]>(
          ["conversations"],
          (oldData) => {
            if (!oldData || !Array.isArray(oldData)) return oldData;

            return oldData.map((conv) => {
              if (conv.id === message.conversation_id) {
                updatedConv = {
                  ...conv,
                  last_message_preview: message.message_text || "[Media]",
                  last_message_type: message.message_type,
                  last_message_at: message.created_at,
                  last_message_created_at: message.created_at,
                  unread_count: 0, // Keep at 0 since conversation is open
                };
                return updatedConv;
              }
              return conv;
            });
          }
        );

        // Also update SQLite so it persists
        if (currentUserId && updatedConv) {
          try {
            await chatDB.initialize();
            await chatDB.saveConversation(updatedConv, currentUserId);
            // CRITICAL: Also save the message itself to SQLite so it appears in ChatBoard
            await chatDB.saveMessage(message, currentUserId, "synced");
          } catch (error) {
            console.error(
              "❌ Failed to update conversation/message in SQLite:",
              error
            );
          }
        }

        // Don't refetch - conversation is open, unread_count should be 0
      }
    },
  });

  const [changeAccountNotification, setChangeAccountNotification] =
    useState(false);
  const [showAllAccount, setShowAllAccount] = useState(false);
  const [active, setActive] = useState(1);

  const [imageErrors, setImageErrors] = useState<{ [key: string]: boolean }>(
    {}
  );

  // Format dummy chats (Kudi AI, Official Kudi) - always at top
  const dummyChatsFormatted = useMemo(() => {
    return dummyChats.map((chat: any) => ({
      id: chat.id,
      name: chat.name,
      logo: chat.logo,
      chatType: chat.chatType,
      lastMessage: chat.lastMessage,
      timestamp:
        chat.timestamp && chat.timestamp instanceof Date
          ? chat.timestamp.toISOString()
          : chat.timestamp || new Date().toISOString(),
      isOnline: chat.isOnline,
      verified: chat.verified,
      workedAt: chat.workedAt || "",
      isOpen: chat.isOpen,
    }));
  }, []);

  // Format real conversations from API
  const realConversationsFormatted = useMemo(() => {
    if (
      !conversations ||
      !Array.isArray(conversations) ||
      conversations.length === 0
    ) {
      return [];
    }

    const realConversations = conversations.map(
      (conv: ConversationDto, index: number) => {
        // Handle image URL
        let imageSource = images.avatar2;
        if (conv.other_participant_profile_image_url) {
          const imageUrl = conv.other_participant_profile_image_url;
          if (
            imageUrl.startsWith("http://") ||
            imageUrl.startsWith("https://")
          ) {
            imageSource = { uri: imageUrl };
          } else if (imageUrl.startsWith("images/")) {
            // Images are served from API root without /v1
            // Format: https://api.kudicall.com/images/...
            imageSource = { uri: `https://api.kudicall.com/${imageUrl}` };
          } else {
            // Other relative path - try without /v1 first
            imageSource = { uri: `https://api.kudicall.com/${imageUrl}` };
          }
        }

        // Determine if this is a store chat
        const isStoreChat =
          conv.conversation_type === "user_to_vendor" ||
          conv.conversation_type === "user-to-store";

        // Determine if current user is the vendor (store owner)
        // Use storeInfo?.id first (more reliable), then fallback to userInfo?.store_id
        const currentUserStoreId = storeInfo?.id || userInfo?.store_id;
        const conversationStoreId = conv.store_id;

        // Current user is the vendor if:
        // 1. It's a store chat
        // 2. Both store IDs exist
        // 3. They match (current user owns this store)
        const isCurrentUserVendor =
          isStoreChat &&
          conversationStoreId &&
          currentUserStoreId &&
          String(conversationStoreId) === String(currentUserStoreId);

        // Show store name for store chats, but NOT for store owners themselves
        // Customers chatting with a store should see the store name, but store owners don't need to see their own store name
        const shouldShowStoreTag =
          isStoreChat &&
          conv.store_name &&
          conv.store_name.trim() !== "" &&
          !isCurrentUserVendor; // Don't show if current user IS the vendor (store owner)

        const unreadCount = conv.unread_count || 0;
        const isOpen = unreadCount === 0;

        return {
          id: 1000 + index,
          name:
            conv.other_participant_full_name ||
            conv.other_participant_name ||
            "Unknown",
          logo: imageSource,
          chatType: conv.conversation_type || "user",
          lastMessage: conv.last_message_preview || "No messages yet",
          timestamp:
            conv.last_message_at ||
            conv.last_message_created_at ||
            conv.updated_at,
          isOnline: false,
          verified: false,
          workedAt: shouldShowStoreTag ? conv.store_name : "", // Show store name for customers chatting with stores (not for store owners themselves)
          isOpen: isOpen,
          unreadCount: unreadCount, // Pass unread count to ChatCard
          // Store conversation data for navigation
          conversationId: conv.id,
          otherParticipantId: conv.other_participant_id,
          storeId: conv.store_id,
          otherParticipantName:
            conv.other_participant_full_name || conv.other_participant_name,
          otherParticipantProfileImageUrl:
            conv.other_participant_profile_image_url,
        } as any;
      }
    );

    // Deduplicate conversations by otherParticipantId
    // Keep only one conversation per user, prioritizing real conversations over temporary ones
    const deduplicatedConversations = realConversations.reduce((acc: any[], conv: any) => {
      const participantId = conv.otherParticipantId;

      // Check if we already have a conversation with this participant
      const existingIndex = acc.findIndex(
        (c: any) => c.otherParticipantId === participantId
      );

      if (existingIndex === -1) {
        // No existing conversation, add this one
        acc.push(conv);
      } else {
        // Found existing conversation, decide which to keep
        const existing = acc[existingIndex];
        const isExistingTemp = existing.conversationId?.startsWith('temp-forward-');
        const isCurrentTemp = conv.conversationId?.startsWith('temp-forward-');

        // Prioritize non-temporary conversations
        if (isExistingTemp && !isCurrentTemp) {
          // Replace temp with real conversation
          acc[existingIndex] = conv;
        } else if (!isExistingTemp && isCurrentTemp) {
          // Keep existing real conversation, discard temp
          // Do nothing
        } else {
          // Both are temp or both are real - keep the most recent one
          const existingTimestamp = new Date(existing.timestamp).getTime();
          const currentTimestamp = new Date(conv.timestamp).getTime();

          if (currentTimestamp > existingTimestamp) {
            acc[existingIndex] = conv;
          }
        }
      }

      return acc;
    }, []);

    return deduplicatedConversations;
  }, [conversations, userInfo?.store_id, storeInfo?.id]);

  // Combined formatted conversations (for backward compatibility with unread filter)
  const formattedConversations = useMemo(() => {
    return [...dummyChatsFormatted, ...realConversationsFormatted];
  }, [dummyChatsFormatted, realConversationsFormatted]);
  // Filter unread conversations (for Unread tab)
  const unreadConversations = useMemo(() => {
    // Filter to show only conversations with unread_count > 0
    // Exclude dummy chats from unread filter
    return formattedConversations.filter((conv: any) => {
      // Only include real conversations (id >= 1000) with unread count > 0
      return conv.id >= 1000 && (conv.unreadCount || 0) > 0;
    });
  }, [formattedConversations]);

  // Listen to EventBus events from ChatBoard to track which conversation is open
  React.useEffect(() => {
    const handleConversationOpened = (data: { conversation_id: string }) => {
      openConversationIdRef.current = data.conversation_id;
    };

    const handleConversationClosed = (data: { conversation_id: string }) => {
      // Only clear if this is the currently open conversation
      if (openConversationIdRef.current === data.conversation_id) {
        openConversationIdRef.current = null;
      }
    };

    EventBus.on("conversation_opened", handleConversationOpened);
    EventBus.on("conversation_closed", handleConversationClosed);

    // Cleanup
    return () => {
      EventBus.off("conversation_opened", handleConversationOpened);
      EventBus.off("conversation_closed", handleConversationClosed);
    };
  }, []);

  // Handle navigation to ChatBoard for pending requests (sender's view)
  const handlePendingRequestPress = useCallback(
    (request: KeywordChatRequestDto) => {
      // Navigate to ChatBoard with keyword/category info to continue the chat
      const isKeyword = !!request.keyword_id;
      navigate({
        pathname: "/(chats)/ChatBoard",
        params: {
          chatId: request.keyword_id || request.store_category_id?.toString(),
          chatType: isKeyword ? "keyword" : "category",
          keywordId: isKeyword ? request.keyword_id : undefined,
          storeCategoryId: !isKeyword ? request.store_category_id?.toString() : undefined,
          recipientName: request.keyword_name || "Chat Request",
          data: JSON.stringify({
            ...request,
            isKeyword: isKeyword,
            isCategory: !isKeyword,
            keyword_image_url: request.keyword_image_url,
          }),
        },
      });
    },
    [navigate]
  );

  // Handle navigation to IncomingRequest screen
  const handleIncomingRequestPress = useCallback(
    (request: KeywordChatRequestDto) => {
      navigate({
        pathname: "/(chats)/IncomingRequest",
        params: {
          data: JSON.stringify(request),
        },
      });
    },
    [navigate]
  );

  const selectChatAndNavigate = useCallback(
    (chatId: string | number, chatType: string) => {
      // Find the conversation from formattedConversations
      const chat = formattedConversations.find((c: any) => c.id === chatId);
      if (chat && chat.conversationId) {
        // Track that this conversation is now open
        openConversationIdRef.current = chat.conversationId;

        // This is a real conversation - pass all necessary data
        navigate({
          pathname: "/(chats)/ChatBoard",
          params: {
            chatId: chat.otherParticipantId || chatId,
            chatType: chatType || chat.chatType || "user",
            conversationId: chat.conversationId,
            recipientId: chat.otherParticipantId,
            recipientName: chat.otherParticipantName || chat.name,
            storeId: chat.storeId || undefined,
            data: JSON.stringify({
              id: chat.otherParticipantId,
              name: chat.otherParticipantName || chat.name,
              profile_image_url: chat.otherParticipantProfileImageUrl,
            }),
          },
        });
      } else {
        // Fallback for dummy chats or if conversation data is missing
        openConversationIdRef.current = null; // No real conversation ID for dummy chats
        navigate({
          pathname: "/(chats)/ChatBoard",
          params: {
            chatId: chatId,
            chatType: chatType,
          },
        });
      }
    },
    [formattedConversations, navigate]
  );

  // Handle account switching
  const handleAccountSwitch = useCallback(
    (selectedUser: any) => {
      // Check if selected account is different from current user
      if (selectedUser.id === userInfo?.id) {
        // Already logged in as this account, just close the sheet
        setShowAllAccount(false);
        return;
      }

      // Close the bottom sheet first
      setShowAllAccount(false);

      // Navigate to phone verification with the selected account's phone number
      navigate({
        pathname: "/(auth)/phoneNumber/[action]",
        params: {
          action: "phone",
          userNumber: selectedUser.phone_number || selectedUser.phone,
          switchAccount: "true",
          accountId: selectedUser.id.toString(),
        },
      });
    },
    [userInfo?.id, navigate]
  );

  const { height } = Dimensions.get("window");
  const handleImageError = useCallback((imageKey: string) => {
    setImageErrors((prev) => ({ ...prev, [imageKey]: true }));
  }, []);
  // Use the reusable search bar toggle hook with fade and expand animations
  const {
    showSearchBar,
    toggleSearchBar,
    searchBarOpacity,
    searchBarMaxHeight,
  } = useToggleSearchbar({
    animationType: "fade-expand",
    expandHeight: 60,
  });
  const renderTabScene = useCallback(
    (tabId: number) => {
      switch (tabId) {
        case 1:
          return (
            <View style={{ flex: 1, width: "100%" }}>
              {isLoadingConversations ? (
                <View
                  style={{
                    flex: 1,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <Typography size={16} style={{ color: Colors.white.main }}>
                    Loading conversations...
                  </Typography>
                </View>
              ) : formattedConversations.length === 0 && allIncomingRequests.length === 0 && myPendingRequests.length === 0 ? (
                <View
                  style={{
                    flex: 1,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <MessageIcon />
                  <Typography
                    size={16}
                    style={{ marginTop: 15, color: Colors.white.main }}
                  >
                    No conversations yet
                  </Typography>
                </View>
              ) : (
                <FlatList
                  data={realConversationsFormatted}
                  ListHeaderComponent={
                    <View>
                      {/* 1. Kudi AI and Official Kudi - always first */}
                      {dummyChatsFormatted.map((item, index) => (
                        <ChatCard
                          key={`dummy-${item.id}-${index}`}
                          item={item}
                          isLast={false}
                          onSelectChat={selectChatAndNavigate}
                        />
                      ))}
                      
                      {/* 2. Pending requests (sender) and Incoming requests (vendor) */}
                      {(myPendingRequests.length > 0 || allIncomingRequests.length > 0) && (
                        <View style={{ marginBottom: 8 }}>
                          {/* Sender's pending requests - waiting for vendor reply */}
                          {myPendingRequests.map((request, index) => (
                            <PendingRequestCard
                              key={`pending-${request.id}`}
                              request={request}
                              isLast={index === myPendingRequests.length - 1 && allIncomingRequests.length === 0}
                              onPress={handlePendingRequestPress}
                            />
                          ))}
                          {/* Vendor's incoming requests */}
                          {allIncomingRequests.map((request, index) => (
                            <IncomingRequestCard
                              key={`request-${request.id}`}
                              request={request}
                              isLast={index === allIncomingRequests.length - 1}
                              onPress={handleIncomingRequestPress}
                            />
                          ))}
                        </View>
                      )}
                    </View>
                  }
                  renderItem={({ item, index }) => {
                    // 3. Other real conversations
                    const isLast = index === realConversationsFormatted.length - 1;
                    return (
                      <ChatCard
                        item={item}
                        isLast={isLast}
                        onSelectChat={selectChatAndNavigate}
                      />
                    );
                  }}
                  keyExtractor={(item, index) => `conv-${item.id}-${index}`}
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={{
                    paddingBottom: 200 + insets.bottom,
                    paddingHorizontal: 14,
                  }}
                  nestedScrollEnabled={true}
                  scrollEnabled={true}
                  style={{ flex: 1 }}
                />
              )}
            </View>
          );
        case 2:
          return (
            <View style={{ flex: 1, width: "100%" }}>
              {isLoadingConversations ? (
                <View
                  style={{
                    flex: 1,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <Typography size={16} style={{ color: Colors.white.main }}>
                    Loading conversations...
                  </Typography>
                </View>
              ) : unreadConversations.length === 0 ? (
                <View className="mt-[-5rem] justify-center items-center flex-1">
                  <MessageIcon />
                  <View>
                    <Typography
                      size={16}
                      style={{ marginTop: 15, color: Colors.white.main }}
                    >
                      You don&apos;t have unread messages yet
                    </Typography>
                  </View>
                </View>
              ) : (
                <FlatList
                  data={unreadConversations}
                  renderItem={({ item, index }) => {
                    const isLast = index === unreadConversations.length - 1;
                    return (
                      <ChatCard
                        item={item}
                        isLast={isLast}
                        onSelectChat={selectChatAndNavigate}
                      />
                    );
                  }}
                  keyExtractor={(item, index) =>
                    `unread-conv-${item.id}-${index}`
                  }
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={{
                    paddingBottom: 200 + insets.bottom,
                    paddingHorizontal: 14,
                  }}
                  nestedScrollEnabled={true}
                  scrollEnabled={true}
                  style={{ flex: 1 }}
                />
              )}
            </View>
          );
        case 3:
          return (
            <View className="mt-[-5rem] justify-center items-center flex-1">
              <MessageIcon />
              <View>
                <Typography size={16} style={{ marginTop: 15 }}>
                  Start a conversation to see them here
                </Typography>
              </View>
            </View>
          );
        case 4:
          return (
            <View className="mt-[-5rem] justify-center items-center flex-1">
              <MessageIcon />
              <View>
                <Typography size={16} style={{ marginTop: 15 }}>
                  Start a conversation to see them here
                </Typography>
              </View>
            </View>
          );
        case 5:
          return (
            <View className="mt-[-5rem] justify-center items-center flex-1">
              <MessageIcon />
              <View>
                <Typography size={16} style={{ marginTop: 15 }}>
                  Start a conversation to see them here
                </Typography>
              </View>
            </View>
          );

        default:
          return null;
      }
    },
    [
      formattedConversations,
      dummyChatsFormatted,
      realConversationsFormatted,
      unreadConversations,
      allIncomingRequests,
      myPendingRequests,
      insets.bottom,
      selectChatAndNavigate,
      handleIncomingRequestPress,
      handlePendingRequestPress,
      isLoadingConversations,
    ]
  );
  const renderProfileImage = () => {
    if (userInfo?.profile_image_url && !imageErrors["profile"]) {
      return (
        <Image
          source={{ uri: userInfo.profile_image_url }}
          className="w-[36px] h-[36px] rounded-full"
          onError={() => handleImageError("profile")}
          defaultSource={images.avatar2}
        />
      );
    }

    return (
      <Image
        source={images.avatarProfile}
        className="w-[36px] h-[36px] rounded-full"
        onError={() => handleImageError("avatar2")}
      />
    );
  };

  return (
    <Wrapper
      paddingH={0}
      useBottomSafeArea={false}
      useTopSafeArea={callActive ? false : true}
    >
      <View className="h-full w-full pt-3 flex-1 bg-primary">
        <View
          className="flex-row justify-between items-center mb-4"
          style={{ paddingHorizontal: 14 }}
        >
          <Typography
            size={24}
            weight="700"
            style={{ color: Colors.white.main }}
          >
            Chat
          </Typography>
          <View className="flex-row items-center gap-x-6">
            <TouchableOpacity onPress={toggleSearchBar}>
              <SearchIcon width={24} height={24} color={Colors.white.main} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setShowAllAccount(true)}>
              {renderProfileImage()}
            </TouchableOpacity>
          </View>
        </View>
        <Animated.View
          style={{
            opacity: searchBarOpacity,
            maxHeight: searchBarMaxHeight,
            overflow: "hidden",
            paddingHorizontal: 14,
            paddingTop: 0,
            paddingBottom: 0,
          }}
          pointerEvents={showSearchBar ? "auto" : "none"}
        >
          <MainSearchBar
            placeholder="Search or ask ai"
            onPress={() => navigate("/(chats)/ChatSearch")}
            sufixElement={
              <SearchIcon width={24} height={24} color={Colors.gray.medium} />
            }
          />
        </Animated.View>
        

        <View className="px-0" style={{ flexGrow: 1 }}>
          <SwipeableTabs
            tabs={tabs}
            activeTab={active}
            onTabChange={(tabId) => setActive(tabId)}
            customTab={
              <View className="pb-2 w-full">
                <AppTabs
                  tabList={tabList}
                  selectedTab={active}
                  contentContainerStyle={{ paddingHorizontal: 14 }}
                  setSelectedTab={(val) => setActive(val)}
                />
              </View>
            }
            tabStyle={true}
            renderScene={renderTabScene}
            tabBarStyle="0"
            sceneContainerStyle={{
              paddingHorizontal: 0,
              paddingBottom: 0,
              marginBottom: 0,

              flex: 1,
            }}
            activeColor={Colors.white.mediumLight}
            inactiveColor="#8F8F8F"
            indicatorColor="#ECECEC"
            getTabHeight={(tabId: number) => {
              switch (tabId) {
                case 1:
                case 2:
                  return height;
                default:
                  return 280;
              }
            }}
            defaultHeight={height}
          />
        </View>
      </View>
      {/* <View style={{ paddingHorizontal: 12 }}> */}

      <FloatingActionButton onPress={() => setVisible(true)} />
      {/* </View> */}

      <AccountBottomSheet
        data={userAccounts}
        height={327}
        onClose={() => setShowAllAccount(false)}
        visible={showAllAccount}
        selectedId={userInfo?.id}
        onSelectUser={handleAccountSwitch}
        onAddNewAccount={() =>
          navigate({
            pathname: "/(auth)/phoneNumber/[action]",
            params: { action: "phone" },
          })
        }
        snapPoints={["35"]}
      />
      <NotificationModal
        visible={changeAccountNotification}
        bgColor={"#141414"}
        onClose={() => setChangeAccountNotification(false)}
        desc={"Switched to Georgina Joshua"}
      />
      <BottomSheetModal
        visible={visible}
        snapPoints={["25"]}
        onClose={() => setVisible(false)}
      >
        <View>
          <Typography weight="500" size={20} color="#F7F7F7">
            What would you like to do?
          </Typography>
          <View className="mt-6">
            <TouchableOpacity
              onPress={() => {
                navigate("/(chats)/NewChat");
                setVisible(false);
              }}
              className="flex-row items-center gap-x-2"
            >
              <ProfileUser />
              <Typography weight="500" size={18}>
                Chat with contact
              </Typography>
            </TouchableOpacity>
            <View className="h-[1px] bg-[#1C1C1C] mt-6"></View>
            <TouchableOpacity
              className="flex-row items-center mt-6 gap-x-2"
              onPress={() => {
                navigate("/(chats)/CreateGroupChat");
                setVisible(false);
              }}
            >
              <GroupUser />
              <Typography weight="500" size={18}>
                Create group
              </Typography>
            </TouchableOpacity>
          </View>
        </View>
      </BottomSheetModal>
    </Wrapper>
  );
};

export default Chat;

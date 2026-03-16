import {
  StyleSheet,
  TouchableOpacity,
  View,
  ActivityIndicator,
  ImageBackground,
} from "react-native";
import React, { useState, useMemo, useCallback, useRef } from "react";
import images from "@/constants/images";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  KeywordChatRequestDto,
  KeywordChatRequestMessageDto,
} from "@/helpers/types/chats/chatRequest.type";
import TopHeader from "@/components/ui/TopHeader";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "@/constants/Colors";
import Typography from "@/components/formatting/Typography";
import AppButton from "@/components/buttons/AppButton";
import AppModal from "@/components/modals/AppModal";
import {
  useAcceptChatRequest,
  useDeclineChatRequest,
  useGetRequestMessages,
} from "@/helpers/utils/chatRequestApi";
import { GiftedChat, IMessage } from "react-native-gifted-chat";
import { formatMessageTime, getMessageStatus } from "@/utils/chat";
import { messageStyles, messageColors } from "@/components/chats/MessageType/styles";
import ImageMessage from "@/components/chats/MessageType/ImageMessage";
import Animated, { FadeIn } from "react-native-reanimated";

const IncomingRequest = () => {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();

  // Parse the request data from params
  const requestData: KeywordChatRequestDto | null = params.data
    ? JSON.parse(params.data as string)
    : null;

  const [showDeclineConfirmation, setShowDeclineConfirmation] = useState(false);
  const animatedMessageIds = useRef<Set<string>>(new Set());
  const messageLayoutsRef = useRef<Map<string, { x: number; y: number; width: number; height: number }>>(new Map());

  // Fetch messages for this request
  const { data: messages = [], isLoading: isLoadingMessages } =
    useGetRequestMessages(requestData?.id || null);

  // Accept/Decline mutations
  const acceptMutation = useAcceptChatRequest();
  const declineMutation = useDeclineChatRequest();

  const handleDecline = () => {
    setShowDeclineConfirmation(true);
  };

  const handleConfirmDecline = async () => {
    if (!requestData?.id || !requestData?.target_store_id) return;

    try {
      await declineMutation.mutateAsync({
        requestId: requestData.id,
        payload: { store_id: requestData.target_store_id },
      });
      router.back();
    } catch (error) {
      console.error("Failed to decline request:", error);
    }
  };

  const handleAccept = async () => {
    if (!requestData?.id || !requestData?.target_store_id) return;

    try {
      const result = await acceptMutation.mutateAsync({
        requestId: requestData.id,
        payload: {
          store_id: requestData.target_store_id,
          message_text: "Hi, I can help you with your request.",
        },
      });

      // Navigate to the chat board with the new conversation
      if (result?.request?.conversation_id) {
        router.replace({
          pathname: "/(chats)/ChatBoard",
          params: {
            conversationId: result.request.conversation_id,
            recipientName: requestData.customer_name || requestData.keyword_name,
            data: JSON.stringify({
              profile_image_url: requestData.customer_profile_image_url,
              keyword_name: requestData.keyword_name,
            }),
          },
        });
      }
    } catch (error) {
      console.error("Failed to accept request:", error);
    }
  };

  // Convert request messages to GiftedChat IMessage format
  // Sort newest first for inverted list (newest at bottom)
  const giftedMessages: IMessage[] = useMemo(() => {
    // Create initial message from request data if no messages loaded yet
    const displayMessages: KeywordChatRequestMessageDto[] =
      messages.length > 0
        ? messages
        : requestData?.initial_message_text
        ? [
            {
              id: "initial",
              request_id: requestData.id,
              message_text: requestData.initial_message_text,
              created_at: requestData.created_at,
              message_type: "text",
            },
          ]
        : [];

    const converted = displayMessages.map((msg) => ({
      _id: msg.id,
      text: msg.message_text || "",
      createdAt: new Date(msg.created_at),
      user: {
        _id: requestData?.user_id || "sender",
        name: requestData?.customer_name || "Customer",
        avatar: requestData?.customer_profile_image_url || undefined,
      },
      image: msg.message_type === "image" ? msg.file_url : undefined,
      type: msg.message_type || "text",
      messageData: {
        message_type: msg.message_type || "text",
        file_url: msg.file_url,
      },
    })) as IMessage[];

    // Sort newest first (for inverted list, newest shows at bottom)
    return converted.sort((a, b) => {
      const timeA = a.createdAt instanceof Date ? a.createdAt.getTime() : new Date(a.createdAt).getTime();
      const timeB = b.createdAt instanceof Date ? b.createdAt.getTime() : new Date(b.createdAt).getTime();
      return timeB - timeA;
    });
  }, [messages, requestData]);

  
  // Collect all image messages for the image viewer gallery
  const imageMessages = useMemo(() => {
    return giftedMessages
      .filter((msg) => {
        const extMsg = msg as any;
        const msgType = extMsg.type || extMsg.messageData?.message_type;
        return msgType === "image" && (extMsg.image || extMsg.messageData?.file_url);
      })
      .map((msg) => {
        const extMsg = msg as any;
        return {
          uri: extMsg.image || extMsg.messageData?.file_url || "",
        };
      });
  }, [giftedMessages]);

  // Custom message rendering - matching ChatBoard exactly
  const renderMessage = useCallback((props: any) => {
    const { currentMessage } = props;
    // All messages are from the customer (not current user/vendor)
    const isCurrentUser = false;
    const messageId = String(currentMessage._id);
    const messageStatus = isCurrentUser ? getMessageStatus(currentMessage) : null;

    // Animation for new messages
    const isNewMessage = !animatedMessageIds.current.has(messageId);
    if (isNewMessage) {
      animatedMessageIds.current.add(messageId);
    }

    const enteringAnimation = isNewMessage
      ? FadeIn.duration(80).withInitialValues({
          opacity: 0,
          transform: [{ translateY: 10 }, { scale: 0.95 }],
        })
      : undefined;

    // Handle image messages
    if (currentMessage.type === "image" || currentMessage.image) {
      const imageUrl = currentMessage.image || currentMessage.messageData?.file_url;
      if (imageUrl) {
        return (
          <ImageMessage
            currentMessage={currentMessage}
            isCurrentUser={isCurrentUser}
            messageId={messageId}
            messageStatus={messageStatus}
            enteringAnimation={enteringAnimation}
            menuItems={[]}
            isDropdownOpen={false}
            imageUrl={imageUrl}
            imageMessages={imageMessages}
            onLongPress={() => {}}
            onLayout={() => {}}
            onSwipeReply={() => {}}
            onSwipeableClose={() => {}}
            onDropdownClose={() => {}}
            onImagePress={() => {}}
            updateRowRef={() => {}}
            messageLayout={undefined}
            swipeableRowRef={{ current: new Map() }}
          />
        );
      }
    }

    // Text messages - render matching ChatBoard TextMessage style
    return (
      <Animated.View
        key={messageId}
        entering={enteringAnimation}
        style={styles.messageContainer}
      >
        <View
          onLayout={(e) => {
            const { x, y, width, height } = e.nativeEvent.layout;
            messageLayoutsRef.current.set(messageId, { x, y, width, height });
          }}
          style={[
            messageStyles.messageBubble,
            {
              backgroundColor: isCurrentUser ? messageColors.currentUserBg : messageColors.otherUserBg,
              marginRight: 16,
              marginBottom: 8,
              maxWidth: "80%",
              alignSelf: isCurrentUser ? "flex-end" : "flex-start",
              borderBottomRightRadius: isCurrentUser ? 0 : 16,
              borderBottomLeftRadius: isCurrentUser ? 16 : 0,
            },
          ]}
        >
          {/* Message text */}
          <Typography
            size={16}
            weight="400"
            color={isCurrentUser ? messageColors.currentUserText : messageColors.otherUserText}
            style={{ lineHeight: 22 }}
          >
            {currentMessage.text}
          </Typography>

          {/* Time row */}
          <View style={messageStyles.timeRow}>
            <Typography
              size={12}
              weight="400"
              color={isCurrentUser ? messageColors.currentUserTextSecondary : messageColors.otherUserTextSecondary}
            >
              {formatMessageTime(new Date(currentMessage.createdAt))}
            </Typography>
          </View>
        </View>
      </Animated.View>
    );
  }, [imageMessages]);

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
          title={requestData?.keyword_name || "Incoming Request"}
          routeTo={() => router.back()}
          profileImage={requestData?.keyword_image_url}
          actionBtn={
            <TouchableOpacity
              style={styles.headerActionBtn}
              onPress={() => {
                // Could add call functionality here if needed
              }}
            >
              <Ionicons
                name="call-outline"
                size={22}
                color={Colors.white.light}
              />
            </TouchableOpacity>
          }
        />
      </View>

      {/* Main content with chat background */}
      <View style={{ flex: 1 }}>
        <ImageBackground
          source={images.ChatBg}
          style={{ flex: 1 }}
          resizeMode="cover"
        >
          {/* Warning message at top */}
          <View style={styles.warningContainer}>
            <Typography
              size={14}
              weight="400"
              color="#DC6803"
              align="center"
            >
              New chat request from a customer
            </Typography>
          </View>

          {/* Messages area using GiftedChat */}
          {isLoadingMessages ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={Colors.white.main} />
            </View>
          ) : (
            <View style={{ flex: 1 }}>
              <GiftedChat
                messages={giftedMessages}
                user={{
                  _id: "vendor", // Vendor is viewing, so they're not the sender
                  name: "You",
                }}
                renderMessage={renderMessage}
                renderInputToolbar={() => null}
                renderComposer={() => null}
                renderSend={() => null}
                renderAvatar={null}
                showAvatarForEveryMessage={false}
                minInputToolbarHeight={0}
                inverted={true}
                keyboardShouldPersistTaps="handled"
                listViewProps={
                  {
                    scrollEventThrottle: 8,
                    maxToRenderPerBatch: 10,
                    initialNumToRender: 15,
                    removeClippedSubviews: false,
                    onScrollToIndexFailed: () => {},
                    contentContainerStyle: {
                      paddingTop: 40,
                      paddingBottom: 20,
                      flexGrow: 1,
                      justifyContent: "flex-end",
                    },
                  } as any
                }
                renderDay={() => null}
                messagesContainerStyle={{
                  width: "100%",
                  paddingLeft: 16,
                }}
              />
            </View>
          )}

          {/* Bottom action area */}
          <View
            style={[
              styles.bottomActionContainer,
              { paddingBottom: insets.bottom + 16 },
            ]}
          >
            {/* Warning message */}
            <Typography
              size={16}
              align="center"
              weight="400"
              color="#DC6803"
              style={styles.warningText}
            >
              Accept only if you can fulfill this request
            </Typography>

            {/* Action buttons */}
            <View style={styles.buttonRow}>
              <AppButton
                style={{ flex: 1 }}
                title="Decline"
                variant="secondary"
                handlePress={handleDecline}
                disabled={acceptMutation.isPending || declineMutation.isPending}
              />
              <AppButton
                style={{ flex: 1 }}
                title="Accept"
                variant="primary"
                handlePress={handleAccept}
                isLoading={acceptMutation.isPending}
                disabled={declineMutation.isPending}
              />
            </View>
          </View>
        </ImageBackground>
      </View>

      {/* Decline confirmation modal */}
      <AppModal
        visible={showDeclineConfirmation}
        onClose={() => setShowDeclineConfirmation(false)}
        title="Decline Request?"
        titleIcon={
          <Ionicons name="close-circle" size={28} color="#F97066" />
        }
        leftTitle="Cancel"
        rightTitle="Decline"
        rightButtonVariant="danger"
        onAction={handleConfirmDecline}
        isLoading={declineMutation.isPending}
      >
        <Typography size={16} weight="400" color="#8F8F8F">
          Are you sure you want to decline this chat request? The customer will
          be notified.
        </Typography>
      </AppModal>
    </View>
  );
};

export default IncomingRequest;

const styles = StyleSheet.create({
  headerActionBtn: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    height: 36,
    width: 36,
    padding: 6,
    backgroundColor: "#2C2C2E",
    borderRadius: 18,
  },

  warningContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    alignItems: "center",
  },

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  messageContainer: {
    marginBottom: 8,
    overflow: "visible",
  },

  bottomActionContainer: {
    backgroundColor: "rgba(20, 20, 20, 0.95)",
    paddingHorizontal: 16,
    paddingTop: 16,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },

  warningText: {
    marginBottom: 16,
  },

  buttonRow: {
    flexDirection: "row",
    gap: 16,
    alignItems: "center",
  },
});

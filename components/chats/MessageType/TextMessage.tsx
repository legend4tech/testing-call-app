import React from "react";
import { View, TouchableOpacity, Text, Keyboard } from "react-native";
import Animated from "react-native-reanimated";
import handleSwipeOpen from "@/hooks/chat/handleSwipeOpen";
import Swipeable from "react-native-gesture-handler/ReanimatedSwipeable";
import { Ionicons } from "@expo/vector-icons";

import Typography from "@/components/formatting/Typography";
import DateSeparator from "@/components/chats/DateSeparator";
import MessageDropdown from "@/components/chats/MessageDropdown";
import MessageStatusIndicator from "@/components/chats/MessageStatusIndicator";
import SwipeActionReply from "@/components/chats/SwipeActionReply";
import { Colors } from "@/constants/Colors";
import { formatMessageTime, getMessageStatus } from "@/utils/chat";
import { messageStyles, messageColors } from "./styles";
import { BaseMessageProps, MessageLayout } from "./types";

interface TextMessageProps extends Omit<BaseMessageProps, 'messageStatus'> {
  menuItems: any[];
  isDropdownOpen: boolean;
  currentUserId: string | undefined;
  onLongPress: (messageId: string) => void;
  onDropdownClose: () => void;
  messageLayout: MessageLayout | undefined;
  messageLayoutsRef: React.MutableRefObject<Map<string, MessageLayout>>;
  messageScrollOffsetsRef: React.MutableRefObject<Map<string, number>>;
}

const TextMessage: React.FC<TextMessageProps> = ({
  currentMessage,
  isCurrentUser,
  messageId,
  enteringAnimation,
  menuItems,
  isDropdownOpen,
  currentUserId,
  onLongPress,
  onSwipeReply,
  onSwipeableClose,
  onDropdownClose,
  updateRowRef,
  messageLayout,
  messageLayoutsRef,
  messageScrollOffsetsRef,
  swipeableRowRef,
}) => {

  const renderTextContent = (isInBlurView: boolean = false) => {
    const hasReply =
      (currentMessage as any).replyTo ||
      (currentMessage as any).messageData?.reply_to;
    const replyData =
      (currentMessage as any).replyTo ||
      (currentMessage as any).messageData?.reply_to;
    const msgStatus = isCurrentUser ? getMessageStatus(currentMessage) : null;
    const isForwarded =
      (currentMessage as any).is_forwarded ||
      (currentMessage as any).messageData?.is_forwarded;
    const isDeleted = (currentMessage as any).messageData?.is_deleted;
    const isEdited =
      (currentMessage as any).messageData?.edited_at ||
      (currentMessage as any).messageData?.is_edited;

    return (
      <View
        onLayout={(e) => {
          if (!isInBlurView && messageId) {
            const { x, y, width, height } = e.nativeEvent.layout;
            messageLayoutsRef.current.set(messageId, { x, y, width, height });
          }
        }}
        style={[
          messageStyles.messageBubble,
          {
            backgroundColor: isCurrentUser ? messageColors.currentUserBg : messageColors.otherUserBg,
            marginRight: isInBlurView ? 0 : 16,
            marginBottom: isInBlurView ? 0 : 8,
            ...(isInBlurView && messageId
              ? {
                  width: messageLayoutsRef.current.get(messageId)?.width || undefined,
                  maxWidth: messageLayoutsRef.current.get(messageId)?.width || "80%",
                }
              : {
                  maxWidth: "80%",
                }),
            alignSelf: isCurrentUser ? "flex-end" : "flex-start",
          },
        ]}
      >
        {/* Forwarded indicator */}
        {isForwarded && (
          <View style={messageStyles.forwardedRow}>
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

        {/* Reply Header */}
        {hasReply && replyData && (
          <View
            style={[
              messageStyles.replyContainer,
              {
                backgroundColor: isCurrentUser
                  ? "rgba(255, 255, 255, 0.1)"
                  : "rgba(0, 0, 0, 0.2)",
                borderLeftColor: isCurrentUser ? "#1288FC" : messageColors.otherUserTextSecondary,
              },
            ]}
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

        {/* Message text */}
        {isDeleted ? (
          <Typography
            size={14}
            color={Colors.gray.medium}
            style={{ fontStyle: "italic" }}
          >
            🗑️ This message was deleted
          </Typography>
        ) : (
          <View style={{ marginBottom: 8, minHeight: 24 }}>
            {currentMessage.text ? (
              <Typography
                style={{
                  color: "#F7F7F7",
                  fontWeight: "400",
                  fontSize: 18,
                }}
              >
                {String(currentMessage.text || "")}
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
        )}

        {/* Time and status */}
        <View style={messageStyles.timeRow}>
          <Typography
            size={14}
            weight="500"
            color={isCurrentUser ? messageColors.currentUserTextSecondary : messageColors.otherUserTextSecondary}
          >
            {currentMessage?.createdAt
              ? formatMessageTime(new Date(currentMessage.createdAt))
              : "Invalid Date"}
          </Typography>
          {isCurrentUser && msgStatus && (
            <View style={{ marginLeft: 8 }}>
              <MessageStatusIndicator status={msgStatus} size={14} />
            </View>
          )}
        </View>
      </View>
    );
  };

  return (
    <Animated.View
      key={currentMessage._id}
      entering={enteringAnimation}
      style={messageStyles.containerCompact}
    >
      {(currentMessage as any).showDate && (
        <View style={messageStyles.dateSeparatorContainer}>
          <DateSeparator date={new Date(currentMessage.createdAt)} />
        </View>
      )}
      <TouchableOpacity
        activeOpacity={1}
        delayLongPress={500}
        style={{ flexShrink: 0 }}
        onPress={() => Keyboard.dismiss()}
        onLongPress={() => onLongPress(messageId)}
      >
        <Swipeable
          ref={((ref: any) => updateRowRef(ref, messageId)) as any}
          friction={0.01}
          overshootFriction={6}
          rightThreshold={40}
          leftThreshold={-1000}
          overshootLeft={false}
          overshootRight={false}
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
          renderLeftActions={(progress) => (
            <SwipeActionReply progress={progress} />
          )}
          onSwipeableWillOpen={() => handleSwipeOpen({ swipeableRowRef, messageId, onSwipeReply, currentMessage })}
          onSwipeableClose={() => onSwipeableClose(messageId)}
        >
          {!isDropdownOpen && renderTextContent(false)}
        </Swipeable>
      </TouchableOpacity>
      <MessageDropdown
        visible={isDropdownOpen}
        onClose={() => {
          onDropdownClose();
          messageScrollOffsetsRef.current.delete(messageId);
        }}
        options={menuItems}
        isCurrentUser={isCurrentUser}
        messageLayout={messageLayout}
        scrollOffset={messageScrollOffsetsRef.current.get(messageId) || 0}
        messageContent={
          <View style={{ width: "100%", flex: 1 }}>
            {renderTextContent(true)}
          </View>
        }
      />
    </Animated.View>
  );
};

export default TextMessage;

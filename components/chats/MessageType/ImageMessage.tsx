import React from "react";
import { View, TouchableOpacity, Image } from "react-native";
import Animated from "react-native-reanimated";
import handleSwipeOpen from "@/hooks/chat/handleSwipeOpen";
import Swipeable from "react-native-gesture-handler/ReanimatedSwipeable";

import Typography from "@/components/formatting/Typography";
import DateSeparator from "@/components/chats/DateSeparator";
import MessageDropdown from "@/components/chats/MessageDropdown";
import MessageStatusIndicator from "@/components/chats/MessageStatusIndicator";
import SwipeActionReply from "@/components/chats/SwipeActionReply";
import WhatsAppLoadingIndicator from "@/components/chats/WhatsAppLoadingIndicator";
import { formatMessageTime } from "@/utils/chat";
import { messageStyles, messageColors } from "./styles";
import { DropdownMessageProps } from "./types";

interface ImageMessageProps extends DropdownMessageProps {
  imageUrl: string;
  imageMessages: { uri: string }[];
  onImagePress: (index: number) => void;
}

const ImageMessage: React.FC<ImageMessageProps> = ({
  currentMessage,
  isCurrentUser,
  messageId,
  messageStatus,
  enteringAnimation,
  menuItems,
  isDropdownOpen,
  imageUrl,
  imageMessages,
  onLongPress,
  onLayout,
  onSwipeReply,
  onSwipeableClose,
  onDropdownClose,
  onImagePress,
  updateRowRef,
  messageLayout,
  swipeableRowRef,
}) => {

  const handleImageTap = () => {
    const index = imageMessages.findIndex((img) => img.uri === imageUrl);
    if (index >= 0 && imageMessages.length > 0) {
      onImagePress(index);
    }
  };

  const imageContent = (
    <View>
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={handleImageTap}
        onLongPress={() => onLongPress(messageId)}
      >
        <View style={{ position: "relative" }}>
          <Image
            source={{ uri: imageUrl }}
            style={messageStyles.image}
            onLoad={() => {}}
          />
          {(currentMessage as any).isUploading && <WhatsAppLoadingIndicator />}
          <View style={messageStyles.timeRow}>
            <Typography size={14} weight="500" color={messageColors.otherUserTextSecondary}>
              {currentMessage?.createdAt
                ? formatMessageTime(new Date(currentMessage.createdAt))
                : "Invalid Date"}
            </Typography>
            {isCurrentUser && messageStatus && (
              <View style={{ marginLeft: 8 }}>
                <MessageStatusIndicator status={messageStatus} size={14} />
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
      entering={enteringAnimation}
      style={messageStyles.container}
    >
      {(currentMessage as any).showDate && (
        <View style={messageStyles.dateSeparatorContainer}>
          <DateSeparator date={new Date(currentMessage.createdAt)} />
        </View>
      )}
      <TouchableOpacity
        activeOpacity={1}
        onLongPress={() => onLongPress(messageId)}
        onLayout={(e) => onLayout(messageId, e)}
        style={{
          maxWidth: "100%",
          alignSelf: isCurrentUser ? "flex-end" : "flex-start",
          marginRight: 16,
          opacity: isDropdownOpen ? 0 : 1,
        }}
      >
        <Swipeable
          ref={((ref: any) => updateRowRef(ref, messageId)) as any}
          friction={0.01}
          overshootFriction={6}
          rightThreshold={40}
          leftThreshold={-1000}
          overshootLeft={false}
          overshootRight={false}
          containerStyle={{
            width: "100%",
            alignSelf: "stretch",
          }}
          childrenContainerStyle={{
            alignSelf: isCurrentUser ? "flex-end" : "flex-start",
            width: "auto",
          }}
          renderLeftActions={(progress) => (
            <SwipeActionReply progress={progress} />
          )}
          onSwipeableWillOpen={() => handleSwipeOpen({ swipeableRowRef, messageId, onSwipeReply, currentMessage })}
          onSwipeableClose={() => onSwipeableClose(messageId)}
        >
          {imageContent}
        </Swipeable>
      </TouchableOpacity>
      <MessageDropdown
        visible={isDropdownOpen}
        onClose={onDropdownClose}
        options={menuItems}
        isCurrentUser={isCurrentUser}
        messageLayout={messageLayout}
        messageContent={
          <View style={{ width: "100%" }}>{imageContent}</View>
        }
      />
    </Animated.View>
  );
};

export default ImageMessage;

import React from "react";
import { View, TouchableOpacity, Linking, Alert } from "react-native";
import Animated from "react-native-reanimated";
import handleSwipeOpen from "@/hooks/chat/handleSwipeOpen";
import Swipeable from "react-native-gesture-handler/ReanimatedSwipeable";
import { Ionicons } from "@expo/vector-icons";

import Typography from "@/components/formatting/Typography";
import DateSeparator from "@/components/chats/DateSeparator";
import MessageDropdown from "@/components/chats/MessageDropdown";
import MessageStatusIndicator from "@/components/chats/MessageStatusIndicator";
import SwipeActionReply from "@/components/chats/SwipeActionReply";
import { formatMessageTime, getFileIcon, getFileTypeLabel } from "@/utils/chat";
import { messageStyles, messageColors } from "./styles";
import { DropdownMessageProps } from "./types";

interface FileMessageProps extends DropdownMessageProps {
  fileUrl: string;
  fileName: string;
  mimeType: string;
  onPdfOpen: (url: string, fileName: string) => void;
}

const FileMessage: React.FC<FileMessageProps> = ({
  currentMessage,
  isCurrentUser,
  messageId,
  messageStatus,
  enteringAnimation,
  menuItems,
  isDropdownOpen,
  fileUrl,
  fileName,
  mimeType,
  onLongPress,
  onLayout,
  onSwipeReply,
  onSwipeableClose,
  onDropdownClose,
  onPdfOpen,
  updateRowRef,
  messageLayout,
  swipeableRowRef,
}) => {
  const handleFilePress = () => {
    if (!fileUrl) return;

    // Check if it's a PDF - open in built-in viewer
    if (mimeType.includes("pdf") || fileUrl.toLowerCase().endsWith(".pdf")) {
      onPdfOpen(fileUrl, fileName);
    } else {
      // For other file types, open externally
      Linking.openURL(fileUrl).catch((err) => {
        console.error("Failed to open file:", err);
        Alert.alert("Error", "Could not open file");
      });
    }
  };

  const fileContent = (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={handleFilePress}
      onLongPress={() => onLongPress(messageId)}
    >
      <View
        style={[
          messageStyles.fileContainer,
          {
            backgroundColor: isCurrentUser
              ? messageColors.currentUserBg
              : messageColors.otherUserBgAlt,
          },
        ]}
      >
        <View
          style={[
            messageStyles.iconContainer,
            {
              backgroundColor: isCurrentUser
                ? messageColors.currentUserOverlay
                : messageColors.otherUserOverlay,
            },
          ]}
        >
          <Ionicons
            name={getFileIcon(mimeType) as any}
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
          <Typography size={12} color={isCurrentUser ? "#A0CFFE" : "#8F8F8F"}>
            {getFileTypeLabel(mimeType)}
          </Typography>
        </View>
      </View>
      <View style={messageStyles.timeRow}>
        <Typography size={12} color={messageColors.otherUserTextSecondary}>
          {currentMessage?.createdAt
            ? formatMessageTime(new Date(currentMessage.createdAt))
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
          alignSelf: isCurrentUser ? "flex-end" : "flex-start",
          marginHorizontal: 16,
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
          renderLeftActions={(progress) => (
            <SwipeActionReply progress={progress} />
          )}
          onSwipeableWillOpen={() =>
            handleSwipeOpen({
              swipeableRowRef,
              messageId,
              onSwipeReply,
              currentMessage,
            })
          }
          onSwipeableClose={() => onSwipeableClose(messageId)}
        >
          {fileContent}
        </Swipeable>
      </TouchableOpacity>
      <MessageDropdown
        visible={isDropdownOpen}
        onClose={onDropdownClose}
        options={menuItems}
        isCurrentUser={isCurrentUser}
        messageLayout={messageLayout}
        messageContent={<View style={{ width: "100%" }}>{fileContent}</View>}
      />
    </Animated.View>
  );
};

export default FileMessage;

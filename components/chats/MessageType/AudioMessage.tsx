import React from "react";
import { View, Dimensions } from "react-native";
import Animated from "react-native-reanimated";
import Swipeable from "react-native-gesture-handler/ReanimatedSwipeable";
import Clipboard from "@react-native-clipboard/clipboard";
import { IMessage } from "react-native-gifted-chat";
import { EdgeInsets } from "react-native-safe-area-context";
import handleSwipeOpen from "@/hooks/chat/handleSwipeOpen";

import AudioPlayer from "@/components/chats/AudioPlayer";
import DateSeparator from "@/components/chats/DateSeparator";
import SwipeActionReply from "@/components/chats/SwipeActionReply";
import { messageStyles, messageColors } from "./styles";
import { BaseMessageProps } from "./types";

interface AudioMessageProps extends BaseMessageProps {
  currentUserId: string | undefined;
  insets: EdgeInsets;
  messages: IMessage[];
  flatListRef: React.RefObject<any>;
  onLayout: (messageId: string, event: any) => void;
  onReply: (message: IMessage) => void;
  onForward: (message: IMessage) => void;
  onDelete: (message: IMessage) => void;
  onDownloadComplete: (messageId: string, localPath: string) => void;
}

const AudioMessage: React.FC<AudioMessageProps> = ({
  currentMessage,
  isCurrentUser,
  messageId,
  messageStatus,
  enteringAnimation,
  currentUserId,
  insets,
  messages,
  flatListRef,
  onSwipeReply,
  onSwipeableClose,
  onLayout,
  onReply,
  onForward,
  onDelete,
  updateRowRef,
  swipeableRowRef,
  onDownloadComplete,
}) => {
  const handleCopy = () => {
    const audioUrl =
      (currentMessage as any).data?.file_url ||
      (currentMessage as any).messageData?.file_url;
    if (audioUrl) {
      Clipboard.setString(audioUrl);
    }
  };

  const handleLongPressStart = async (
    msgId: string,
    layout: { x: number; y: number; width: number; height: number },
  ) => {
    const { height: SCREEN_HEIGHT } = Dimensions.get("window");

    // Audio player has extra 20px height (10px top padding + 10px bottom padding)
    const audioPlayerExtraHeight = 20;
    const actualMessageHeight = layout.height + audioPlayerExtraHeight;

    const dropdownHeight = 300; // Approximate dropdown height (6 items * 48px + padding)
    const statusBarSafeZone = Math.max(insets.top, 24) + 20; // Status bar + extra buffer

    // Calculate space above and below the message
    const spaceAbove = layout.y - statusBarSafeZone;
    const spaceBelow = SCREEN_HEIGHT - layout.y - layout.height;

    // Total space needed: message height (with audio padding) + dropdown + spacing
    const spaceNeeded = actualMessageHeight + dropdownHeight + 40; // 40px spacing between message and dropdown
    const availableSpace = spaceBelow;

    // Check if message is too close to TOP (status bar) OR BOTTOM
    const tooCloseToTop = spaceAbove < actualMessageHeight;
    const tooCloseToBottom = availableSpace < spaceNeeded;
    const needsScroll = tooCloseToTop || tooCloseToBottom;

    // If message is too close to top or bottom, scroll it to center
    if (needsScroll && flatListRef.current) {
      // Find message index in the messages array
      const messageIndex = messages.findIndex((m) => {
        const id = typeof m._id === "string" ? m._id : String(m._id);
        return id === msgId;
      });

      if (messageIndex >= 0) {
        try {
          // Calculate optimal viewPosition to ensure audio player doesn't enter status bar
          const minTopPosition = statusBarSafeZone + actualMessageHeight + 20; // 20px spacing
          const optimalViewPosition = Math.min(
            0.35,
            Math.max(0.25, minTopPosition / SCREEN_HEIGHT),
          ); // Between 25% and 35% from top

          // GiftedChat uses inverted FlatList
          flatListRef.current.scrollToIndex({
            index: messageIndex,
            animated: true,
            viewPosition: optimalViewPosition,
          });

          // Wait for scroll animation to complete
          await new Promise((resolve) => setTimeout(resolve, 450));
        } catch (error) {
          console.error("❌ Failed to scroll:", error);
          // Fallback: wait for layout to settle
          await new Promise((resolve) => setTimeout(resolve, 300));
        }
      }
    } else {
      // Even if space seems available, add small delay for layout stability
      await new Promise((resolve) => setTimeout(resolve, 150));
    }
  };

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
      <View
        onLayout={(e) => onLayout(messageId, e)}
        style={{ overflow: "visible" }}
      >
        <Swipeable
          ref={((ref: any) => updateRowRef(ref, messageId)) as any}
          friction={0.01}
          overshootFriction={6}
          rightThreshold={40}
          leftThreshold={-1000}
          overshootLeft={false}
          overshootRight={false}
          enabled={true}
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
          <View
            style={[
              messageStyles.audioContainer,
              {
                backgroundColor: isCurrentUser
                  ? messageColors.currentUserBg
                  : messageColors.otherUserBg,
                alignSelf: isCurrentUser ? "flex-end" : "flex-start",
                marginRight: 16,
              },
            ]}
          >
            <AudioPlayer
              msg={currentMessage}
              isCurrentUser={isCurrentUser}
              status={messageStatus || undefined}
              onReply={() => onReply(currentMessage)}
              onForward={() => onForward(currentMessage)}
              onStatus={() => {
                // Handle status view - no action needed
              }}
              onCopy={handleCopy}
              onEdit={() => {
                // Audio messages typically can't be edited - no action needed
              }}
              onDelete={() => onDelete(currentMessage)}
              currentUserId={currentUserId}
              onLongPressStart={handleLongPressStart}
              onDownloadComplete={onDownloadComplete}
            />
          </View>
        </Swipeable>
      </View>
    </Animated.View>
  );
};

export default AudioMessage;

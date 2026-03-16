import React from "react";
import { View, TouchableOpacity, Image, Share, Alert } from "react-native";
import Animated from "react-native-reanimated";
import { router } from "expo-router";
import handleSwipeOpen from "@/hooks/chat/handleSwipeOpen";
import Swipeable from "react-native-gesture-handler/ReanimatedSwipeable";

import Typography from "@/components/formatting/Typography";
import DateSeparator from "@/components/chats/DateSeparator";
import MessageDropdown from "@/components/chats/MessageDropdown";
import MessageStatusIndicator from "@/components/chats/MessageStatusIndicator";
import SwipeActionReply from "@/components/chats/SwipeActionReply";
import { Colors } from "@/constants/Colors";
import { formatMessageTime } from "@/utils/chat";
import { messageStyles, messageColors } from "./styles";
import { DropdownMessageProps, ContactData } from "./types";

interface ContactMessageProps extends DropdownMessageProps {
  contactData: ContactData;
}

const ContactMessage: React.FC<ContactMessageProps> = ({
  currentMessage,
  isCurrentUser,
  messageId,
  messageStatus,
  enteringAnimation,
  menuItems,
  isDropdownOpen,
  contactData,
  onLongPress,
  onLayout,
  onSwipeReply,
  onSwipeableClose,
  onDropdownClose,
  updateRowRef,
  messageLayout,
  swipeableRowRef,
}) => {

  const handleMessagePress = () => {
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
          profile_image_url: contactData.profile_image_url || undefined,
        }),
      },
    });
  };

  const handleInvitePress = async () => {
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
        // Invite shared successfully
      } else if (result.action === Share.dismissedAction) {
        // User dismissed - no action needed
      }
    } catch (error) {
      console.error("❌ Error sharing invite:", error);
      Alert.alert("Error", "Failed to share invite. Please try again.");
    }
  };

  const renderContactCard = (inBlurView: boolean = false) => {
    const isContactOnKudiCall = !!contactData.user_id;

    return (
      <View
        style={{
          backgroundColor: isCurrentUser ? messageColors.currentUserBg : messageColors.otherUserBg,
          borderRadius: 16,
          padding: 12,
          ...(inBlurView ? {} : { marginHorizontal: 16, borderBottomRightRadius: 0 }),
        }}
      >
        <View style={messageStyles.contactRow}>
          {contactData.profile_image_url ? (
            <Image
              source={{ uri: contactData.profile_image_url }}
              style={messageStyles.avatar}
            />
          ) : (
            <View style={[messageStyles.avatar, messageStyles.avatarPlaceholder, { backgroundColor: Colors.gray.medium }]}>
              <Typography size={20} weight="600" color={Colors.white.main}>
                {contactData.name?.[0]?.toUpperCase() || "?"}
              </Typography>
            </View>
          )}
          <View style={{ flex: 1 }}>
            <Typography size={16} weight="600" color={Colors.white.main}>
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
          {!inBlurView && (
            <View style={{ flexDirection: "row", justifyContent: "flex-end", marginTop: 58 }}>
              <Typography
                size={12}
                color={isCurrentUser ? messageColors.currentUserTextSecondary : messageColors.otherUserTextSecondary}
              >
                {formatMessageTime(new Date(currentMessage.createdAt))}
              </Typography>
              {isCurrentUser && messageStatus && (
                <View style={{ marginLeft: 8 }}>
                  <MessageStatusIndicator status={messageStatus} size={14} />
                </View>
              )}
            </View>
          )}
        </View>

        {/* Message/Invite Button */}
        {isContactOnKudiCall ? (
          <TouchableOpacity
            onPress={() => {
              if (inBlurView) onDropdownClose();
              handleMessagePress();
            }}
            style={[
              messageStyles.actionButton,
              {
                backgroundColor: isCurrentUser
                  ? "rgba(255, 255, 255, 0.2)"
                  : "rgba(255, 255, 255, 0.1)",
                ...(inBlurView
                  ? { marginTop: 8, alignSelf: "flex-start" }
                  : { marginTop: 12, alignSelf: "center" }),
              },
            ]}
          >
            <Typography
              size={12}
              weight="600"
              color={isCurrentUser ? messageColors.currentUserTextSecondary : messageColors.otherUserTextSecondary}
            >
              Message
            </Typography>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            onPress={() => {
              if (inBlurView) onDropdownClose();
              handleInvitePress();
            }}
            style={[
              messageStyles.actionButton,
              {
                backgroundColor: isCurrentUser
                  ? "rgba(13, 95, 176, 0.3)"
                  : "rgba(13, 95, 176, 0.2)",
                marginTop: 8,
                alignSelf: "flex-start",
              },
            ]}
          >
            <Typography
              size={12}
              weight="600"
              color={isCurrentUser ? messageColors.currentUserTextSecondary : messageColors.currentUserBg}
            >
              Invite
            </Typography>
          </TouchableOpacity>
        )}
      </View>
    );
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
      <TouchableOpacity
        activeOpacity={1}
        onLongPress={() => onLongPress(messageId)}
        onLayout={(e) => onLayout(messageId, e)}
        style={{
          width: "80%",
          alignSelf: isCurrentUser ? "flex-end" : "flex-start",
          paddingLeft: 16,
          opacity: isDropdownOpen ? 0 : 1,
        }}
      >
        <Swipeable
          ref={((ref: any) => updateRowRef(ref, messageId)) as any}
          friction={0.01}
          overshootFriction={6}
          rightThreshold={40}
          leftThreshold={-1000}
          activeOffsetX={[80, -1000]}
          activeOffsetY={[-1000, 1000]}
          hitSlop={{ left: -60, right: 0, top: 0, bottom: 0 }}
          overshootLeft={false}
          overshootRight={false}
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
          renderLeftActions={(progress) => (
            <SwipeActionReply progress={progress} />
          )}
          onSwipeableWillOpen={() => handleSwipeOpen({ swipeableRowRef, messageId, onSwipeReply, currentMessage })}
          onSwipeableClose={() => onSwipeableClose(messageId)}
        >
          {renderContactCard(false)}
        </Swipeable>
      </TouchableOpacity>
      <MessageDropdown
        visible={isDropdownOpen}
        onClose={onDropdownClose}
        options={menuItems}
        isCurrentUser={isCurrentUser}
        messageLayout={messageLayout}
        messageContent={
          <View style={{ width: "80%" }}>{renderContactCard(true)}</View>
        }
      />
    </Animated.View>
  );
};

export default ContactMessage;

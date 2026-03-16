import React from "react";
import { View, TouchableOpacity } from "react-native";
import Animated from "react-native-reanimated";
import handleSwipeOpen from "@/hooks/chat/handleSwipeOpen";
import Swipeable from "react-native-gesture-handler/ReanimatedSwipeable";
import { router } from "expo-router";

import Typography from "@/components/formatting/Typography";
import DateSeparator from "@/components/chats/DateSeparator";
import MessageDropdown from "@/components/chats/MessageDropdown";
import MessageStatusIndicator from "@/components/chats/MessageStatusIndicator";
import SwipeActionReply from "@/components/chats/SwipeActionReply";
import VendorStoreMap from "@/components/screen-components/VendorStoreMap";
import AppButton from "@/components/buttons/AppButton";
import { formatMessageTime } from "@/utils/chat";
import { messageStyles, messageColors, messageDimensions } from "./styles";
import { DropdownMessageProps, LiveLocationData } from "./types";

interface LiveLocationMessageProps extends DropdownMessageProps {
  locationData: LiveLocationData;
  userInfo: any;
  userData: any;
  onStopSharing: (messageId: string) => void;
}

const LiveLocationMessage: React.FC<LiveLocationMessageProps> = ({
  currentMessage,
  isCurrentUser,
  messageId,
  messageStatus,
  enteringAnimation,
  menuItems,
  isDropdownOpen,
  locationData,
  userInfo,
  userData,
  onLongPress,
  onLayout,
  onSwipeReply,
  onSwipeableClose,
  onDropdownClose,
  onStopSharing,
  updateRowRef,
  messageLayout,
  swipeableRowRef,
}) => {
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
  const endTime = locationData.ended_at
    ? new Date(locationData.ended_at)
    : expiresAt || now;

  const endTimeText =
    isActive && expiresAt
      ? `Ending ${formatMessageTime(expiresAt)}`
      : `Ended ${formatMessageTime(endTime)}`;

  const handleLocationPress = () => {
    // Prevent double-tap by checking if navigation is already in progress
    const navigationKey = `location-nav-${messageId}`;
    if ((global as any)[navigationKey]) {
      return;
    }
    (global as any)[navigationKey] = true;
    setTimeout(() => {
      delete (global as any)[navigationKey];
    }, 1000);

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
      isViewingSharedLocation: !isCurrentUser,
      isCurrentUser: isCurrentUser,
      messageId: messageId,
      userName: isCurrentUser
        ? (userInfo?.first_name
            ? `${userInfo.first_name} ${userInfo.last_name || ""}`.trim()
            : null) ||
          currentMessage.user.name ||
          "User"
        : currentMessage.user.name || "User",
      userAvatar: isCurrentUser
        ? userInfo?.profile_image_url || currentMessage.user.avatar
        : currentMessage.user.avatar ||
          (currentMessage as any).messageData?.sender_profile_image_url,
    };

    router.push({
      pathname: "/(chats)/LiveLocation",
      params: {
        data: JSON.stringify(locationParams),
      },
    });
  };

  const liveLocationContent = (
    <View style={{ width: "100%" }}>
      <View
        style={[
          messageStyles.locationContainerFull,
          {
            backgroundColor: isCurrentUser ? messageColors.currentUserBg : messageColors.otherUserBg,
          },
        ]}
      >
        <View style={messageStyles.mapContainerSmall}>
          <VendorStoreMap
            latitude={locationData.latitude!}
            longitude={locationData.longitude!}
            height={112}
            scrollEnabled={false}
            mainStoreImageUrl={undefined}
            vendors={[]}
            useLocationMarker={false}
            userImageUrl={
              isCurrentUser
                ? userInfo?.profile_image_url || undefined
                : (currentMessage as any).messageData?.sender_profile_image_url ||
                  currentMessage.user.avatar ||
                  undefined
            }
          />
        </View>
        <View className="p-2">
          <View style={messageStyles.endTimeRow}>
            <Typography
              size={12}
              weight="600"
              color={isCurrentUser ? messageColors.activeStatus : messageColors.otherUserTextSecondary}
              style={{ marginLeft: 6 }}
            >
              {endTimeText}
            </Typography>
          </View>

          {locationData.comment && (
            <Typography
              size={14}
              color={isCurrentUser ? "rgba(255, 255, 255, 0.9)" : messageColors.otherUserText}
              style={{ marginTop: 4 }}
            >
              {locationData.comment}
            </Typography>
          )}
          <View style={messageStyles.timeRowSpaced}>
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
          {isActive && isCurrentUser && (
            <View style={{ alignSelf: "flex-end", marginTop: 8 }}>
              <AppButton
                height={40}
                style={{ width: 114 }}
                variant="danger"
                title="stop"
                handlePress={() => onStopSharing(messageId)}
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
          marginLeft: 0,
          marginRight: 0,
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
            marginHorizontal: 16,
            alignSelf: isCurrentUser ? "flex-end" : "flex-start",
            width: "auto",
          }}
          renderLeftActions={(progress) => (
            <SwipeActionReply progress={progress} />
          )}
          onSwipeableWillOpen={() => handleSwipeOpen({ swipeableRowRef, messageId, onSwipeReply, currentMessage })}
          onSwipeableClose={() => onSwipeableClose(messageId)}
        >
          <View
            style={{
              width: messageDimensions.maxMessageWidth,
              maxWidth: messageDimensions.maxMessageWidth,
              alignSelf: isCurrentUser ? "flex-end" : "flex-start",
            }}
          >
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleLocationPress}
              style={{ width: "100%" }}
            >
              {liveLocationContent}
            </TouchableOpacity>
          </View>
        </Swipeable>
      </TouchableOpacity>
      <MessageDropdown
        visible={isDropdownOpen}
        onClose={onDropdownClose}
        options={menuItems}
        isCurrentUser={isCurrentUser}
        messageLayout={messageLayout}
        messageContent={
          <View style={{ width: "100%" }}>{liveLocationContent}</View>
        }
      />
    </Animated.View>
  );
};

export default LiveLocationMessage;

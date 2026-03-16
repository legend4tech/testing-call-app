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
import { formatMessageTime } from "@/utils/chat";
import { messageStyles, messageColors } from "./styles";
import { DropdownMessageProps, StaticLocationData } from "./types";

interface StaticLocationMessageProps extends DropdownMessageProps {
  staticLocationData: StaticLocationData;
  userInfo: any;
  userData: any;
}

const StaticLocationMessage: React.FC<StaticLocationMessageProps> = ({
  currentMessage,
  isCurrentUser,
  messageId,
  messageStatus,
  enteringAnimation,
  menuItems,
  isDropdownOpen,
  staticLocationData,
  userInfo,
  userData,
  onLongPress,
  onLayout,
  onSwipeReply,
  onSwipeableClose,
  onDropdownClose,
  updateRowRef,
  messageLayout,
  swipeableRowRef,
}) => {

  const handleLocationPress = () => {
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

  const staticLocationContent = (
    <View
      style={[
        messageStyles.locationContainer,
        {
          backgroundColor: isCurrentUser ? messageColors.currentUserBg : messageColors.otherUserBg,
        },
      ]}
    >
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={handleLocationPress}
        style={{ width: "100%" }}
      >
        <View style={messageStyles.mapContainerLarge}>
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
                : (currentMessage as any).messageData?.sender_profile_image_url ||
                  currentMessage.user.avatar ||
                  undefined
            }
          />
        </View>
      </TouchableOpacity>
      <View style={messageStyles.timeRowPadded}>
        <Typography size={12} color={isCurrentUser ? messageColors.currentUserTextSecondary : messageColors.otherUserTextSecondary}>
          {formatMessageTime(new Date(currentMessage.createdAt))}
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
          marginLeft: 16,
          marginRight: isCurrentUser ? 16 : 0,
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
          {staticLocationContent}
        </Swipeable>
      </TouchableOpacity>
      <MessageDropdown
        visible={isDropdownOpen}
        onClose={onDropdownClose}
        options={menuItems}
        isCurrentUser={isCurrentUser}
        messageLayout={messageLayout}
        messageContent={
          <View style={{ width: "100%" }}>{staticLocationContent}</View>
        }
      />
    </Animated.View>
  );
};

export default StaticLocationMessage;

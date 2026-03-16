import React from "react";
import { View, TouchableOpacity, Image, Pressable } from "react-native";
import Animated from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import handleSwipeOpen from "@/hooks/chat/handleSwipeOpen";
import Swipeable from "react-native-gesture-handler/ReanimatedSwipeable";

import Typography from "@/components/formatting/Typography";
import DateSeparator from "@/components/chats/DateSeparator";
import MessageDropdown from "@/components/chats/MessageDropdown";
import MessageStatusIndicator from "@/components/chats/MessageStatusIndicator";
import SwipeActionReply from "@/components/chats/SwipeActionReply";
import { Naira } from "@/components/icons/Naira";
import { formatMessageTime } from "@/utils/chat";
import { messageStyles, messageDimensions } from "./styles";
import { DropdownMessageProps } from "./types";

function safeMessageTime(createdAt: Date | string | number | undefined): string {
  if (createdAt == null) return "Just now";
  const d =
    typeof createdAt === "number"
      ? new Date(createdAt)
      : typeof createdAt === "string"
        ? new Date(createdAt)
        : createdAt;
  if (Number.isNaN(d.getTime())) return "Just now";
  return formatMessageTime(d);
}

function formatPrice(value: string | number): string {
  const num = typeof value === "number" ? value : parseFloat(String(value).replace(/,/g, ""));
  if (Number.isNaN(num)) return String(value);
  return num.toLocaleString("en-NG", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

/** Instant product payload from WebSocket/API */
export interface InstantProductPayload {
  product_name: string;
  price: string | number;
  product_description?: string | null;
  category_name?: string | null;
  image_url?: string | null;
  id?: string;
  message_id?: string;
  status?: string;
  quantity?: number;
  [key: string]: unknown;
}

interface ProductMessageProps extends DropdownMessageProps {
  instantProduct: InstantProductPayload;
  variant?: "vendor_sent" | "cart_added";
  /** For vendor view: recipient name to show in footer (e.g. "Adrian") */
  recipientName?: string | null;
  /** For vendor view: recipient avatar URL */
  recipientAvatar?: string | null;
  /** Called when receiver taps "View" — navigate to product detail */
  onViewProduct?: (product: InstantProductPayload) => void;
}

const CARD_RADIUS = 8;
const RECEIVER_BG = "#1f1f1f";
const SENDER_BG = "#0D5FB0";
const RECEIVER_TEXT = "#F7F7F7";
const RECEIVER_TEXT_SEC = "#8F8F8F";
const SENDER_TEXT = "#f0f7ff";
const SENDER_TEXT_SEC = "#d0e7fe";
const BUTTON_GRAY = ["#454545", "#292929"];
const BUTTON_BLUE = ["#1288FC", "#0B5297"];
const REJECTED_PILL_BG = "#f04438";
const REMOVED_PILL_BG = "#6B7280";

const ProductMessage: React.FC<ProductMessageProps> = ({
  currentMessage,
  isCurrentUser,
  messageId,
  messageStatus,
  enteringAnimation,
  menuItems,
  isDropdownOpen,
  instantProduct,
  variant = "vendor_sent",
  recipientName,
  recipientAvatar,
  onViewProduct,
  onLongPress,
  onLayout,
  onSwipeReply,
  onSwipeableClose,
  onDropdownClose,
  updateRowRef,
  messageLayout,
  swipeableRowRef,
}) => {
  const productName = instantProduct?.product_name ?? "Product";
  const priceStr = instantProduct?.price != null ? formatPrice(instantProduct.price) : "—";
  const description = instantProduct?.product_description?.trim();
  const imageUrl = instantProduct?.image_url;
  const productStatus = (instantProduct?.status ?? "").toLowerCase();
  const qty = instantProduct?.quantity != null ? Number(instantProduct.quantity) : null;
  const isCartVariant = variant === "cart_added";

  const renderProductCard = (inBlurView: boolean = false) => (
    <View
      style={{
        backgroundColor: isCurrentUser ? SENDER_BG : RECEIVER_BG,
        borderRadius: CARD_RADIUS,
        borderBottomRightRadius: isCurrentUser ? 0 : CARD_RADIUS,
        borderBottomLeftRadius: isCurrentUser ? CARD_RADIUS : 0,
        overflow: "hidden",
        maxWidth: messageDimensions.maxMessageWidth,
        minWidth: 260,
        paddingHorizontal: 4,
        paddingTop: 4,
        paddingBottom: 8,
      }}
    >
      {imageUrl ? (
        <Image
          source={{ uri: imageUrl }}
          style={{
            width: "100%",
            height: (messageDimensions.screenWidth * 0.65) * 0.45,
            maxWidth: messageDimensions.maxMessageWidth,
            borderRadius: 4,
            backgroundColor: "rgba(0,0,0,0.2)",
            marginBottom: 8,
          }}
          resizeMode="cover"
        />
      ) : null}

      <View>
        <View style={{ marginBottom: 8 }}>
          <Typography
            size={16}
            weight="700"
            color={isCurrentUser ? SENDER_TEXT : RECEIVER_TEXT}
            style={{ lineHeight: 24, marginBottom: 8 }}
          >
            {productName}
          </Typography>
          {description ? (
            <Typography
              size={14}
              weight="400"
              color={isCurrentUser ? SENDER_TEXT_SEC : RECEIVER_TEXT_SEC}
              numberOfLines={2}
              style={{ lineHeight: 18, marginBottom: 8 }}
            >
              {description}
            </Typography>
          ) : null}
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <View style={{ marginRight: 4 }}>
              <Naira
                strokeWidth={1.5}
                color={isCurrentUser ? SENDER_TEXT : RECEIVER_TEXT}
                height={16}
                width={16}
              />
            </View>
            <Typography size={16} weight="500" color={isCurrentUser ? SENDER_TEXT : RECEIVER_TEXT}>
              {priceStr}
            </Typography>
            {isCartVariant && qty != null && qty > 0 && (
              <View
                style={{
                  marginLeft: 10,
                  backgroundColor: isCurrentUser ? "rgba(255,255,255,0.15)" : "rgba(255,255,255,0.1)",
                  paddingHorizontal: 8,
                  paddingVertical: 2,
                  borderRadius: 12,
                }}
              >
                <Typography size={13} weight="600" color={isCurrentUser ? SENDER_TEXT : RECEIVER_TEXT}>
                  Qty: {qty}
                </Typography>
              </View>
            )}
          </View>
        </View>

        {/* Footer: time + for receiver Reject/View; for sender time + status (+ optional recipient) */}
        {!inBlurView && (
          <>
            {isCurrentUser ? (
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  minHeight: 24,
                }}
              >
                {productStatus === "rejected" && (
                  <View
                    style={{
                      backgroundColor: REJECTED_PILL_BG,
                      paddingHorizontal: 4,
                      paddingVertical: 6,
                      borderRadius: 30,
                      borderWidth: 0.5,
                      borderColor: REJECTED_PILL_BG,
                      marginRight: 10,
                    }}
                  >
                    <Typography size={12} weight="400" color="#DADADA">
                      Rejected
                    </Typography>
                  </View>
                )}
                {productStatus === "removed" && (
                  <View
                    style={{
                      backgroundColor: REMOVED_PILL_BG,
                      paddingHorizontal: 8,
                      paddingVertical: 4,
                      borderRadius: 30,
                      marginRight: 10,
                    }}
                  >
                    <Typography size={12} weight="400" color="#DADADA">
                      Removed from cart
                    </Typography>
                  </View>
                )}
                <View style={{ flexDirection: "row", alignItems: "center", flex: 1, justifyContent: "flex-end" }}>
                  {recipientName && (
                    <>
                      {recipientAvatar ? (
                        <Image
                          source={{ uri: recipientAvatar }}
                          style={{ width: 16, height: 16, borderRadius: 16, marginRight: 4 }}
                          resizeMode="cover"
                        />
                      ) : null}
                      <Typography size={14} weight="500" color="#e7f3ff" style={{ marginRight: 4 }}>
                        {recipientName}
                      </Typography>
                      <Typography size={14} color={SENDER_TEXT_SEC} style={{ marginRight: 4 }}>•</Typography>
                    </>
                  )}
                  <Typography size={14} weight="500" color={SENDER_TEXT_SEC}>
                    {safeMessageTime(currentMessage?.createdAt)}
                  </Typography>
                  {messageStatus && (
                    <View style={{ width: 24, height: 24, alignItems: "center", justifyContent: "center" }}>
                      <MessageStatusIndicator status={messageStatus} size={20} />
                    </View>
                  )}
                </View>
              </View>
            ) : isCartVariant ? (
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                <View
                  style={{
                    backgroundColor: productStatus === "removed"
                      ? "rgba(107,114,128,0.2)"
                      : "rgba(18,136,252,0.15)",
                    paddingHorizontal: 10,
                    paddingVertical: 4,
                    borderRadius: 12,
                  }}
                >
                  <Typography size={13} weight="600" color={productStatus === "removed" ? "#9CA3AF" : "#1288FC"}>
                    {productStatus === "removed" ? "Removed from cart" : "Added to cart"}
                  </Typography>
                </View>
                <Typography size={14} weight="500" color={RECEIVER_TEXT_SEC}>
                  {safeMessageTime(currentMessage.createdAt)}
                </Typography>
              </View>
            ) : (
              <>
                <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 10 }}>
                  <Typography size={14} weight="500" color={RECEIVER_TEXT_SEC} style={{ flex: 1 }}>
                    {safeMessageTime(currentMessage.createdAt)}
                  </Typography>
                </View>
                <View style={{ flexDirection: "row", alignItems: "stretch", minHeight: 40 }}>
                  <Pressable
                    style={{ flex: 1, minWidth: 72, height: 40, borderRadius: 300, overflow: "hidden", justifyContent: "center", alignItems: "center", marginRight: 10 }}
                    onPress={() => {}}
                  >
                    <LinearGradient
                      colors={BUTTON_GRAY as [string, string]}
                      style={{ flex: 1, width: "100%", justifyContent: "center", alignItems: "center" }}
                      start={{ x: 0.5, y: 0 }}
                      end={{ x: 0.5, y: 1 }}
                    >
                      <Typography size={14} weight="600" color="#DADADA" numberOfLines={1}>
                        Reject
                      </Typography>
                    </LinearGradient>
                  </Pressable>
                  <Pressable
                    style={{ flex: 1, minWidth: 72, height: 40, borderRadius: 300, overflow: "hidden", justifyContent: "center", alignItems: "center" }}
                    onPress={() => onViewProduct?.(instantProduct)}
                  >
                    <LinearGradient
                      colors={BUTTON_BLUE as [string, string]}
                      style={{ flex: 1, width: "100%", justifyContent: "center", alignItems: "center" }}
                      start={{ x: 0.5, y: 0 }}
                      end={{ x: 0.5, y: 1 }}
                    >
                      <Typography size={14} weight="600" color="#DADADA" numberOfLines={1}>
                        View
                      </Typography>
                    </LinearGradient>
                  </Pressable>
                </View>
              </>
            )}
          </>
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
          <DateSeparator
            date={
              currentMessage.createdAt != null && !Number.isNaN(new Date(currentMessage.createdAt).getTime())
                ? new Date(currentMessage.createdAt)
                : new Date()
            }
          />
        </View>
      )}
      <TouchableOpacity
        activeOpacity={1}
        onLongPress={() => onLongPress(messageId)}
        onLayout={(e) => onLayout(messageId, e)}
        style={{
          width: "80%",
          alignSelf: isCurrentUser ? "flex-end" : "flex-start",
          paddingLeft: isCurrentUser ? 16 : 4,
          paddingRight: isCurrentUser ? 4 : 16,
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
            paddingLeft: isCurrentUser ? 16 : 4,
            paddingRight: isCurrentUser ? 4 : 16,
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
          {renderProductCard(false)}
        </Swipeable>
      </TouchableOpacity>
      <MessageDropdown
        visible={isDropdownOpen}
        onClose={onDropdownClose}
        options={menuItems}
        isCurrentUser={isCurrentUser}
        messageLayout={messageLayout}
        messageContent={<View style={{ width: "80%" }}>{renderProductCard(true)}</View>}
      />
    </Animated.View>
  );
};

export default ProductMessage;

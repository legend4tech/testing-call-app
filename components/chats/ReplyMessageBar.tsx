import Typography from "@/components/formatting/Typography";
import { Colors } from "@/constants/Colors";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  Image,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { IMessage } from "react-native-gifted-chat";
import CloseIcon from "../icons/CloseLight";
import HeadPhoneIcon from "../icons/HeadPhone";

interface ReplyMessageBarProps {
  message: IMessage | null;
  clearReply: () => void;
  isCurrentUser?: boolean;
}

const ReplyMessageBar: React.FC<ReplyMessageBarProps> = ({
  message,
  clearReply,
  isCurrentUser = false,
}) => {
  if (!message) return null;

  // Simple fade/slide animation for enter/exit
  const anim = useRef(new Animated.Value(0)).current;
  const slideY = anim.interpolate({ inputRange: [0, 1], outputRange: [8, 0] });

  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1,
      duration: 180,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [anim]);

  const handleClose = () => {
    Animated.timing(anim, {
      toValue: 0,
      duration: 150,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) clearReply();
    });
  };
  const messageText = message.text || "";
  // Check message.type, messageData.message_type, and root message_type for audio messages
  const messageData = (message as any).messageData || (message as any);
  const messageType =
    (message as any).type ||
    messageData?.message_type ||
    (message as any).message_type ||
    "text";
  const truncatedText =
    messageText.length > 50
      ? messageText.substring(0, 50) + "..."
      : messageText;

  // Access messageData for audio file information - check both messageData and root level
  const fileSize = messageData?.file_size || (message as any).file_size; // Size in bytes
  const duration =
    messageData?.duration_seconds || (message as any).duration_seconds;

  // Format file size for display
  const formatFileSize = (bytes: number | undefined) => {
    if (!bytes) return "";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const displaySize = formatFileSize(fileSize);

  // Format duration for display
  const formatDuration = (seconds: number | undefined) => {
    if (!seconds) return "";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const displayDuration = formatDuration(duration);
  console.log("displayDuration", displayDuration);
  console.log("displaySize", displaySize);

  // For non-sender text messages, use gradient border only
  const isNonSenderTextMessage = !isCurrentUser && messageType === "text";

  // Format message time
  const formatMessageTime = () => {
    if (!message.createdAt) return "";
    const date = new Date(message.createdAt);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const messageTime = formatMessageTime();

  const containerContent = (
    <View style={styles.content}>
      <View className="flex-row pt-2 justify-between items-center">
        <Typography size={14} weight="600" style={{ color: "#F7F7F7" }}>
          {isCurrentUser ? "You" : message.user.name || "User"}
        </Typography>
        <Pressable onPress={handleClose}>
          <CloseIcon fill="#8F8F8F" stroke="#8F8F8F" width={20} height={20} />
        </Pressable>
      </View>
      <View
        style={[
          { width: "100%", flexDirection: "row" },
          messageType === "text"
            ? { justifyContent: "flex-start" } // Text at left end
            : { justifyContent: "flex-end" }, // Image/video at right end
        ]}
      >
        {messageType === "image" && message.image && (
          <Image source={{ uri: message.image }} style={styles.previewImage} />
        )}
        {messageType === "audio" && (
          <View style={styles.audioPreview}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                flex: 1,
              }}
            >
              <Typography size={14} weight="500" style={{ color: "#F7F7F7" }}>
                Audio
              </Typography>
              {displaySize && (
                <Typography
                  size={14}
                  weight="500"
                  style={{ color: "#F7F7F7", marginLeft: 6 }}
                >
                  {displaySize}
                </Typography>
              )}
              {displayDuration && (
                <Typography
                  size={14}
                  weight="500"
                  style={{ color: "#F7F7F7", marginLeft: 6 }}
                >
                  {displayDuration}
                </Typography>
              )}
            </View>
            <HeadPhoneIcon />
          </View>
        )}
        {messageType === "video" && message.video && (
          <View style={styles.videoPreview}>
            <Ionicons name="videocam" size={14} color={Colors.gray.medium} />
            <Typography
              size={12}
              style={{ color: Colors.gray.medium, marginLeft: 4 }}
            >
              Video
            </Typography>
          </View>
        )}
        {messageType === "contact" && (
          <View style={styles.contactPreview}>
            <Ionicons name="person-circle-outline" size={20} color="#F7F7F7" />
            <View style={{ flex: 1, marginLeft: 8 }}>
              <Typography size={14} weight="500" style={{ color: "#F7F7F7" }}>
                {(() => {
                  const contactData =
                    messageData?.contact_data ||
                    (messageData?.message_text
                      ? (() => {
                          try {
                            return JSON.parse(messageData.message_text);
                          } catch {
                            return null;
                          }
                        })()
                      : null);
                  return contactData?.name || "Contact";
                })()}
              </Typography>
              <Typography size={12} style={{ color: Colors.gray.medium }}>
                Contact
              </Typography>
            </View>
          </View>
        )}
        {(messageType === "file" || messageType === "document") && (
          <View style={styles.filePreview}>
            <Ionicons name="document-text-outline" size={20} color="#F7F7F7" />
            <View style={{ flex: 1, marginLeft: 8 }}>
              <Typography
                size={14}
                weight="500"
                style={{ color: "#F7F7F7" }}
                numberOfLines={1}
              >
                {messageData?.file_name || "Document"}
              </Typography>
              <Typography size={12} style={{ color: Colors.gray.medium }}>
                Document
              </Typography>
            </View>
          </View>
        )}
        {messageType === "text" && (
          <View style={{ flex: 1, paddingTop: 4 }}>
            <Typography
              size={14}
              weight="400"
              style={{ color: Colors.gray.medium }}
              numberOfLines={1}
            >
              {truncatedText}
            </Typography>
            {messageTime && (
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "flex-end",
                  marginTop: 2,
                }}
              >
                <Typography
                  size={14}
                  weight="500"
                  style={{ color: Colors.gray.medium }}
                >
                  {messageTime}
                </Typography>
              </View>
            )}
          </View>
        )}
      </View>
    </View>
  );

  // For non-sender text messages, wrap with gradient border only
  if (isNonSenderTextMessage) {
    return (
      <Animated.View
        style={{ opacity: anim, transform: [{ translateY: slideY }] }}
      >
        <LinearGradient
          colors={["#1288FC", "#0B5297"]}
          style={styles.gradientBorderContainer}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <View style={styles.gradientBorderInner}>{containerContent}</View>
        </LinearGradient>
      </Animated.View>
    );
  }

  // For all other messages, use the gradient as background (current design)
  return (
    <Animated.View
      style={{ opacity: anim, transform: [{ translateY: slideY }] }}
    >
      <LinearGradient colors={["#1288FC", "#0B5297"]} style={styles.container}>
        {containerContent}
      </LinearGradient>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    // backgroundColor: Colors.background,
    paddingHorizontal: 2,
    // paddingVertical: 2,
    height: 80,
    marginHorizontal: 16,
    borderRadius: 12,
    overflow: "hidden", // keep rounded corners visible
    // borderTopColor: Colors.lightGray,
    alignItems: "center",
  },
  leftBorder: {
    width: 3,
    borderRadius: 2,
    marginRight: 12,
    height: "100%",
  },
  content: {
    flex: 1,
    height: "94%",
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: Colors.primary.main,
  },
  gradientBorderContainer: {
    flexDirection: "row",
    paddingHorizontal: 0.8, // Thin visible gradient border
    paddingVertical: 0.8,
    height: 80,

    marginHorizontal: 16,
    borderRadius: 12,
    overflow: "hidden", // clip to curved edge
    alignItems: "center",
  },
  gradientBorderInner: {
    flex: 1,
    height: "100%",
    borderRadius: 11, // match outer radius minus thin border
    backgroundColor: Colors.primary.main,
    overflow: "hidden",
    // Ensure inner content doesn't overlap gradient border
    margin: 0,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
  },
  replyIcon: {
    marginRight: 4,
  },
  messagePreview: {
    // flexDirection: 'row',
    // alignItems: 'center',
  },
  previewImage: {
    width: 40,
    height: 40,
    borderRadius: 4,
  },
  audioPreview: {
    flexDirection: "row",
    paddingTop: 8,
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
    minHeight: 30,
  },
  videoPreview: {
    flexDirection: "row",
    alignItems: "center",
  },
  contactPreview: {
    flexDirection: "row",
    paddingTop: 8,
    alignItems: "center",
    width: "100%",
    minHeight: 30,
  },
  filePreview: {
    flexDirection: "row",
    paddingTop: 8,
    alignItems: "center",
    width: "100%",
    minHeight: 30,
  },
  closeButton: {
    padding: 4,
    marginLeft: 8,
  },
});

export default ReplyMessageBar;

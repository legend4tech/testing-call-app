import Typography from "@/components/formatting/Typography";
import { Colors } from "@/constants/Colors";
import { KeywordChatRequestDto } from "@/helpers/types/chats/chatRequest.type";
import { getInitials } from "@/helpers/utils/getInitials";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Image, Pressable, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { formatTimestamp } from "@/utils/helpers";

interface PendingRequestCardProps {
  request: KeywordChatRequestDto;
  isLast?: boolean;
  onPress?: (request: KeywordChatRequestDto) => void;
}

const PendingRequestCard: React.FC<PendingRequestCardProps> = ({
  request,
  isLast,
  onPress,
}) => {
  const hasImage = request.keyword_image_url && request.keyword_image_url.trim() !== "";
  const initials = getInitials(request.keyword_name || "");

  // Format the image URL if needed
  const getImageSource = () => {
    if (!hasImage) return null;
    const imageUrl = request.keyword_image_url;
    if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
      return { uri: imageUrl };
    } else {
      return { uri: `https://api.kudicall.com/${imageUrl}` };
    }
  };

  const imageSource = getImageSource();

  return (
    <Pressable
      onPress={() => onPress?.(request)}
      className="flex-row items-center"
      style={{ paddingVertical: 8 }}
    >
      {/* Profile Image - same as ChatCard */}
      <View className="w-10 h-10 relative mr-3">
        {imageSource ? (
          <Image source={imageSource} className="h-10 w-10 rounded-full" />
        ) : (
          <LinearGradient
            colors={["#1288FC", "#0B5297"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Typography size={16} weight="600" color={Colors.white.mediumLight}>
              {initials || "?"}
            </Typography>
          </LinearGradient>
        )}
        {/* Waiting indicator (orange) instead of online indicator */}
        <View 
          className="h-2.5 w-2.5 border border-white rounded-full absolute right-1"
          style={{ backgroundColor: "#F59E0B" }}
        />
      </View>

      {/* Content - same structure as ChatCard */}
      <View className={`flex-1 ${!isLast ? "border-b-[0.3px] border-b-[#292929] pb-2" : ""}`}>
        <View className="flex-row items-center" style={{ minWidth: 0 }}>
          <View className="flex-row items-center" style={{ flex: 1, minWidth: 0, marginRight: 8 }}>
            <Typography
              numberOfLines={1}
              ellipsizeMode="tail"
              size={18}
              weight="500"
              style={{
                textTransform: "capitalize",
                flexShrink: 1,
                minWidth: 0,
              }}
              color={Colors.white.light}
            >
              Waiting for vendor to reply
            </Typography>
            {/* Timestamp on the right */}
            <View style={{ flexShrink: 0, marginLeft: "auto" }}>
              {request.created_at && (
                <Typography size={12} weight="400" color={Colors.gray.medium2}>
                  {formatTimestamp(request.created_at)}
                </Typography>
              )}
            </View>
          </View>
        </View>

        {/* Message preview row */}
        <View className="flex-row items-center gap-x-5 justify-between">
          <View className="flex-row items-center" style={{ flexShrink: 1 }}>
            {/* Double check mark icon */}
            <Ionicons
              name="checkmark-done"
              size={16}
              color={Colors.gray.medium2}
              style={{ marginRight: 4 }}
            />
            <Typography
              numberOfLines={1}
              size={16}
              weight="400"
              style={{ flexShrink: 1 }}
              color={Colors.gray.medium2}
            >
              {request.initial_message_text || "Message sent"}
            </Typography>
          </View>
        </View>
      </View>
    </Pressable>
  );
};

export default PendingRequestCard;

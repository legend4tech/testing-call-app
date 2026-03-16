import Typography from "@/components/formatting/Typography";
import { Colors } from "@/constants/Colors";
import { KeywordChatRequestDto } from "@/helpers/types/chats/chatRequest.type";
import { getInitials } from "@/helpers/utils/getInitials";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Image, Pressable, View } from "react-native";
import { formatTimestamp } from "@/utils/helpers";

interface IncomingRequestCardProps {
  request: KeywordChatRequestDto;
  isLast?: boolean;
  onPress?: (request: KeywordChatRequestDto) => void;
}

const IncomingRequestCard: React.FC<IncomingRequestCardProps> = ({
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
            colors={["#00B4A0", "#006C60"]}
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
        {/* Online indicator (green) for incoming request */}
        <View 
          className="h-2.5 w-2.5 border border-white rounded-full absolute right-1"
          style={{ backgroundColor: "#006C60" }}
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
              Incoming request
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
          <Typography
            numberOfLines={1}
            size={16}
            weight="400"
            style={{ flexShrink: 1 }}
            color={Colors.gray.medium2}
          >
            {request.initial_message_text || "New chat request"}
          </Typography>
          {/* New request indicator badge */}
          <LinearGradient
            style={{
              width: 21,
              height: 21,
              borderRadius: 10,
              alignItems: "center",
              justifyContent: "center",
            }}
            colors={["#00B4A0", "#006C60"]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0, y: 0.5 }}
            className="rounded-full justify-center items-center min-w-[20px] h-5 px-1.5 ml-2"
          >
            <Typography numberOfLines={1} size={12} weight="700" color={Colors.white.light}>
              1
            </Typography>
          </LinearGradient>
        </View>
      </View>
    </Pressable>
  );
};

export default IncomingRequestCard;

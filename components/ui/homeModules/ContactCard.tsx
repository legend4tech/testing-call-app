import Typography from "@/components/formatting/Typography";
import { CallIcon } from "@/components/icons/CallIcon";
import { ChatSvg } from "@/components/icons/Chat";
import { Colors } from "@/constants/Colors";
import Icons from "@/constants/Icons";
import { CallLogData } from "@/helpers/types/contact.types";
import React from "react";
import { Image, TouchableOpacity, View } from "react-native";

type ContactItem = {
  id: number;
  name: string;
  image_url?: string;
  logo_image_url?: string;
};
type KeywordItem = {
  id: number;
  name: string;
  image_url?: string;
  logo_image_url?: string;
  total_stores?: number;
};
interface ContactCardProps {
  data: CallLogData | ContactItem | KeywordItem;
  onPress?: () => void;
  onLongPress?: () => void;
  onCallBtnPress?: () => void;
  isSelected?: boolean;
  marginB?: number;
  opacity?: number;
  weight?:
    | "normal"
    | "bold"
    | "100"
    | "200"
    | "300"
    | "400"
    | "500"
    | "600"
    | "700"
    | "800"
    | "900";
  nonMember?: boolean;
  inFavorite?: boolean;
  notInFavorite?: boolean;
  inviteAction?: () => void;
  lastChild: boolean;
  fontSize?: number;
  dividerLineHeight?: number;
  showRightItem?: boolean;
  onlyChat?: boolean;
  onChatPress?: () => void;
  showIcons?: boolean;
  customRightItem?: React.ReactNode;
  showVendorCount?: boolean;
}

export const ContactCard: React.FC<ContactCardProps> = ({
  data,
  customRightItem,
  weight,
  onChatPress,
  fontSize,
  onPress,
  onLongPress,
  showRightItem = true,
  lastChild,
  opacity = 1,
  onCallBtnPress,
  isSelected,
  marginB = 20,
  nonMember = false,
  onlyChat = false,
  inFavorite = false,
  notInFavorite = false,
  inviteAction,
  dividerLineHeight = 12,
  showIcons = true,
  showVendorCount = false,
}) => {
  // Get vendor count from data if available
  const vendorCount = (data as KeywordItem)?.total_stores;
  const renderRightContent = () => {
    if (customRightItem) return customRightItem;
    if (nonMember) {
      return (
        <TouchableOpacity onPress={inviteAction}>
          <Typography color="#0D5FB0" size={18} weight="400">
            Invite
          </Typography>
        </TouchableOpacity>
      );
    }
    if (notInFavorite) {
      return (
        <TouchableOpacity>
          <Image
            source={Icons.favorite}
            className="h-6 w-6"
            style={{ opacity }}
          />
        </TouchableOpacity>
      );
    }
    if (showIcons === true) {
      return (
        <View className="flex-row justify-between mb-[-6px] items-start gap-6">
          {inFavorite && (
            <Image source={Icons.favoriteFilled} className="h-6 w-6" />
          )}
          <TouchableOpacity activeOpacity={0.6} onPress={onChatPress}>
            <ChatSvg
              width={24}
              height={24}
              fillColor={Colors.gray.medium}
              strokeColor={Colors.gray.medium}
            />
          </TouchableOpacity>
          {!onlyChat && (
            <TouchableOpacity activeOpacity={0.6} onPress={onCallBtnPress}>
              <CallIcon />
            </TouchableOpacity>
          )}
        </View>
      );
    }

    return null;
  };

  return (
    <View style={{ marginBottom: 8 }}>
      <TouchableOpacity
        onPress={onPress}
        onLongPress={onLongPress}
        activeOpacity={0.6}
        className={`flex-row justify-between items-center ${isSelected ? "bg-black-700 px-1 py-2 " : ""} rounded-xl`}
      >
        <View className={`w-14 h-14 relative mr-3`} style={{ marginBottom: 0 }}>
          <Image
          
            source={
              (() => {
                const url = data?.image_url || data?.logo_image_url;
                const isValidUri = url && typeof url === "string" && (url.startsWith("http://") || url.startsWith("https://"));
                return isValidUri ? { uri: url } : Icons.profile;
              })()
            }
            className="w-full h-full rounded-full"
          />
          <View className="bg-[#006C60] h-2.5 w-2.5 border border-white rounded-full absolute right-1" />
        </View>

        <View
          className={`flex-row flex-1 gap-x-4 items-center justify-between `}
        >
          <Typography
            size={fontSize ? fontSize : 18}
            weight={weight ? weight : "500"}
            numberOfLines={1}
            ellipsizeMode="tail"
            color=""
            style={{
              color: Colors.white.light,
              flexShrink: 1,
              textTransform: "capitalize",
            }}
          >
            {data?.name || ""}{showVendorCount && vendorCount !== undefined ? ` (${vendorCount})` : ""}
          </Typography>
          {showRightItem && renderRightContent()}
        </View>
      </TouchableOpacity>

      {/* Border View - shows for all items except last in section */}
      {!lastChild && (
        <View
          style={{
            height: 0.5,
            backgroundColor: "#3A3A3A",
            marginLeft: 62, // Offset to align with text (50px image + 12px margin)
            marginTop: 12,
          }}
        />
      )}
    </View>
  );
};

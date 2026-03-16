import Typography from "@/components/formatting/Typography";

import { CallIcon } from "@/components/icons/CallIcon";

import { ChatSvg } from "@/components/icons/Chat";

import { Naira } from "@/components/icons/Naira";

import { Colors } from "@/constants/Colors";

import { formatNaira, formatName } from "@/helpers/utils/utils";

import React, { memo } from "react";

import { Image, TouchableOpacity, View } from "react-native";

import GradientText from "../GradientText";

interface KitchenCardProps {
  data: any;

  onPress?: () => void;

  opacity?: number;

  lastChild: any;

  onCallPress?: () => void;

  onChatPress?: () => void;
}

export const KitchenCard = memo(
  ({
    onPress,
    data,
    lastChild,
    opacity,
    onCallPress,
    onChatPress,
  }: KitchenCardProps) => {
    const defaultColors = [
      { colors: ["#D37A39", "#B45007"] },

      { colors: ["#1288FC", "#0B5297"] },

      { colors: ["#12B76A", "#00695C"] },

      { colors: ["#8F8F8F", "#6A6A6A"] },
    ];

    const displayPics = [
      "https://res.cloudinary.com/dlmrfu7uw/image/upload/v1756488569/jollof_fp4ixm.jpg",

      "https://res.cloudinary.com/dlmrfu7uw/image/upload/v1756488568/iphone_cz6kac.jpg",

      "https://res.cloudinary.com/dlmrfu7uw/image/upload/v1756488565/electrician_zz2nnf.jpg",

      "https://res.cloudinary.com/dlmrfu7uw/image/upload/v1756488569/jollof_fp4ixm.jpg",
    ];

    const getColorByIconId = (iconId: number) => {
      if (iconId === 1 || iconId === 2) return defaultColors[0].colors;

      if (iconId === 3) return defaultColors[1].colors;

      if (iconId === 4) return defaultColors[2].colors;

      if (iconId === 5) return defaultColors[3].colors;

      return defaultColors[0].colors;
    };

    const getBgColorByIconId = (iconId: number) => {
      const color = getColorByIconId(iconId)[0] || defaultColors[0].colors[0];

      return `${color}1A`;
    };

    // Safe value getters with proper type checking
    // Handle both flat structure and nested store structure

    const getStoreName = () => {
      // Check nested store object first, then flat structure
      const name = formatName(
        data?.store?.name || data?.store_name || data?.name || ""
      );

      if (typeof name === "string") return name;

      if (typeof name === "number") return String(name);

      return "Unknown Store";
    };

    const getDistance = () => {
      // Check nested store object first, then flat structure
      const distance = data?.distance_km ?? data?.distance;

      if (distance === null || distance === undefined) return "0";

      const numDistance =
        typeof distance === "number" ? distance : parseFloat(distance);

      if (isNaN(numDistance)) return "0";

      return String(Math.ceil(numDistance));
    };

    const getPrice = () => {
      // Check nested store object first, then flat structure
      const price = data?.average_price ?? data?.price;

      if (price === null || price === undefined) return null;

      const numPrice = typeof price === "number" ? price : parseFloat(price);

      if (isNaN(numPrice)) return null;

      return String(Math.round(numPrice));
    };

    const getRating = () => {
      // Check nested store object first (reviews.average_rating), then flat structure
      const rating = data?.reviews?.average_rating ?? data?.rating;

      if (rating === null || rating === undefined) return null;

      if (typeof rating === "string") return rating;

      if (typeof rating === "number") return String(rating);

      return null;
    };

    const getImageUri = () => {
      // Check nested store object first, then flat structure
      const uri =
        data?.store?.logo_image_url ??
        data?.store?.image_url ??
        data?.image_url ??
        data?.image;

      if (uri && typeof uri === "string") return uri;

      const normalId = data?.normalID || 0;

      return displayPics[normalId % displayPics.length];
    };

    const TagContainer = ({ data }: { data: any }) => {
      // Check for labels first (from API), then remark (from dummy data), then category_names
      const labels = data?.labels;
      const remarks = data?.remark;

      // Use labels if available, otherwise use remark
      const tagsToRender = labels || remarks;

      if (
        !tagsToRender ||
        !Array.isArray(tagsToRender) ||
        tagsToRender.length === 0
      ) {
        return null;
      }

      return (
        <View className="flex-row flex-wrap gap-1 mt-1">
          {tagsToRender.map((item: any, index: number) => {
            // Handle different data structures
            let labelText = "";
            let iconId = 1;

            // Check if item is an object with label property (labels or remark format)
            if (item && typeof item === "object") {
              if (item.label) {
                if (typeof item.label === "string") {
                  labelText = item.label;
                } else if (typeof item.label === "number") {
                  labelText = String(item.label);
                } else {
                  return null;
                }
                iconId = item.iconId || 1;
              } else if (typeof item === "string") {
                // Handle case where labels might be an array of strings
                labelText = item;
                iconId = 1;
              } else {
                return null;
              }
            } else if (typeof item === "string") {
              // Handle case where labels is an array of strings
              labelText = item;
              iconId = 1;
            } else {
              return null;
            }

            const textColor = getColorByIconId(iconId);
            const bgColor = getBgColorByIconId(iconId);

            return (
              <View
                key={item?.id || `tag-${index}`}
                className="flex-row items-center rounded-[20px] px-2 h-4"
                style={{ backgroundColor: bgColor }}
              >
                <GradientText
                  text={labelText}
                  size={10}
                  weight="400"
                  colors={textColor}
                />
              </View>
            );
          })}
        </View>
      );
    };

    const priceValue = getPrice();

    const ratingValue = getRating();

    return (
      <TouchableOpacity activeOpacity={0.6} onPress={onPress} className="mb-1 rounded-[12px] w-full">
        <View className={`flex-row items-center  w-full pb-[5px]`}>
          <View className="w-[65px] mt-[5px] h-[65px] relative">
            <Image
              source={{ uri: getImageUri() }}
              resizeMode="cover"
              style={{ width: "100%", height: "100%", borderRadius: 8 }}
            />

            <View className="bg-[#006C60] h-3 w-3 border border-white rounded-full absolute -right-1 -top-1" />
          </View>

          <View></View>

          <View
            className={`ml-2 mt-0 flex-1 items-center flex-row justify-between  gap-x-6 h-[65px] `}
          >
            <View className="flex-1 ">
              {/* Store Name - Fixed Height */}

              <View className="flex-row items-center">
                <Typography
                  size={18}
                  weight="500"
                  style={{
                    color: Colors.white.light,

                    fontFamily: "Nunito",

                    flexShrink: 1,

                    textTransform: "capitalize",
                  }}
                  numberOfLines={1}
                >
                  {getStoreName()}
                </Typography>

                <Typography
                  size={12}
                  weight="400"
                  style={{ color: Colors.gray.medium, fontFamily: "Nunito" }}
                >
                  {` - ${getDistance()}km away`}
                </Typography>
              </View>

              <View className="flex-row items-center justify-start">
                {priceValue ? (
                  <>
                    <Typography
                      size={10}
                      weight="400"
                      style={{
                        color: Colors.gray.medium,
                        fontFamily: "Nunito",
                        marginRight: 3,
                      }}
                    >
                      From
                    </Typography>

                    <View className="flex-row items-center">
                      <Naira width={8} color="#8F8F8F" height={9} />

                      <Typography
                        size={10}
                        weight="400"
                        style={{
                          color: Colors.gray.medium,
                          fontFamily: "Nunito",
                        }}
                      >
                        {formatNaira(priceValue)}
                      </Typography>
                    </View>

                    {ratingValue && (
                      <>
                        <Typography
                          size={14}
                          weight="400"
                          style={{
                            color: Colors.gray.medium,

                            fontFamily: "Nunito",

                            marginHorizontal: 3,
                          }}
                        >
                          •
                        </Typography>

                        <Typography
                          size={10}
                          weight="400"
                          style={{
                            color: Colors.gray.medium,
                            fontFamily: "Nunito",
                          }}
                        >
                          {ratingValue}
                        </Typography>
                      </>
                    )}
                  </>
                ) : (
                  // Empty placeholder to maintain height

                  <View />
                )}
              </View>

              {/* Tag Container - Fixed Height */}

              <View>
                <TagContainer key={data?.id || "tags"} data={data} />
              </View>
            </View>

            <View className="flex-row justify-between  items-start gap-5">
              <TouchableOpacity activeOpacity={0.6} onPress={onChatPress || (() => {})}>
                <ChatSvg
                  width={24}
                  height={24}
                  fillColor={Colors.gray.medium}
                  strokeColor={Colors.gray.medium}
                />
              </TouchableOpacity>

              <TouchableOpacity activeOpacity={0.6} onPress={onCallPress || (() => {})}>
                <CallIcon
                  width={24}
                  height={24}
                  fillColor={Colors.gray.medium}
                />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Divider line at the bottom - aligned with content area, hidden for last child */}

        {!lastChild && (
          <View className="flex-row">
            <View className="w-[65px]" />

            <View className="ml-2 flex-1">
              <View
                className="h-[0.3px]"
                style={{ backgroundColor: "#292929" }}
              />
            </View>
          </View>
        )}
      </TouchableOpacity>
    );
  }
);

KitchenCard.displayName = "KitchenCard";

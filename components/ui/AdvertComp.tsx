import React, { useState } from "react";

import { TouchableOpacity, View } from "react-native";

import { Colors } from "@/constants/Colors";

import Typography from "@/components/formatting/Typography";

import images from "@/constants/images";
import { Image, ImageBackground } from "expo-image";
import { CloseIcon } from "../icons/CloseIcon";
import { useAdvertDismiss } from "./useAdvertDismiss";
import { DeleteModal } from "@/components/modals/DeleteModal";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { router } from "expo-router";

const AdvertComp = ({
  title = "Get verified, get discovered",
  image = images.Bgpattern,
  handlePress,
  description,
  actionText = "Complete KYC",
  onActionBtnClick,
  dismissId = "advert:kyc-banner",
  scopeKey,
  showConfirmModal = true, // New prop to enable/disable confirmation modal
  modalTitle = "Remove advertisement?",
  modalDescription = "Are you sure you want to remove this advertisement?",
}: {
  title?: string;
  image?: any;
  handlePress?: () => void;
  description?: string;
  actionText?: string;
  onActionBtnClick?: () => void;
  dismissId?: string;
  scopeKey?: string; // e.g., 'product-tab' or 'service-tab' to separate dismissal
  showConfirmModal?: boolean; // Enable/disable confirmation modal
  modalTitle?: string; // Custom modal title
  modalDescription?: string; // Custom modal description
}) => {
  const [showRemoveModal, setShowRemoveModal] = useState(false);
  const computedDismissKey = scopeKey ? `${dismissId}:${scopeKey}` : dismissId;
  const { dismissed, dismiss } = useAdvertDismiss(computedDismissKey);
  const userInfo = useSelector((state: RootState) => state.user.userInfo);

  // console.log("userInfo",JSON.stringify(userInfo, null, 2))
  
  // Don't show the banner if user has completed KYC
  if (userInfo?.is_kyc_verified) {
    return null;
  }

  const onClose = () => {
    if (showConfirmModal) {
      // Show confirmation modal instead of directly dismissing
      setShowRemoveModal(true);
    } else {
      // Direct dismissal if confirmation is disabled
      dismiss();
      handlePress?.();
    }
  };

  const handleConfirmRemove = () => {
    dismiss();
    handlePress?.();
    setShowRemoveModal(false);
  };

  const handleCancel = () => {
    // Just close the modal, don't dismiss
    setShowRemoveModal(false);
  };

  if (dismissed) return null;

  return (
    <>
      <ImageBackground
        source={image}
        contentFit="cover"
        style={{
          height: 132,
          marginBottom: 12,
          marginTop: 24,
          borderRadius: 20,
          backgroundColor: "#144C4F",
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Left content */}
        <View className="flex-row items-start p-3 flex-1">
          <View className=" ">
            <View className="">
              <View className="gap-y-[2px]">
                <Typography
                  size={17}
                  weight="700"
                  numberOfLines={1}
                  color={Colors.white.medium}
                >
                  {title}
                </Typography>

                <Typography size={14} weight="400" color={"#B8B8B8"}>
                  {description}
                </Typography>

                <TouchableOpacity 
                  className="py-[6px] mt-2 flex-row rounded-full px-4 justify-center items-center bg-primary w-[120px]"
                  onPress={() => {
                    // router.push("/(account)/Verification");
                    onActionBtnClick?.();
                  }}
                >
                  <Typography
                    size={14}
                    weight="600"
                    color={Colors.white.medium}
                  >
                    {actionText}
                  </Typography>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>

        <Image
          source={{
            uri: "https://res.cloudinary.com/dlmrfu7uw/image/upload/q_auto:best,f_auto,w_320,dpr_2.0/v1764853595/vendor_cdbwpb.png",
          }}
          style={{
            position: "absolute",
            width: 160,
            height: 132,
            borderTopRightRadius: 20,
            borderBottomRightRadius: 20,
            right: 0,
            top: 0,
          }}
          contentFit="cover"
          cachePolicy="memory-disk"
          priority="high"
          transition={200}
        />

        <TouchableOpacity
          className="absolute top-2 right-2 z-10"
          onPress={onClose}
        >
          <CloseIcon stroke="#8F8F8F" width={22} height={22} />
        </TouchableOpacity>
      </ImageBackground>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <DeleteModal
          visible={showRemoveModal}
          onClose={handleCancel}
          onDelete={handleConfirmRemove}
          title={modalTitle}
          description={modalDescription}
        />
      )}
    </>
  );
};

export default AdvertComp;

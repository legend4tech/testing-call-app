import { useCallback } from "react";
import { Alert, Keyboard, Linking, Platform } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { SharedValue, withTiming } from "react-native-reanimated";

interface UseMediaPickerProps {
  // State setters
  setShowAttachmentView: React.Dispatch<React.SetStateAction<boolean>>;
  setAttachmentViewHeight: React.Dispatch<React.SetStateAction<number>>;
  setShowImagePreview: React.Dispatch<React.SetStateAction<boolean>>;
  setPreviewImageUri: React.Dispatch<React.SetStateAction<string | null>>;
  setPreviewImageMimeType: React.Dispatch<React.SetStateAction<string>>;
  setPreviewImageFileName: React.Dispatch<
    React.SetStateAction<string | undefined>
  >;
  setShowCustomView: React.Dispatch<React.SetStateAction<boolean>>;
  // Animated values
  attachmentHeight: SharedValue<number>;
  // State values
  showAttachmentView: boolean;
  keyboardHeight: number;
  // Functions
  sendFileMessage: (
    fileUri: string,
    mimeType: string,
    fileName?: string,
  ) => Promise<void>;
  // Data for navigation
  data: string | undefined;
  userData: { name?: string; store_name?: string } | null;
}

interface UseMediaPickerReturn {
  openPhotoGallery: () => Promise<void>;
  openDocumentPicker: () => Promise<void>;
  openCamera: () => Promise<void>;
  handleAttachSelect: (option: { action: string }) => void;
  toggleAttachmentView: () => void;
}

export default function useMediaPicker({
  setShowAttachmentView,
  setAttachmentViewHeight,
  setShowImagePreview,
  setPreviewImageUri,
  setPreviewImageMimeType,
  setPreviewImageFileName,
  setShowCustomView,
  attachmentHeight,
  showAttachmentView,
  keyboardHeight,
  sendFileMessage,
  data,
  userData,
}: UseMediaPickerProps): UseMediaPickerReturn {
  // Helper to close attachment view with animation
  const closeAttachmentView = useCallback(() => {
    setShowAttachmentView(false);
    attachmentHeight.value = withTiming(0, { duration: 250 });
    setTimeout(() => {
      setAttachmentViewHeight(0);
    }, 250);
  }, [attachmentHeight, setShowAttachmentView, setAttachmentViewHeight]);

  // Open photo gallery
  const openPhotoGallery = useCallback(async () => {
    try {
      // Check current permission status
      const { status: currentStatus } =
        await ImagePicker.getMediaLibraryPermissionsAsync();

      let finalStatus = currentStatus;

      // Request permission if not already granted
      if (currentStatus !== "granted") {
        const { status: requestedStatus } =
          await ImagePicker.requestMediaLibraryPermissionsAsync();
        finalStatus = requestedStatus;
      }

      if (finalStatus !== "granted") {
        Alert.alert(
          "Permission Required",
          "Gallery permission is required to select images. Please enable it in your device settings.",
          [
            { text: "Cancel", style: "cancel" },
            {
              text: "Open Settings",
              onPress: () => {
                if (Platform.OS === "android") {
                  Linking.openSettings();
                } else {
                  Linking.openURL("app-settings:");
                }
              },
            },
          ],
        );
        return;
      }

      // Launch image library - allow both images and videos
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images", "videos"],
        allowsEditing: false,
        allowsMultipleSelection: false,
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        const mimeType =
          asset.mimeType ||
          (asset.type === "video" ? "video/mp4" : "image/jpeg");

        // Close attachment view
        closeAttachmentView();

        // Only show preview for images, videos can be sent immediately
        if (mimeType.startsWith("image/")) {
          // Show preview for images
          setPreviewImageUri(asset.uri);
          setPreviewImageMimeType(mimeType);
          setPreviewImageFileName(asset.fileName || undefined);
          setShowImagePreview(true);
        } else {
          // Send videos and other files immediately
          await sendFileMessage(
            asset.uri,
            mimeType,
            asset.fileName || undefined,
          );
        }
      }
    } catch (error) {
      console.error("Error opening photo gallery:", error);
      Alert.alert(
        "Error",
        "Failed to access photo gallery. Please try again.",
        [{ text: "OK" }],
      );
    }
  }, [
    closeAttachmentView,
    sendFileMessage,
    setPreviewImageUri,
    setPreviewImageMimeType,
    setPreviewImageFileName,
    setShowImagePreview,
  ]);

  // Open document picker
  const openDocumentPicker = useCallback(async () => {
    try {
      // Launch document picker
      const result = await DocumentPicker.getDocumentAsync({
        type: "*/*", // Allow all file types
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        const mimeType = asset.mimeType || "application/octet-stream";

        // Close attachment view
        closeAttachmentView();

        // Upload and send file immediately
        await sendFileMessage(asset.uri, mimeType, asset.name || undefined);
      }
    } catch (error) {
      console.error("Error opening document picker:", error);
      Alert.alert("Error", "Failed to access documents. Please try again.", [
        { text: "OK" },
      ]);
    }
  }, [closeAttachmentView, sendFileMessage]);

  // Open camera
  const openCamera = useCallback(async () => {
    try {
      // Check current camera permission status
      const { status: currentStatus } =
        await ImagePicker.getCameraPermissionsAsync();

      let finalStatus = currentStatus;

      // Request permission if not already granted
      if (currentStatus !== "granted") {
        const { status: requestedStatus } =
          await ImagePicker.requestCameraPermissionsAsync();
        finalStatus = requestedStatus;
      }

      if (finalStatus !== "granted") {
        Alert.alert(
          "Permission Required",
          "Camera permission is required to take photos. Please enable it in your device settings.",
          [
            { text: "Cancel", style: "cancel" },
            {
              text: "Open Settings",
              onPress: () => {
                if (Platform.OS === "android") {
                  Linking.openSettings();
                } else {
                  Linking.openURL("app-settings:");
                }
              },
            },
          ],
        );
        return;
      }

      // Launch camera - allow both photo and video
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images", "videos"],
        allowsEditing: false,
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        const mimeType =
          asset.mimeType ||
          (asset.type === "video" ? "video/mp4" : "image/jpeg");

        // Close attachment view
        closeAttachmentView();

        // Only show preview for images, videos can be sent immediately
        if (mimeType.startsWith("image/")) {
          // Show preview for images
          setPreviewImageUri(asset.uri);
          setPreviewImageMimeType(mimeType);
          setPreviewImageFileName(asset.fileName || undefined);
          setShowImagePreview(true);
        } else {
          // Send videos and other files immediately
          await sendFileMessage(
            asset.uri,
            mimeType,
            asset.fileName || undefined,
          );
        }
      }
    } catch (error) {
      console.error("Error opening camera:", error);
      Alert.alert("Error", "Failed to access camera. Please try again.", [
        { text: "OK" },
      ]);
    }
  }, [
    closeAttachmentView,
    sendFileMessage,
    setPreviewImageUri,
    setPreviewImageMimeType,
    setPreviewImageFileName,
    setShowImagePreview,
  ]);

  // Handle attachment option selection
  const handleAttachSelect = useCallback(
    (option: { action: string }) => {
      switch (option.action) {
        case "gallery":
          openPhotoGallery();
          break;
        case "location":
          router.push({
            pathname: "/(chats)/LiveLocation",
            params: {
              data: data || (userData ? JSON.stringify(userData) : undefined),
            },
          });
          break;
        case "store":
          router.push("/(chats)/AttachmentStore");
          break;
        case "contact":
          router.push({
            pathname: "/DefaultCall",
            params: {
              showContacts: "true",
              shareContact: "true",
            },
          });
          break;
        case "camera":
          openCamera();
          break;
        case "audio":
          break;
        case "document":
          openDocumentPicker();
          break;
        case "wallet":
          router.push("/(chats)/AttachmentWallet");
          break;
      }
    },
    [openPhotoGallery, openCamera, openDocumentPicker, data, userData],
  );

  // Toggle attachment view visibility
  const toggleAttachmentView = useCallback(() => {
    if (showAttachmentView) {
      // Animate out smoothly
      attachmentHeight.value = withTiming(0, { duration: 250 });
      setTimeout(() => {
        setShowAttachmentView(false);
        setAttachmentViewHeight(0);
      }, 250);
    } else {
      // Always dismiss keyboard first
      Keyboard.dismiss();
      setShowCustomView(false);
      // Reduced height: 240 instead of 300, 220 instead of 280
      const defaultHeight =
        Platform.OS === "android"
          ? 240
          : keyboardHeight > 0
            ? Math.min(keyboardHeight, 240)
            : 220;

      // Set state immediately on Android for better visibility
      if (Platform.OS === "android") {
        // Set height value immediately before showing view to ensure it's visible
        attachmentHeight.value = defaultHeight;
        setAttachmentViewHeight(defaultHeight);
        setShowAttachmentView(true);
        // Small delay to ensure view is mounted, then animate for smoothness
        setTimeout(() => {
          attachmentHeight.value = withTiming(defaultHeight, { duration: 200 });
        }, 10);
      } else {
        // Wait for keyboard to dismiss on iOS, then show attachment with smooth animation
        setTimeout(() => {
          setShowAttachmentView(true);
          const exactHeight = keyboardHeight > 0 ? keyboardHeight : 280;
          attachmentHeight.value = withTiming(exactHeight, { duration: 250 });
          setAttachmentViewHeight(exactHeight);
        }, 300);
      }
    }
  }, [
    showAttachmentView,
    attachmentHeight,
    keyboardHeight,
    setShowAttachmentView,
    setAttachmentViewHeight,
    setShowCustomView,
  ]);

  return {
    openPhotoGallery,
    openDocumentPicker,
    openCamera,
    handleAttachSelect,
    toggleAttachmentView,
  };
}

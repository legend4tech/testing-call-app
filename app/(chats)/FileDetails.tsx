/* eslint-disable react-hooks/exhaustive-deps */
import BackButton from "@/components/buttons/BackButton";
import Typography from "@/components/formatting/Typography";
import { AudioIcon } from "@/components/icons/AudioIcon";
import { DeleteModal } from "@/components/modals/DeleteModal";
import DropdownMenu from "@/components/modals/DropdownMenu";
import NotificationModal from "@/components/modals/NotificationModal";
import PDFViewer from "@/components/modals/PDFViewer";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import { fileDetailsOption } from "@/data/dummyData";
import { SharedFile } from "@/helpers/types/file.type";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { Audio } from "expo-av";
import { router, useLocalSearchParams } from "expo-router";
import { goBack } from "expo-router/build/global-state/routing";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Dimensions,
  Image,
  ImageBackground,
  Platform,
  TouchableOpacity,
  View,
} from "react-native";

const FileDetails = () => {
  const [showDelete, setShowDelete] = useState(false);
  const { file, conversationId, currentUserId, recipientName } =
    useLocalSearchParams();
  const [imageHeight, setImageHeight] = useState(300);
  const [deleteSuccess, setDeleteSuccess] = useState(false);

  // PDF Viewer state
  const [showPdfViewer, setShowPdfViewer] = useState(false);

  // Audio playback state
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentDuration, setCurrentDuration] = useState(0);
  const [totalDuration, setTotalDuration] = useState(0);
  const [isAudioLoading, setIsAudioLoading] = useState(false);
  const isSeeking = useRef(false);

  // Parse the file parameter
  const fileData: SharedFile =
    typeof file === "string" ? JSON.parse(file) : file;

  // Determine if this file was sent by the current user
  const isCurrentUser = fileData.sender_id === currentUserId;

  // Format the date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const options: Intl.DateTimeFormatOptions = {
      month: "long",
      day: "numeric",
    };
    const timeOptions: Intl.DateTimeFormatOptions = {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    };
    const formattedDate = date.toLocaleDateString("en-US", options);
    const formattedTime = date.toLocaleTimeString("en-US", timeOptions);
    return `${formattedDate} · ${formattedTime}`;
  };

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, [sound]);

  // Load and play audio
  const loadAndPlayAudio = useCallback(async () => {
    if (!fileData.file_url) return;

    try {
      setIsAudioLoading(true);

      // Configure audio mode
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
        shouldDuckAndroid: true,
      });

      // Unload previous sound if exists
      if (sound) {
        await sound.unloadAsync();
      }

      // Load the audio
      const { sound: newSound, status } = await Audio.Sound.createAsync(
        { uri: fileData.file_url },
        { shouldPlay: true },
        onPlaybackStatusUpdate
      );

      setSound(newSound);
      setIsPlaying(true);

      if (status.isLoaded && status.durationMillis) {
        setTotalDuration(status.durationMillis);
      }
    } catch (error) {
      console.error("Error loading audio:", error);
    } finally {
      setIsAudioLoading(false);
    }
  }, [fileData.file_url, sound]);

  // Playback status update handler
  const onPlaybackStatusUpdate = useCallback((status: any) => {
    if (status.isLoaded) {
      if (!isSeeking.current) {
        setCurrentDuration(status.positionMillis || 0);
      }
      setTotalDuration(status.durationMillis || 0);
      setIsPlaying(status.isPlaying);

      // Handle playback finished
      if (status.didJustFinish) {
        setIsPlaying(false);
        setCurrentDuration(0);
      }
    }
  }, []);

  // Toggle play/pause
  const togglePlayPause = useCallback(async () => {
    if (!sound) {
      await loadAndPlayAudio();
      return;
    }

    const status = await sound.getStatusAsync();
    if (status.isLoaded) {
      if (status.isPlaying) {
        await sound.pauseAsync();
      } else {
        // If finished, replay from start
        if (status.positionMillis === status.durationMillis) {
          await sound.setPositionAsync(0);
        }
        await sound.playAsync();
      }
    }
  }, [sound, loadAndPlayAudio]);

  // Handle slider seek
  const handleSeek = useCallback(
    async (value: number) => {
      if (sound) {
        isSeeking.current = false;
        await sound.setPositionAsync(value);
      }
    },
    [sound]
  );

  // Map display type back to message_type for forwarding
  const mapDisplayTypeToMessageType = (displayType: string): string => {
    switch (displayType) {
      case "image":
        return "image";
      case "mp4":
        return "video";
      case "mp3":
        return "audio";
      case "pdf":
        return "file";
      default:
        return "file";
    }
  };

  const handleForwardFile = useCallback(() => {
    // Map the display type back to message_type
    const messageType = mapDisplayTypeToMessageType(fileData.type);

    // Build forward data similar to ChatBoard's handleForwardMessage
    const forwardData = {
      id: fileData.id,
      message_type: messageType,
      message_text: fileData.message_text || null,
      file_url: fileData.file_url || null,
      file_name: fileData.file_name || null,
      mime_type: null, // SharedFile doesn't have mime_type, will be inferred from file_url
      file_size: null, // SharedFile doesn't have file_size
      thumbnail_url: fileData.thumbnail || null,
      file_duration: null, // SharedFile doesn't have file_duration
      reply_to_message_id: null,
      reply_preview_text: null,
    };

    // Navigate to DefaultCall page for forwarding (same as ChatBoard)
    router.push({
      pathname: "/DefaultCall",
      params: {
        forwardMessage: "true",
        messageId: fileData.id,
        messageType: messageType,
        messageText: forwardData.message_text || "",
        messageData: JSON.stringify(forwardData),
      },
    });
  }, [fileData]);

  const handleDropdownSelect = (option: any) => {
    switch (option.action) {
      case "show_in_chat":
        router.push({
          pathname: "/(chats)/ChatBoard",
          params: {
            conversationId: fileData.conversation_id || conversationId,
            chatType: "user",
            recipientName: recipientName as string,
            scrollToMessageId: fileData.id, // Pass the message ID to scroll to
          },
        });
        break;
      case "forward":
        handleForwardFile();
        break;
      case "delete_for_me":
        setShowDelete(true);
        break;
    }
  };

  const handleDelete = () => {
    setShowDelete(false);

    setTimeout(() => {
      goBack();
    }, 500);
  };

  const formatTime = (milliseconds: number) => {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const screenWidth = Dimensions.get("window").width;
  const maxHeight = Dimensions.get("window").height * 0.8;

  useEffect(() => {
    const imageUrl = fileData.thumbnail || fileData.file_url;
    if (imageUrl && (fileData.type === "image" || fileData.type === "mp4")) {
      Image.getSize(
        imageUrl,
        (width, height) => {
          const aspectRatio = height / width;
          const calculatedHeight = (screenWidth - 24) * aspectRatio;
          const finalHeight = Math.min(calculatedHeight, maxHeight);
          setImageHeight(finalHeight);
        },
        (error) => {
          console.log("Error getting image size:", error);
          setImageHeight(300);
        }
      );
    }
  }, [fileData.thumbnail, fileData.file_url, screenWidth]);

  const renderThumbnail = () => {
    const imageUrl = fileData.thumbnail || fileData.file_url;
    const hasMessage =
      fileData.message_text && fileData.message_text.trim().length > 0;

    switch (fileData.type) {
      case "mp4":
        return (
          <View
            className="w-full overflow-hidden"
            style={{ height: imageHeight }}
          >
            <ImageBackground
              source={{
                uri: imageUrl || "https://via.placeholder.com/400x300",
              }}
              className="flex-1 justify-center items-center"
              resizeMode="cover"
            >
              <TouchableOpacity className="bg-black/50 rounded-full p-4">
                <Ionicons name="play" size={40} color="white" />
              </TouchableOpacity>

              {hasMessage && (
                <View className="absolute bottom-0 left-0 right-0 bg-black/40 p-3">
                  <Typography size={16} weight="600" color="#DADADA">
                    {fileData.message_text}
                  </Typography>
                </View>
              )}
            </ImageBackground>
          </View>
        );

      case "image":
        return (
          <View
            className="w-full rounded-lg overflow-hidden"
            style={{ height: imageHeight }}
          >
            <ImageBackground
              source={{
                uri: imageUrl || "https://via.placeholder.com/400x300",
              }}
              className="flex-1 justify-end"
              resizeMode="cover"
            >
              {hasMessage && (
                <View className="bg-black/40 p-3">
                  <Typography size={16} weight="600" color="#DADADA">
                    {fileData.message_text}
                  </Typography>
                </View>
              )}
            </ImageBackground>
          </View>
        );

      case "mp3":
        return (
          <View className="h-[94%] w-full bg-[#292929] justify-center items-center relative">
            <AudioIcon stroke={Colors.gray.medium} width={120} height={120} />

            <TouchableOpacity
              className="absolute bg-black/50 rounded-full p-4"
              onPress={togglePlayPause}
              disabled={isAudioLoading}
            >
              {isAudioLoading ? (
                <View className="w-10 h-10 items-center justify-center">
                  <Typography size={12} color="white">
                    ...
                  </Typography>
                </View>
              ) : (
                <Ionicons
                  name={isPlaying ? "pause" : "play"}
                  size={40}
                  color="white"
                />
              )}
            </TouchableOpacity>

            {hasMessage && (
              <View className="absolute bottom-8 left-4 right-4">
                <Typography
                  size={16}
                  weight="500"
                  color={Colors.white.light}
                  style={{ textAlign: "center" }}
                >
                  {fileData.message_text}
                </Typography>
              </View>
            )}
          </View>
        );

      case "pdf":
        return (
          <TouchableOpacity
            className="h-80 w-full bg-[#292929] justify-center items-center"
            onPress={() => setShowPdfViewer(true)}
            activeOpacity={0.7}
          >
            <MaterialIcons
              name="picture-as-pdf"
              size={80}
              color={Colors.error}
            />
            <Typography
              size={16}
              weight="600"
              color={Colors.white.dark}
              style={{ marginTop: 12 }}
            >
              {fileData.file_name || "Document"}
            </Typography>
            <Typography
              size={14}
              weight="400"
              color={Colors.primary.blue}
              style={{ marginTop: 8 }}
            >
              Tap to view PDF
            </Typography>
            {hasMessage && (
              <Typography
                size={14}
                weight="400"
                color={Colors.gray.medium}
                style={{
                  marginTop: 8,
                  textAlign: "center",
                  paddingHorizontal: 20,
                }}
              >
                {fileData.message_text}
              </Typography>
            )}
          </TouchableOpacity>
        );

      default:
        return (
          <View className="h-80 w-full bg-[#292929] justify-center items-center">
            <MaterialIcons
              name="insert-drive-file"
              size={80}
              color={Colors.white.dark}
            />
            <Typography
              size={16}
              weight="600"
              color={Colors.white.dark}
              style={{ marginTop: 12 }}
            >
              {fileData.file_name || "File"}
            </Typography>
          </View>
        );
    }
  };

  const renderMediaControls = () => {
    // Audio controls with progress bar
    if (fileData.type === "mp3") {
      const progressPercent =
        totalDuration > 0 ? (currentDuration / totalDuration) * 100 : 0;

      return (
        <View className="px-3 py-6">
          {/* Progress bar */}
          <TouchableOpacity
            activeOpacity={1}
            onPress={(e) => {
              // Calculate seek position from touch
              const { locationX } = e.nativeEvent;
              const barWidth = screenWidth - 24; // Account for padding
              const seekPercent = Math.max(
                0,
                Math.min(1, locationX / barWidth)
              );
              const seekPosition = seekPercent * totalDuration;
              handleSeek(seekPosition);
            }}
            className="py-4"
          >
            <View
              className="h-2 rounded-full overflow-hidden"
              style={{ backgroundColor: Colors.gray.medium }}
            >
              <View
                className="h-2 rounded-full"
                style={{
                  width: `${progressPercent}%`,
                  backgroundColor: Colors.primary.blue,
                }}
              />
            </View>
          </TouchableOpacity>

          <View className="flex-row justify-between items-center">
            <Typography size={12} color={Colors.white.light} weight="600">
              {formatTime(currentDuration)}
            </Typography>
            <Typography size={12} color={Colors.white.light} weight="600">
              {formatTime(totalDuration)}
            </Typography>
          </View>
        </View>
      );
    }

    // Video controls (placeholder - video playback would need expo-av Video component)
    if (fileData.type === "mp4") {
      return (
        <View className="px-3 py-6">
          <View
            className="h-2 rounded-full mb-2"
            style={{ backgroundColor: Colors.gray.medium }}
          >
            <View
              className="h-2 rounded-full"
              style={{ width: 0, backgroundColor: Colors.primary.blue }}
            />
          </View>
          <View className="flex-row justify-between items-center mb-4">
            <Typography size={12} color={Colors.white.light} weight="600">
              0:00
            </Typography>
            <Typography size={12} color={Colors.white.light} weight="600">
              Video
            </Typography>
          </View>
        </View>
      );
    }

    return null;
  };

  return (
    <Wrapper paddingH={0}>
      <View className="h-full w-full py-[10px] flex-1 bg-primary">
        <View className="flex-row px-3 items-center justify-between mb-2">
          <BackButton handlePress={goBack} otherStyles="width: 10%" />
          <DropdownMenu
            options={fileDetailsOption}
            onSelect={handleDropdownSelect}
            position={{ top: Platform.OS === "ios" ? 100 : 50, right: 20 }}
            trigger={
              <TouchableOpacity className="flex-row justify-center items-center h-11 w-11 bg-gray-100 rounded-full">
                <MaterialIcons
                  name="more-vert"
                  size={24}
                  color={Colors.white.light}
                />
              </TouchableOpacity>
            }
          />
        </View>
        <View className="px-3 mb-4">
          <Typography size={18} weight="600">
            {isCurrentUser ? "Me" : fileData.sender_name || "Unknown"}
          </Typography>
          <Typography size={14} weight="500" color={Colors.gray.medium}>
            {formatDate(fileData.created_at)}
          </Typography>
        </View>
        <View className="flex-1 justify-center">{renderThumbnail()}</View>
      </View>

      <View>{renderMediaControls()}</View>

      {/* PDF Viewer Modal */}
      <PDFViewer
        visible={showPdfViewer}
        source={fileData.file_url}
        fileName={fileData.file_name || "Document"}
        onClose={() => setShowPdfViewer(false)}
      />

      <DeleteModal
        title="Delete media"
        description="Are you sure you want to delete this media?"
        visible={showDelete}
        onClose={() => setShowDelete(false)}
        onDelete={handleDelete}
      />
      <NotificationModal
        visible={deleteSuccess}
        desc="Deleted successfully!"
        onClose={() => setDeleteSuccess(false)}
        bgColor={"#7A271A"}
      />
    </Wrapper>
  );
};

export default FileDetails;

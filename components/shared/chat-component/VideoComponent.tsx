import Typography from "@/components/formatting/Typography";
import { VideoFileIcon } from "@/components/icons/VideoFile";
import { Colors } from "@/constants/Colors";
import { SharedFile } from "@/helpers/types/file.type";
import React from "react";
import { ImageBackground, TouchableOpacity, View } from "react-native";

interface Props {
  file?: Partial<SharedFile>;
  onPress?: () => void;
}

// Format duration from file_name if available
const formatDuration = (file?: Partial<SharedFile>): string => {
  const fileName = file?.file_name || "";

  // Try to extract duration from filename patterns
  const durationMatch = fileName.match(/(\d+)s|(\d+)m(\d+)?s?/);
  if (durationMatch) {
    if (durationMatch[1]) {
      const secs = parseInt(durationMatch[1], 10);
      const mins = Math.floor(secs / 60);
      const remainingSecs = secs % 60;
      return `${mins}:${remainingSecs.toString().padStart(2, "0")}`;
    }
    if (durationMatch[2]) {
      const mins = parseInt(durationMatch[2], 10);
      const secs = durationMatch[3] ? parseInt(durationMatch[3], 10) : 0;
      return `${mins}:${secs.toString().padStart(2, "0")}`;
    }
  }

  return "Video";
};

const VideoComponent = ({ file, onPress }: Props) => {
  const duration = formatDuration(file);
  const thumbnailUrl = file?.thumbnail || file?.file_url;

  return (
    <TouchableOpacity
      onPress={onPress}
      className="h-[127px] mt-3 w-full rounded-md overflow-hidden"
    >
      <ImageBackground
        source={{ uri: thumbnailUrl }}
        className="flex-1 justify-end"
        resizeMode="cover"
      >
        <View className="flex-row items-center p-2 gap-1 bg-black/30">
          <VideoFileIcon />
          <Typography size={14} weight="600" color={Colors.white.mediumLight}>
            {duration}
          </Typography>
        </View>
      </ImageBackground>
    </TouchableOpacity>
  );
};

export default VideoComponent;

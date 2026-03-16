import Typography from "@/components/formatting/Typography";
import { AudioIcon } from "@/components/icons/AudioIcon";
import { Colors } from "@/constants/Colors";
import { SharedFile } from "@/helpers/types/file.type";
import React from "react";
import { TouchableOpacity, View } from "react-native";

interface Props {
  file?: Partial<SharedFile>;
  onPress?: () => void;
}

const formatDuration = (file?: Partial<SharedFile>): string => {
  const fileName = file?.file_name || "";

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

  return "Audio";
};

const AudioComponent = ({ file, onPress }: Props) => {
  const duration = formatDuration(file);

  return (
    <TouchableOpacity
      onPress={onPress}
      className="h-[127px] w-full bg-black-800 mt-3 rounded-md overflow-hidden"
    >
      <View className="flex-row flex-1 justify-center items-center bg-[#292929]">
        <AudioIcon stroke={"#8F8F8F"} />
      </View>
      <View className="flex-col px-2 pb-2 justify-center gap-1">
        <Typography size={14} weight="600" color={Colors.white.mediumLight}>
          {duration}
        </Typography>
      </View>
    </TouchableOpacity>
  );
};

export default AudioComponent;

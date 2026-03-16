import Typography from "@/components/formatting/Typography";
import { FileIcon } from "@/components/icons/FileIcon";
import { Colors } from "@/constants/Colors";
import { SharedFile } from "@/helpers/types/file.type";
import React from "react";
import { TouchableOpacity, View } from "react-native";

interface Props {
  file?: Partial<SharedFile>;
  onPress?: () => void;
}

// Get file extension from file name or URL
const getFileExtension = (fileName?: string, fileUrl?: string): string => {
  const name = fileName || fileUrl || "";
  const parts = name.split(".");
  if (parts.length > 1) {
    return parts[parts.length - 1].toUpperCase();
  }
  return "PDF";
};

const PDFComponent = ({ file, onPress }: Props) => {
  const fileName = file?.file_name || "Document";
  const extension = getFileExtension(file?.file_name, file?.file_url);

  return (
    <TouchableOpacity
      onPress={onPress}
      className="h-[127px] w-full bg-black-800 mt-3 rounded-md overflow-hidden"
    >
      <View className="flex-row h-16 justify-center items-center bg-[#292929]">
        <FileIcon />
      </View>
      <View className="flex-col flex-1 px-1 justify-center gap-1">
        <Typography
          size={12}
          weight="500"
          color={Colors.white.dark}
          numberOfLines={1}
        >
          {fileName}
        </Typography>

        <View className="flex-row items-center gap-2">
          <Typography size={10} weight="500" color={Colors.gray.medium}>
            {extension}
          </Typography>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default PDFComponent;

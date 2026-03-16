import { SharedFile } from "@/helpers/types/file.type";
import React from "react";
import { Image, TouchableOpacity } from "react-native";

interface Props {
  file?: Partial<SharedFile>;
  onPress?: () => void;
}

const ImageFile = ({ file, onPress }: Props) => {
  const imageUrl = file?.thumbnail || file?.file_url;

  return (
    <TouchableOpacity
      onPress={onPress}
      className="h-[127px] w-full mt-3 rounded-md overflow-hidden"
    >
      <Image
        source={{ uri: imageUrl }}
        className="h-full w-full object-cover"
      />
    </TouchableOpacity>
  );
};

export default ImageFile;

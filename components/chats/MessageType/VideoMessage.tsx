import React from "react";
import { Bubble } from "react-native-gifted-chat";

interface VideoMessageProps {
  props: any; // GiftedChat bubble props
  videoUrl: string;
}

const VideoMessage: React.FC<VideoMessageProps> = ({ props, videoUrl }) => {
  // For now, show as image with play icon overlay
  // TODO: Add proper video player component
  return (
    <Bubble
      {...props}
      wrapperStyle={{
        left: {
          backgroundColor: "#fff",
          borderRadius: 16,
          marginHorizontal: 16,
          borderTopLeftRadius: 16,
          borderTopRightRadius: 16,
          borderBottomLeftRadius: 16,
          borderBottomRightRadius: 16,
        },
        right: {
          backgroundColor: "#1288FC",
          borderRadius: 16,
          borderTopLeftRadius: 16,
          marginHorizontal: 16,
          borderBottomLeftRadius: 16,
          borderBottomRightRadius: 16,
        },
      }}
      imageStyle={{
        left: { width: 200, height: 200, borderRadius: 10 },
        right: { width: 200, height: 200, borderRadius: 10 },
      }}
      image={{
        uri: videoUrl,
      }}
      textStyle={{
        left: {
          color: "#fff",
        },
        right: {
          color: "#fff",
        },
      }}
    />
  );
};

export default VideoMessage;

import BackButton from "@/components/buttons/BackButton";
import Typography from "@/components/formatting/Typography";
import AudioComponent from "@/components/shared/chat-component/AudioComponent";
import ImageFile from "@/components/shared/chat-component/ImageFile";
import LinkComponent from "@/components/shared/chat-component/LinkComponent";
import PDFComponent from "@/components/shared/chat-component/PDFComponent";
import VideoComponent from "@/components/shared/chat-component/VideoComponent";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import { MessageDto } from "@/helpers/types/chats/chat.type";
import { SharedFile } from "@/helpers/types/file.type";
import { RootState } from "@/redux/store";
import { chatDB } from "@/services/database/chatDatabase";
import { router, useLocalSearchParams } from "expo-router";
import { goBack } from "expo-router/build/global-state/routing";
import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, FlatList, View } from "react-native";
import { useSelector } from "react-redux";

interface GroupedFiles {
  id: string;
  date: string;
  files: SharedFile[];
}

// Map message_type to component type (defined outside component to avoid re-creation)
const mapMessageTypeToDisplayType = (messageType: string): string => {
  switch (messageType) {
    case "image":
      return "image";
    case "video":
      return "mp4";
    case "audio":
      return "mp3";
    case "file":
    case "document":
      return "pdf";
    default:
      return "file";
  }
};

// Group files by month/year (defined outside component to avoid re-creation)
const groupFilesByDate = (files: MessageDto[]): GroupedFiles[] => {
  const groups: { [key: string]: SharedFile[] } = {};
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  files.forEach((file) => {
    const date = new Date(file.created_at);
    const fileMonth = date.getMonth();
    const fileYear = date.getFullYear();

    let dateKey: string;
    if (fileMonth === currentMonth && fileYear === currentYear) {
      dateKey = "This month";
    } else {
      dateKey = date.toLocaleString("default", {
        month: "long",
        year: "numeric",
      });
    }

    if (!groups[dateKey]) {
      groups[dateKey] = [];
    }

    // Map message_type to display type
    const displayType = mapMessageTypeToDisplayType(file.message_type);

    groups[dateKey].push({
      id: file.id,
      type: displayType,
      thumbnail: file.file_url || "",
      file_url: file.file_url || "",
      file_name: file.file_name || "",
      created_at: file.created_at,
      message_text: file.message_text || undefined,
      sender_id: file.sender_id,
      sender_name: file.sender_name || file.sender_full_name,
      conversation_id: file.conversation_id,
    });
  });

  // Convert to array - 'This month' first, then sort by date
  const sortedEntries = Object.entries(groups).sort(([a], [b]) => {
    if (a === "This month") return -1;
    if (b === "This month") return 1;
    // Parse dates for comparison
    const dateA = new Date(a);
    const dateB = new Date(b);
    return dateB.getTime() - dateA.getTime(); // Newest first
  });

  return sortedEntries.map(([date, files], index) => ({
    id: `group-${index}`,
    date,
    files,
  }));
};

const SharedFiles = () => {
  const params = useLocalSearchParams<{
    conversationId: string;
    recipientName: string;
  }>();

  const { conversationId, recipientName } = params;

  // Get current user ID from Redux (same as ChatBoard)
  const userInfo = useSelector((state: RootState) => state.user.userInfo);
  const currentUserId = userInfo?.id;

  const [groupedFiles, setGroupedFiles] = useState<GroupedFiles[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch shared files from SQLite
  useEffect(() => {
    const fetchSharedFiles = async () => {
      if (!conversationId || !currentUserId) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      try {
        const files = await chatDB.getSharedFiles(
          conversationId,
          currentUserId
        );
        const grouped = groupFilesByDate(files);
        setGroupedFiles(grouped);
      } catch (error) {
        console.error("❌ Error fetching shared files:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSharedFiles();
  }, [conversationId, currentUserId]);

  const handleNav = useCallback(
    (file: SharedFile) => {
      router.push({
        pathname: "/(chats)/FileDetails",
        params: {
          conversationId: conversationId,
          currentUserId: currentUserId,
          recipientName: recipientName,
          file: JSON.stringify(file),
        },
      });
    },
    [conversationId, currentUserId, recipientName]
  );

  const renderItems = useCallback(
    ({ item }: { item: GroupedFiles }) => {
      const renderFileComponent = (file: SharedFile) => {
        switch (file.type) {
          case "mp4":
            return (
              <VideoComponent file={file} onPress={() => handleNav(file)} />
            );
          case "mp3":
            return (
              <AudioComponent file={file} onPress={() => handleNav(file)} />
            );
          case "pdf":
            return <PDFComponent file={file} onPress={() => handleNav(file)} />;
          case "image":
            return <ImageFile file={file} onPress={() => handleNav(file)} />;
          case "link":
            return <LinkComponent file={file} onPress={() => {}} />;
          default:
            return (
              <View className="p-2 m-1 bg-gray-100 rounded">
                <Typography>Unknown file type</Typography>
              </View>
            );
        }
      };

      // Group files into rows of 3
      const fileRows = [];
      for (let i = 0; i < item.files.length; i += 3) {
        fileRows.push(item.files.slice(i, i + 3));
      }

      return (
        <View className="mb-6">
          <Typography
            size={16}
            weight="600"
            style={{ color: Colors.white.dark }}
          >
            {item.date}
          </Typography>
          {fileRows.map((row, rowIndex) => (
            <View key={rowIndex} className="flex-row justify-between">
              {row.map((file) => (
                <View key={file.id} className="flex-1 mx-1">
                  {renderFileComponent(file)}
                </View>
              ))}
              {row.length < 3 &&
                Array.from({ length: 3 - row.length }).map((_, emptyIndex) => (
                  <View
                    key={`empty-${rowIndex}-${emptyIndex}`}
                    className="flex-1 mx-1"
                  />
                ))}
            </View>
          ))}
        </View>
      );
    },
    [handleNav]
  );

  const renderEmptyState = useCallback(
    () => (
      <View className="flex-1 items-center justify-center py-20">
        <Typography size={16} color={Colors.gray.medium}>
          No shared files yet
        </Typography>
        <Typography
          size={14}
          color={Colors.gray.light}
          style={{ marginTop: 8, textAlign: "center" }}
        >
          Images, videos, audio, and documents{"\n"}shared in this chat will
          appear here
        </Typography>
      </View>
    ),
    []
  );

  return (
    <Wrapper paddingH={12}>
      <View className="h-full w-full py-[10px] flex-1 bg-primary">
        <View className="flex-row items-center">
          <BackButton handlePress={goBack} otherStyles="width: 10%" />
          <Typography
            size={20}
            weight="700"
            style={{ marginLeft: 10, color: Colors.white.dark }}
          >
            {recipientName || "Shared Files"}
          </Typography>
        </View>

        {isLoading ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color={Colors.primary.main} />
          </View>
        ) : (
          <FlatList
            data={groupedFiles}
            renderItem={renderItems}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingVertical: 10 }}
            ListEmptyComponent={renderEmptyState}
          />
        )}
      </View>
    </Wrapper>
  );
};

export default SharedFiles;

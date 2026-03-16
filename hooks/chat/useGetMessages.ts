import { MessageDto } from "@/helpers/types/chats/chat.type";
import { apiCall } from "@/helpers/utils/request";
import { normalizeProductMessageDto } from "@/utils/chat";
import { useQuery } from "@tanstack/react-query";
import { chatDB } from "@/services/database/chatDatabase";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { useEffect, useRef, useState } from "react";
import * as FileSystem from "expo-file-system/legacy";

interface UseGetMessagesParams {
  conversationId: string;
  limit?: number;
  offset?: number;
}

const useGetMessages = ({
  conversationId,
  limit = 50,
  offset = 0,
}: UseGetMessagesParams) => {
  const userInfo = useSelector((state: RootState) => state.user.userInfo);
  const userId = userInfo?.id || "";
  const hasSyncedRef = useRef(false);

  // Load from SQLite IMMEDIATELY on mount (before query)
  const [initialMessages, setInitialMessages] = useState<MessageDto[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);

  // Load from SQLite immediately when conversationId changes
  useEffect(() => {
    if (!conversationId || !userId) {
      setInitialMessages([]);
      setIsInitialized(true);
      return;
    }

    const loadImmediate = async () => {
      try {
        await chatDB.initialize();
        
        // Clean up any stuck temp messages from previous sessions
        await chatDB.cleanupTempMessages();
        
        const localMessages = await chatDB.getMessages(
          conversationId,
          userId,
          limit,
          offset
        );

        // Verify local file paths for audio messages (WhatsApp-style: ensure files still exist)
        const verifiedMessages = await Promise.all(
          localMessages.map(async (msg) => {
            if (msg.message_type === "audio" && msg.local_file_path) {
              try {
                const fileInfo = await FileSystem.getInfoAsync(
                  msg.local_file_path
                );
                if (!fileInfo.exists) {
                  await chatDB.setLocalPath(msg.id, userId, null);
                  return { ...msg, local_file_path: null };
                }
              } catch (error) {
                console.warn("⚠️ Error checking local file:", error);
                // Keep the path if we can't verify (might be a temporary issue)
              }
            }
            return msg;
          })
        );

        setInitialMessages(verifiedMessages);
        setIsInitialized(true);
      } catch (error) {
        console.error("❌ Failed to load messages from SQLite:", error);
        setInitialMessages([]);
        setIsInitialized(true);
      }
    };

    loadImmediate();
  }, [conversationId, userId, limit, offset]);

  // Query that syncs from SQLite (for updates)
  const { data, refetch } = useQuery({
    queryKey: ["messages", conversationId, limit, offset],
    queryFn: async () => {
      await chatDB.initialize();
      const localMessages = await chatDB.getMessages(
        conversationId,
        userId,
        limit,
        offset
      );

      // Verify local file paths for audio messages
      const verifiedMessages = await Promise.all(
        localMessages.map(async (msg) => {
          if (msg.message_type === "audio" && msg.local_file_path) {
            try {
              const fileInfo = await FileSystem.getInfoAsync(
                msg.local_file_path
              );
              if (!fileInfo.exists) {
                await chatDB.setLocalPath(msg.id, userId, null);
                return { ...msg, local_file_path: null };
              }
            } catch (error) {
              console.warn("⚠️ Error checking local file:", error);
            }
          }
          return msg;
        })
      );

      return verifiedMessages;
    },
    enabled: !!conversationId && !!userId && isInitialized,
    staleTime: 0,
    gcTime: 1000 * 60 * 60 * 24,
    refetchOnMount: true, // Refetch on mount to ensure we have latest data
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  // Background sync from API (always sync to get new messages)
  useEffect(() => {
    if (!conversationId || !userId || hasSyncedRef.current || !isInitialized)
      return;

    const syncFromAPI = async () => {
      try {
        // Ensure database is initialized before checking messages
        await chatDB.initialize();

        const params = new URLSearchParams({
          limit: "100",
          offset: "0",
        });

        const response = await apiCall<MessageDto[]>(
          `/chat/conversations/${conversationId}/messages?${params.toString()}`,
          "GET"
        );

        const serverMessages = response?.data || [];

        if (serverMessages.length === 0) {
          console.log("ℹ️ No messages from server for this conversation");
          hasSyncedRef.current = true;
          return;
        }

        // Get existing message IDs from local DB to avoid duplicates
        const localMessages = await chatDB.getMessages(
          conversationId,
          userId,
          100,
          0
        );
        const localMessageIds = new Set(localMessages.map((m) => m.id));

        // Save only new messages that don't exist locally
        let savedCount = 0;
        for (const msg of serverMessages) {
          if (!localMessageIds.has(msg.id)) {
            try {
              normalizeProductMessageDto(msg);
              await chatDB.saveMessage(msg, userId, "synced");
              savedCount++;
            } catch (saveError) {
              console.error(
                `❌ Failed to save message ${msg.id} to SQLite:`,
                saveError
              );
              // Continue with other messages even if one fails
            }
          }
        }

        hasSyncedRef.current = true;
        
        // If we saved new messages, refetch from SQLite to update UI
        if (savedCount > 0) {
          await refetch();
        }
      } catch (error) {
        console.error("❌ Failed to sync messages from API:", error);
        // Don't set hasSyncedRef to true on error, so it can retry on next mount
        // But only if it's not a database initialization error (which would keep retrying)
        const errorMessage =
          error instanceof Error ? error.message : String(error);
        if (
          !errorMessage.includes("Database initialization") &&
          !errorMessage.includes("execAsync")
        ) {
          hasSyncedRef.current = true; // Mark as synced to prevent infinite retries
        }
      }
    };

    syncFromAPI();
  }, [conversationId, userId, refetch, isInitialized]);

  useEffect(() => {
    hasSyncedRef.current = false;
  }, [conversationId]);

  // Return initial messages immediately, then update with query data when ready
  const messages = isInitialized ? data || initialMessages : initialMessages;

  return {
    messages,
    isPending: false, // Never show loading - SQLite is instant
    error: null,
    refetch,
  };
};

export default useGetMessages;

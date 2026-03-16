import { useCallback } from 'react';
import { router } from 'expo-router';
import useSendMessage from './useSendMessage';
import { SendMessageRequest } from '@/helpers/types/chats/chat.type';

/**
 * Hook to start a chat with a user or store
 * If conversation doesn't exist, it will be created when first message is sent
 */
const useStartChat = () => {
  const { sendMessage } = useSendMessage();

  const startChat = useCallback(async (
    recipientId: string,
    options?: {
      storeId?: string;
      chatType?: string;
      initialMessage?: string;
      recipientName?: string;
    }
  ) => {
    const { storeId, chatType = 'user', initialMessage, recipientName } = options || {};

    // Navigate to ChatBoard with recipient info
    // The ChatBoard will handle creating conversation when first message is sent
    router.push({
      pathname: "/(chats)/ChatBoard",
      params: {
        chatId: recipientId,
        chatType: chatType,
        recipientId: recipientId,
        storeId: storeId,
        recipientName: recipientName,
        // If there's an initial message, send it after navigation
        ...(initialMessage && { initialMessage }),
      },
    });
  }, []);

  return { startChat };
};

export default useStartChat;






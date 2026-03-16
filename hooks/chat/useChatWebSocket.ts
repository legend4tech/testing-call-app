import { MessageDto } from '@/helpers/types/chats/chat.type';
import EventBus from '@/helpers/utils/eventBus';
import { normalizeProductMessageDto } from '@/utils/chat';
import { useEffect, useRef } from 'react';

interface UseChatWebSocketOptions {
  onChatMessageReceived?: (message: MessageDto) => void;
}

/**
 * Global WebSocket hook for chat notifications
 * Listens for ChatMessageReceived events from the backend WebSocket
 * and converts them to MessageDto format
 */
const useChatWebSocket = ({ onChatMessageReceived }: UseChatWebSocketOptions = {}) => {
  const callbackRef = useRef(onChatMessageReceived);

  // Keep callback ref updated
  useEffect(() => {
    callbackRef.current = onChatMessageReceived;
  }, [onChatMessageReceived]);

  useEffect(() => {
    const handleChatMessage = (data: any) => {

      const message: MessageDto = {
        id: data.message_id || data.id || '',
        conversation_id: data.conversation_id || '',
        sender_id: data.sender_id || '',
        sender_name: data.sender_name || undefined,
        sender_full_name: data.sender_full_name || undefined,
        sender_profile_image_url: data.sender_profile_image_url || null,
        message_text: data.message_text || null,
        message_type: data.message_type || 'text',
        file_name: data.file_name || null,
        file_url: data.file_url || null,
        created_at: data.created_at || new Date().toISOString(),
        read_at: data.read_at || null,
        ...(data.instant_product && { instant_product: data.instant_product }),
        ...(data.cart && { cart: data.cart }),
        ...(data.custom_event_type && { custom_event_type: data.custom_event_type }),
        ...(data.custom_payload && { custom_payload: data.custom_payload }),
      };

      normalizeProductMessageDto(message);

      // Call the callback if provided
      if (callbackRef.current) {
        callbackRef.current(message);
      }
    };

    // Subscribe to chat message events
    EventBus.on('chat_message_received', handleChatMessage);

    return () => {
      // Cleanup: unsubscribe from events
      EventBus.off('chat_message_received', handleChatMessage);
    };
  }, []);

  return {};
};

export default useChatWebSocket;


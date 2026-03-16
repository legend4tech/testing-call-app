import { MessageDto, SendMessageRequest } from '@/helpers/types/chats/chat.type';
import { apiCall } from '@/helpers/utils/request';
import { useMutation } from '@tanstack/react-query';

const useSendMessage = () => {
  const mutation = useMutation({
    mutationFn: async (request: SendMessageRequest): Promise<MessageDto> => {
      console.log('📤 [useSendMessage] Sending request to /chat/messages:', JSON.stringify(request, null, 2));
      const response = await apiCall<MessageDto>('/chat/messages', 'POST', request);
      console.log('📥 [useSendMessage] Response received:', response);
      if (!response?.data) {
        console.error('❌ [useSendMessage] No data in response:', response);
        throw new Error('Failed to send message: No data in response');
      }
      return response.data;
    },
    // No query invalidation - messages are only fetched on component mount
    // Optimistic updates in ChatBoard handle the UI immediately
  });

  return {
    sendMessage: mutation.mutateAsync,
    isSending: mutation.isPending,
    error: mutation.error,
  };
};

export default useSendMessage;


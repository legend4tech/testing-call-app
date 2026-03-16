import { apiCall } from '@/helpers/utils/request';
import { useMutation, useQueryClient } from '@tanstack/react-query';

interface MarkAsReadParams {
  conversationId: string;
  messageIds: string[];
}

const useMarkMessagesAsRead = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({ 
      conversationId, 
      messageIds 
    }: MarkAsReadParams) => {
      console.log('📤 [API] Marking messages as read:', {
        conversation_id: conversationId,
        message_ids: messageIds,
        count: messageIds.length,
        timestamp: new Date().toISOString()
      });
      
      const response = await apiCall(
        `/chat/conversations/${conversationId}/read`,
        'POST',
        { message_ids: messageIds } // Send message_ids in request body
      );
      
      console.log('✅ [API] Mark as read response:', response);
      return response;
    },
    onSuccess: (_, variables) => {
      console.log('✅ [API] Messages marked as read successfully:', {
        conversation_id: variables.conversationId,
        message_count: variables.messageIds.length
      });
      // Invalidate conversations to update unread count
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
      // DO NOT invalidate messages - we only fetch on mount, not after marking as read
      // Messages are handled via optimistic updates and WebSocket
    },
  });

  return {
    markAsRead: mutation.mutateAsync,
    isMarking: mutation.isPending,
    error: mutation.error,
  };
};

export default useMarkMessagesAsRead;



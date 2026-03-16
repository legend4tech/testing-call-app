import { useQuery } from '@tanstack/react-query';
import { apiCall } from '@/helpers/utils/request';
import { LiveKitTokenResponse } from '@/helpers/types/chats/chat.type';

const useGetLiveKitToken = (conversationId: string | null) => {
  const { data, isPending, error, refetch } = useQuery({
    queryKey: ['livekit-token', conversationId],
    queryFn: async () => {
      if (!conversationId) {
        throw new Error('Conversation ID is required');
      }
      const response = await apiCall<LiveKitTokenResponse>(
        `/chat/conversations/${conversationId}/livekit-token`,
        'GET'
      );
      if (!response?.data) {
        throw new Error('Failed to get LiveKit token');
      }
      return response.data;
    },
    enabled: !!conversationId,
    staleTime: 300000, // 5 minutes (tokens are valid for a while)
    refetchOnMount: false,
  });

  return {
    tokenData: data,
    isPending,
    error,
    refetch,
  };
};

export default useGetLiveKitToken;






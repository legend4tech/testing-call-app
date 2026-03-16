import { useEffect, useRef, useState, useCallback } from 'react';
import { Room, RoomEvent, DataPacket_Kind } from 'livekit-client';
import useGetLiveKitToken from './useGetLiveKitToken';
import { MessageDto } from '@/helpers/types/chats/chat.type';
import EventBus from '@/helpers/utils/eventBus';

interface UseLiveKitChatOptions {
  conversationId: string | null;
  onMessageReceived?: (message: MessageDto) => void;
  enabled?: boolean;
}

/**
 * Hook for LiveKit chat integration
 * Connects to a LiveKit room for real-time chat via data channels
 */
const useLiveKitChat = ({ 
  conversationId, 
  onMessageReceived,
  enabled = true 
}: UseLiveKitChatOptions) => {
  const [room, setRoom] = useState<Room | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const roomRef = useRef<Room | null>(null);
  const callbackRef = useRef(onMessageReceived);

  // Keep callback ref updated
  useEffect(() => {
    callbackRef.current = onMessageReceived;
  }, [onMessageReceived]);

  // Get LiveKit token
  const { tokenData, isPending: isLoadingToken } = useGetLiveKitToken(
    enabled && conversationId ? conversationId : null
  );

  // Connect to LiveKit room
  useEffect(() => {
    if (!enabled || !conversationId || !tokenData || isLoadingToken) {
      return;
    }

    const connectToRoom = async () => {
      if (roomRef.current) {
        // Already connected or connecting
        return;
      }

      setIsConnecting(true);

      try {
        const newRoom = new Room({
          adaptiveStream: true,
          dynacast: true,
        });

        // Set up event listeners
        newRoom.on(RoomEvent.Connected, () => {
          console.log('✅ LiveKit chat room connected');
          setIsConnected(true);
          setIsConnecting(false);
        });

        newRoom.on(RoomEvent.Disconnected, () => {
          console.log('🔌 LiveKit chat room disconnected');
          setIsConnected(false);
          setIsConnecting(false);
          roomRef.current = null;
        });

        newRoom.on(RoomEvent.Reconnecting, () => {
          console.log('🔄 LiveKit chat room reconnecting...');
          setIsConnected(false);
        });

        newRoom.on(RoomEvent.DataReceived, (payload, participant, kind, topic) => {
          try {
            // Decode data message
            const decoder = new TextDecoder();
            const messageText = decoder.decode(payload);
            const data = JSON.parse(messageText);
            
            // Handle chat messages
            if (data.type === 'chat_message' && data.message) {
              const message: MessageDto = data.message;
              console.log('📨 LiveKit chat message received:', message);
              
              // Call callback if provided
              if (callbackRef.current) {
                callbackRef.current(message);
              }
            } 
            // Handle typing indicators
            else if (data.type === 'typing_indicator' && data.data) {
              console.log('⌨️ LiveKit typing indicator received:', data.data);
              EventBus.emit('typing_indicator', data.data);
            }
            // Handle location sharing started
            else if (data.type === 'location_sharing_started' && data.data) {
              console.log('📍 LiveKit location sharing started:', data.data);
              EventBus.emit('location_sharing_started', data.data);
            }
            // Handle location update
            else if (data.type === 'location_update' && data.data) {
              console.log('📍 LiveKit location update received:', data.data);
              EventBus.emit('location_update_received', data.data);
            }
            // Handle location sharing ended
            else if (data.type === 'location_sharing_ended' && data.data) {
              console.log('🛑 LiveKit location sharing ended:', data.data);
              EventBus.emit('location_sharing_ended', data.data);
            }
            // Handle legacy format (direct MessageDto)
            else if (data.id && data.conversation_id) {
              const message: MessageDto = data;
              console.log('📨 LiveKit data message received (legacy format):', message);
              
              // Call callback if provided
              if (callbackRef.current) {
                callbackRef.current(message);
              }
            }
          } catch (error) {
            console.error('❌ Failed to parse LiveKit data message:', error);
          }
        });

        // Connect to room
        await newRoom.connect(tokenData.server_url, tokenData.token);
        
        roomRef.current = newRoom;
        setRoom(newRoom);
      } catch (error) {
        console.error('❌ Failed to connect to LiveKit room:', error);
        setIsConnecting(false);
        setIsConnected(false);
        roomRef.current = null;
      }
    };

    connectToRoom();

    // Cleanup on unmount or when conversation changes
    return () => {
      if (roomRef.current) {
        roomRef.current.disconnect().catch(err => {
          console.error('Error disconnecting from LiveKit room:', err);
        });
        roomRef.current = null;
        setRoom(null);
        setIsConnected(false);
      }
    };
  }, [enabled, conversationId, tokenData, isLoadingToken]);

  // Send message via LiveKit data channel
  const sendLiveKitMessage = useCallback(async (message: MessageDto) => {
    if (!roomRef.current || !isConnected) {
      console.warn('⚠️ LiveKit room not connected, cannot send message');
      return;
    }

    try {
      // Serialize message to JSON
      const encoder = new TextEncoder();
      const messageJson = JSON.stringify(message);
      const data = encoder.encode(messageJson);

      // Publish data to room
      await roomRef.current.localParticipant.publishData(
        data,
        DataPacket_Kind.RELIABLE
      );

      console.log('✅ LiveKit message sent:', message.id);
    } catch (error) {
      console.error('❌ Failed to send LiveKit message:', error);
    }
  }, [isConnected]);

  return {
    room,
    isConnected,
    isConnecting,
    sendLiveKitMessage,
    isLoadingToken,
  };
};

export default useLiveKitChat;


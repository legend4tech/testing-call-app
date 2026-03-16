/**
 * Deep link route handler for declining/ending calls from notification
 * Handles: kudicall://call/end/{channelId}
 * Declines/ends the call when opened from Decline button
 */
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import WebSocketManager from '@/services/websocketManager';

export default function CallEndDeepLink() {
  const { channelId } = useLocalSearchParams<{ channelId: string }>();
  const ws = WebSocketManager;

  useEffect(() => {
    if (channelId) {
      console.log('❌ Deep link: End call route - channelId:', channelId);
      
      // Send end/decline message to server
      if (ws.isConnected()) {
        ws.send({
          type: 'update_call_status',
          channel_id: channelId,
          status: 'ended',
        });
      }
      
      // Navigate to home
      router.replace('/(tabs)/Home');
    } else {
      console.error('❌ Missing channelId in end deep link');
      router.replace('/(tabs)/Home');
    }
  }, [channelId]);

  return null;
}





/**
 * Deep link route handler for accepting calls from notification
 * Handles: kudicall://call/accept/{channelId}?call_ui_type=store&caller_id=...&...
 * Auto-accepts the call when opened from Accept button
 */
import { router, useLocalSearchParams, usePathname } from 'expo-router';
import { useEffect, useRef } from 'react';
import WebSocketManager from '@/services/websocketManager';

export default function CallAcceptDeepLink() {
  const pathname = usePathname();
  const hasNavigated = useRef(false);
  const { 
    channelId,
    call_ui_type,
    caller_id,
    caller_name,
    caller_full_name,
    caller_profile_image_url,
    call_type,
    call_request
  } = useLocalSearchParams<{ 
    channelId: string;
    call_ui_type?: string;
    caller_id?: string;
    caller_name?: string;
    caller_full_name?: string;
    caller_profile_image_url?: string;
    call_type?: string;
    call_request?: string;
  }>();
  const ws = WebSocketManager;

  useEffect(() => {
    // Prevent duplicate navigation
    if (hasNavigated.current) {
      console.log('⏳ Already navigated, skipping duplicate navigation');
      return;
    }
    
    // Check if we're already on IncomingCall screen
    if (pathname.includes('/IncomingCall')) {
      console.log('⏸️ Already on IncomingCall screen, skipping navigation');
      return;
    }
    
    if (channelId) {
      hasNavigated.current = true;
      console.log('✅ Deep link: Accept call route - channelId:', channelId);
      console.log('✅ Deep link params:', {
        call_ui_type,
        caller_id,
        caller_name,
        call_type,
      });
      
      // Send accept message to server
      if (ws.isConnected()) {
        ws.send({
          type: 'update_call_status',
          channel_id: channelId,
          status: 'accepted',
        });
      }
      
      // Navigate to IncomingCall screen with autoAccept flag and all call data
      router.replace({
        pathname: "/(call)/IncomingCall",
        params: {
          channel_id: channelId,
          autoAccept: 'true',
          ...(call_ui_type && { call_ui_type }),
          ...(caller_id && { caller_id }),
          ...(caller_name && { caller_name }),
          ...(caller_full_name && { caller_full_name }),
          ...(caller_profile_image_url && { caller_profile_image_url }),
          ...(call_type && { call_type }),
          ...(call_request && { call_request }),
        },
      });
    } else {
      console.error('❌ Missing channelId in accept deep link');
      router.replace('/(tabs)/Home');
    }
  }, [channelId, call_ui_type, caller_id, caller_name, caller_full_name, caller_profile_image_url, call_type, call_request, pathname]);

  return null;
}


/**
 * Deep link route handler for incoming call notifications
 * Handles: kudicall://call/{channelId}?call_ui_type=store&caller_id=...&...
 * Shows incoming call UI where user can manually accept/decline
 */
import { router, useLocalSearchParams, usePathname } from 'expo-router';
import { useEffect, useRef } from 'react';

export default function CallDeepLink() {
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

  useEffect(() => {
    // Prevent duplicate navigation
    if (hasNavigated.current) {
      console.log('⏳ Already navigated, skipping duplicate navigation');
      return;
    }
    
    // Check if we're already on IncomingCall screen with the same channel_id
    if (pathname.includes('/IncomingCall')) {
      console.log('⏸️ Already on IncomingCall screen, skipping navigation');
      return;
    }
    
    if (channelId) {
      hasNavigated.current = true;
      console.log('📞 Deep link: Default call route - channelId:', channelId);
      console.log('📞 Deep link params:', {
        call_ui_type,
        caller_id,
        caller_name,
        call_type,
      });
      
      // Navigate to IncomingCall screen (user can manually accept/decline)
      // Pass all call data from query parameters
      router.replace({
        pathname: "/(call)/IncomingCall",
        params: {
          channel_id: channelId,
          autoAccept: 'false',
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
      console.error('❌ Missing channelId in deep link');
      router.replace('/(tabs)/Home');
    }
  }, [channelId, call_ui_type, caller_id, caller_name, caller_full_name, caller_profile_image_url, call_type, call_request, pathname]);

  return null;
}


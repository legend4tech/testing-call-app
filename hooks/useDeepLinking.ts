import { RootState } from '@/redux/store';
import WebSocketManager from '@/services/websocketManager';
import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';

/**
 * Hook to handle deep links for call notifications
 * Handles: kudicall://call/{channelId}, kudicall://call/accept/{channelId}, kudicall://call/end/{channelId}
 */
export const useDeepLinking = () => {
  const userInfo = useSelector((state: RootState) => state.user.userInfo);
  const ws = WebSocketManager;
  const isHandlingRef = useRef(false);

  useEffect(() => {
    // Handle deep links when app is running
    const subscription = Linking.addEventListener('url', handleDeepLink);

    // Check if app was opened via deep link
    Linking.getInitialURL().then((url) => {
      if (url) {
        console.log('🔗 App opened with deep link:', url);
        handleDeepLink({ url });
      }
    });

    return () => {
      subscription.remove();
    };
  }, [userInfo]);

  const handleDeepLink = async ({ url }: { url: string }) => {
    if (isHandlingRef.current) {
      console.log('⏳ Already handling a deep link, skipping...');
      return;
    }

    isHandlingRef.current = true;
    console.log('🔗 Handling deep link:', url);

    try {
      const parsed = Linking.parse(url);
      console.log('🔗 Parsed deep link:', parsed);

      // Handle kudicall://call/* URLs
      // Expo Router will automatically handle routes like:
      // kudicall://call/{channelId} -> app/call/[channelId].tsx
      // kudicall://call/accept/{channelId} -> app/call/accept/[channelId].tsx
      // kudicall://call/end/{channelId} -> app/call/end/[channelId].tsx
      
      if (parsed.scheme === 'kudicall' && parsed.hostname === 'call') {
        const path = parsed.path || '';
        const parts = path.split('/').filter(Boolean);
        const queryParams = parsed.queryParams || {};
        console.log('📞 Call deep link parts:', parts);
        console.log('📞 Call deep link query params:', queryParams);

        if (parts.length === 1) {
          // kudicall://call/{channelId}?query=params - Use Expo Router file-based routing
          // Query params will be automatically extracted by useLocalSearchParams in the route handler
          const channelId = parts[0];
          console.log('📞 Default call deep link - channelId:', channelId);
          // Use replace instead of push to prevent duplicate navigation
          router.replace(`/call/${channelId}`);
        } else if (parts.length === 2) {
          // kudicall://call/{action}/{channelId}?query=params
          const [action, channelId] = parts;
          console.log('📞 Call action deep link:', { action, channelId });

          if (action === 'accept' && channelId) {
            // Use Expo Router file-based routing - query params will be extracted automatically
            router.replace(`/call/accept/${channelId}`);
          } else if (action === 'end' && channelId) {
            // Use Expo Router file-based routing
            router.replace(`/call/end/${channelId}`);
          } else if (channelId) {
            // Unknown action but valid channelId - show incoming call UI
            router.replace(`/call/${channelId}`);
          }
        }
      }
    } catch (error) {
      console.error('❌ Error handling deep link:', error);
    } finally {
      // Reset after a short delay to allow navigation to complete
      setTimeout(() => {
        isHandlingRef.current = false;
      }, 2000);
    }
  };

  return { handleDeepLink };
};


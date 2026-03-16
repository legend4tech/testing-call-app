import { BASE_URL } from '@/config/axiosInstance';
import EventBus from '@/helpers/utils/eventBus';
import { removeData } from '@/helpers/utils/storage';

// Singleton WebSocket class
class WebSocketManager {
  private static instance: WebSocketManager | null = null;
  private socket: WebSocket | null = null;
  private listeners: Set<(data: any) => void> = new Set();
  private error: Event | null = null;
  private onlineStatus: Record<string, boolean> = {};
  private isExplicitlyClosed: boolean = false;  // Track explicit closes
  private currentUserId: string | null = null;
  private reconnectTimeout: ReturnType<typeof setTimeout> | null = null;

  private constructor() {}

  // Get singleton instance
  public static getInstance(): WebSocketManager {
    if (!WebSocketManager.instance) {
      WebSocketManager.instance = new WebSocketManager();
    }
    return WebSocketManager.instance;
  }

  // Connect to WebSocket with user ID
  public connect(userId: string | null | undefined) {
    // Logs disabled - uncomment below if needed for debugging
    // console.log("🔌 WebSocket connect() called with userId:", userId ? `${userId.substring(0, 5)}...` : 'null/undefined');
    
    if (!userId) {
      // Logs disabled - uncomment below if needed for debugging
      // console.warn("⚠️ No user ID provided, cannot connect to WebSocket");
      return;
    }

    // Check if already connected
    if (this.socket?.readyState === WebSocket.OPEN) {
      // Logs disabled - uncomment below if needed for debugging
      // console.log("✅ WebSocket already connected, skipping...");
      return;
    }

    // Reset flag when connecting
    this.isExplicitlyClosed = false;
    this.currentUserId = userId;

    // Clean the user ID
    const cleanUserId = userId;

    // Construct URL - use user_id instead of token
    // The URL format: wss://api.kudicall.com/v1/ws?user_id=${userId}
    const scheme = BASE_URL.includes("https") ? "wss" : "ws";
    // Extract base domain from BASE_URL (remove protocol and /v1 suffix)
    const baseUrl = BASE_URL.replace("https://", "").replace("http://", "").replace("/v1", "").trim();
    // Construct proper WebSocket URL with correct protocol
    const url = `${scheme}://${baseUrl}/v1/ws?user_id=${cleanUserId}`;
    console.log("🔗 WebSocket URL:", url);  


    try {
      this.socket = new WebSocket(url);
    
      this.socket.onopen = () => {
        this.error = null;
        console.log('✅ [WebSocket] Connection opened for user:', cleanUserId?.substring(0, 8) + '...');
        console.log('✅ [WebSocket] Ready state:', this.socket?.readyState, '(OPEN = 1)');
        EventBus.emit('websocket:status', { connected: true });
      };

      this.socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          console.log("🔍 WebSocket message:", JSON.stringify(data, null, 2));
          this.handleMessage(data);
          this.listeners.forEach((listener) => listener(data));
        } catch (error) {
          console.error("❌ Failed to parse WebSocket message:", error, event.data);
        }
      };

      this.socket.onerror = (error) => {
        console.error('❌ [WebSocket] Connection error for user:', cleanUserId?.substring(0, 8) + '...', error);
        this.error = error;
        EventBus.emit('websocket:status', { connected: false, error });
      };

      this.socket.onclose = (event) => {
        console.log('🔒 [WebSocket] Connection closed for user:', cleanUserId?.substring(0, 8) + '...');
        console.log('🔒 [WebSocket] Close code:', event.code, 'Reason:', event.reason || 'none');
        console.log('🔒 [WebSocket] Was clean:', event.wasClean);
        EventBus.emit('websocket:status', { connected: false });
        
        // Only attempt to reconnect if the connection wasn't explicitly closed
        if (!this.isExplicitlyClosed && this.currentUserId) {
          // Don't reconnect on auth errors
          if (event.code !== 1008 && event.code !== 4000 && event.code !== 4001) {
            console.log('🔄 [WebSocket] Attempting to reconnect in 3 seconds...');
            setTimeout(() => this.connect(this.currentUserId!), 3000);
          } else {
            console.log('⏸️ [WebSocket] Not reconnecting due to auth error (code:', event.code + ')');
          }
        } else {
          console.log('⏸️ [WebSocket] Not reconnecting - connection was explicitly closed or no user ID');
        }
      };
    } catch (error) {
      // Silently handle errors - no logging
      EventBus.emit('websocket:status', { connected: false, error });
    }
  }
//   {
//     "type": "IncomingCall",
//     "caller_id": "174102dd-bd5d-4661-8631-086743e7828c",
//     "caller_name": "Stella",
//     "caller_full_name": "Stella Maris",
//     "caller_profile_image_url": null,
//     "call_type": "audio",
//     "channel_id": "86a5875d-5aa9-438d-a67f-6d535af83cd7",
//     "status": "ringing",
//     "token": null,
//     "call_request": null,
//     "store_id": null
// }
  private handleMessage(data: any) {
    // Log connection status and ALL incoming messages for debugging
    const readyState = this.socket?.readyState;
    console.log('🔍 [WebSocket] Raw message received. Connection state:', readyState, '(OPEN = 1)');
    console.log('🔍 [WebSocket] Current user ID:', this.currentUserId?.substring(0, 8) + '...');
    console.log('🔍 [WebSocket] Raw message received:', JSON.stringify(data, null, 2));
    
    // DIAGNOSTIC: Log message type to help identify missing events
    const messageType = data.type || (data.IncomingCall ? 'IncomingCall (Rust enum)' : 
                                      data.CallStarted ? 'CallStarted (Rust enum)' :
                                      data.CallEnded ? 'CallEnded (Rust enum)' : 'Unknown');
    console.log('🔍 [WebSocket] Message type detected:', messageType);
    
    // Handle type-based format (new format from server)
    if (data.type) {
      switch (data.type) {
        case 'wallet_balance_updated':
          EventBus.emit('wallet_balance_updated', data.data);
          return;

        case 'wallet_transaction_notification':
          EventBus.emit('wallet_transaction_notification', data.data);
          return;

        case 'IncomingCall':
        case 'incoming_call': // Handle lowercase format
          console.log('📲 [WebSocket] IncomingCall event received:', JSON.stringify(data, null, 2));
          console.log('📲 [WebSocket] ✅ IncomingCall event detected - this should be received by callee');
          EventBus.emit('incoming_call', data.data || data);
          return;

        case 'call_started':
        case 'CallStarted': // Handle PascalCase from backend
          console.log('📞 [WebSocket] CallStarted event received:', JSON.stringify(data, null, 2));
          console.log('📞 [WebSocket] ✅ CallStarted event detected - this should be received by caller');
          // DIAGNOSTIC: Check if callee_profiles exist and log them
          const callStartedData = data.data || data;
          if (callStartedData?.callee_profiles && callStartedData.callee_profiles.length > 0) {
            console.log('📞 [WebSocket] ⚠️ CallStarted contains callee_profiles:', callStartedData.callee_profiles);
            const calleeUserIds = callStartedData.callee_profiles.map((p: any) => p.user_id);
            console.log('📞 [WebSocket] ⚠️ Backend should ALSO send IncomingCall to these callees:', calleeUserIds);
            console.log('📞 [WebSocket] ⚠️ CRITICAL: If callees do not receive IncomingCall, this is a BACKEND BUG');
            console.log('📞 [WebSocket] ⚠️ Expected flow: Backend sends CallStarted to caller AND IncomingCall to each callee');
          } else {
            console.log('📞 [WebSocket] ⚠️ CallStarted received but no callee_profiles found - this may indicate a backend issue');
          }
          EventBus.emit('call_started', data.data || data);
          return;

        case 'call_ended':
        case 'CallEnded': // Handle PascalCase from backend
          EventBus.emit('call_ended', data.data || data);
          return;

        case 'call_status_updated':
        case 'CallStatusUpdated':
          EventBus.emit('call_status_updated', data.data || data);
          return;

        case 'call_accepted':
        case 'CallAccepted':
          // Server sends this after callee accepts - contains token for LiveKit
          // Emit as call_status_updated with status 'accepted' for compatibility
          EventBus.emit('call_status_updated', {
            ...(data.data || data),
            status: 'accepted',
          });
          // Also emit as call_accepted for direct handling
          EventBus.emit('call_accepted', data.data || data);
          return;

        case 'chat_message_received':
        case 'ChatMessageReceived':
          // Format: { type: "ChatMessageReceived", message_id, conversation_id, sender_id, message_text, ... }
          // Data is at root level, not nested in data property
          EventBus.emit('chat_message_received', data.data || data);
          return;

        case 'messages_read':
        case 'MessagesRead':
          // Handle both formats: { type: "MessagesRead", ... } and { event: "messages_read", data: {...} }
          const messagesReadPayload = data.data || data;
          EventBus.emit('messages_read', messagesReadPayload);
          return;

        case 'typing_indicator':
        case 'TypingIndicator':
          EventBus.emit('typing_indicator', data.data || data);
          return;

        case 'message_edited':
        case 'MessageEdited':
          EventBus.emit('message_edited', data.data || data);
          return;

        case 'message_deleted':
        case 'MessageDeleted':
          EventBus.emit('message_deleted', data.data || data);
          return;

        case 'location_sharing_started':
        case 'LocationSharingStarted':
          EventBus.emit('location_sharing_started', data.data || data);
          return;

        case 'location_update_received':
        case 'LocationUpdateReceived':
          EventBus.emit('location_update_received', data.data || data);
          return;

        case 'location_sharing_ended':
        case 'LocationSharingEnded':
          EventBus.emit('location_sharing_ended', data.data || data);
          return;
        case 'newChatRequest':
        case 'NewChatRequest':
        case 'new_chat_request':
          console.log('📨 [WebSocket] New chat request received:', data.request_id || data.data?.request_id);
          EventBus.emit('new_chat_request', data.data || data);
          return;

        case 'chatRequestAccepted':
        case 'ChatRequestAccepted':
        case 'chat_request_accepted':
          // Customer notified that their request was accepted by a vendor
          console.log('✅ [WebSocket] Chat request accepted:', data.request_id || data.data?.request_id);
          EventBus.emit('chat_request_accepted', data.data || data);
          return;

        case 'chatRequestExpired':
        case 'ChatRequestExpired':
        case 'chat_request_expired':
          EventBus.emit('chat_request_expired', data.data || data);
          return;

        case 'chatRequestDeclined':
        case 'ChatRequestDeclined':
        case 'chat_request_declined':
          // Vendor declined the request (other stores can still accept)
          console.log('❌ [WebSocket] Chat request declined:', data.request_id || data.data?.request_id);
          EventBus.emit('chat_request_declined', data.data || data);
          return;

        case 'chatRequestMessageAdded':
        case 'ChatRequestMessageAdded':
        case 'chat_request_message_added':
          // Customer added more messages to their pending request
          console.log('💬 [WebSocket] Chat request message added:', data.request_id || data.data?.request_id);
          EventBus.emit('chat_request_message_added', data.data || data);
          return;

        case 'InstantProductSent':
          // Vendor sent instant product during call
          console.log('📦 [WebSocket] InstantProductSent received:', data.sender_id);
          EventBus.emit('instant_product_sent', data);
          return;

        case 'ProductSentInCall':
          // Vendor sent existing product during call
          console.log('📦 [WebSocket] ProductSentInCall received:', data.sender_id);
          EventBus.emit('product_sent_in_call', data);
          return;

        case 'Error':
          // Backend rejected the call (e.g. validation: "Request description must be at least 100 characters")
          const errorMessage = data.message || 'Call request was rejected';
          console.warn('❌ [WebSocket] Call request error from backend:', errorMessage);
          EventBus.emit('call_request_error', { message: errorMessage });
          return;

        default:
          console.warn("⚠️ Unknown message type:", data.type);
          console.warn("⚠️ Full message data:", JSON.stringify(data, null, 2));
      }
    }

    // Handle Rust enum format for ChatMessageReceived (backward compatibility)
    if (data.ChatMessageReceived) {
      EventBus.emit('chat_message_received', data.ChatMessageReceived);
      return;
    }

    // Handle Rust enum format for MessagesRead (backward compatibility)
    if (data.MessagesRead) {
      const messagesReadData = data.MessagesRead;
      EventBus.emit('messages_read', messagesReadData);
      return;
    }

    // Handle Rust enum format for TypingIndicator
    if (data.TypingIndicator) {
      EventBus.emit('typing_indicator', data.TypingIndicator);
      return;
    }

    // Handle Rust enum format for MessageEdited
    if (data.MessageEdited) {
      EventBus.emit('message_edited', data.MessageEdited);
      return;
    }

    // Handle Rust enum format for MessageDeleted
    if (data.MessageDeleted) {
      EventBus.emit('message_deleted', data.MessageDeleted);
      return;
    }

    // Handle Rust enum format for LocationSharingStarted
    if (data.LocationSharingStarted) {
      EventBus.emit('location_sharing_started', data.LocationSharingStarted);
      return;
    }

    // Handle Rust enum format for LocationUpdateReceived
    if (data.LocationUpdateReceived) {
      EventBus.emit('location_update_received', data.LocationUpdateReceived);
      return;
    }

    // Handle Rust enum format for LocationSharingEnded
    if (data.LocationSharingEnded) {
      EventBus.emit('location_sharing_ended', data.LocationSharingEnded);
      return;
    }

    // Handle old action-based format
    if (data.action === 'user_online_status' && data.data && typeof data.data.is_online === 'boolean') {
      this.onlineStatus[data.data.user_id] = data.data.is_online;
      return;
    }

    if (data.action === 'user_logout' || data.action === 'user_session_invalidated') {
      console.log(`⚠️ Received ${data.action} event from WebSocket`);
      this.handleForceLogout();
      return;
    }

    // Handle Rust enum format (fallback for backward compatibility)
    if (data.WalletBalanceUpdated) {
      const walletData = data.WalletBalanceUpdated;
      EventBus.emit('wallet_balance_updated', walletData);
      return;
    }
    
    if (data.WalletTransactionNotification) {
      const walletData = data.WalletTransactionNotification;
      EventBus.emit('wallet_transaction_notification', walletData);
      return;
    }
    
    if (data.CallStarted) {
      const callData = data.CallStarted;
      console.log('📞 [WebSocket] CallStarted event received (Rust enum format):', JSON.stringify(callData, null, 2));
      EventBus.emit('call_started', callData);
      return;
    }
    
    if (data.IncomingCall) {
      const callData = data.IncomingCall;
      console.log('📲 [WebSocket] IncomingCall event received (Rust enum format):', JSON.stringify(callData, null, 2));
      EventBus.emit('incoming_call', callData);
      return;
    }
    
    if (data.CallEnded) {
      const callData = data.CallEnded;
      console.log('📴 [WebSocket] CallEnded event received (Rust enum format):', JSON.stringify(callData, null, 2));
      EventBus.emit('call_ended', callData);
      return;
    }
    
    if (data.CallAccepted) {
      const callData = data.CallAccepted;
      // Emit as call_status_updated with status 'accepted' for compatibility
      EventBus.emit('call_status_updated', {
        ...callData,
        status: 'accepted',
      });
      // Also emit as call_accepted for direct handling
      EventBus.emit('call_accepted', callData);
      return;
    }
    
    if (data.CallStatusUpdated) {
      const callData = data.CallStatusUpdated;
      EventBus.emit('call_status_updated', callData);
      return;
    }
    
    if (data.Error) {
      const error = data.Error;
      EventBus.emit('websocket:error', error);
      return;
    }
    
    if (data.Connected) {
      return;
    }

    // Handle Rust enum format for Chat Request events (backward compatibility)
    if (data.NewChatRequest) {
      console.log('📨 [WebSocket] New chat request received (Rust enum):', data.NewChatRequest.request_id);
      EventBus.emit('new_chat_request', data.NewChatRequest);
      return;
    }

    if (data.ChatRequestAccepted) {
      console.log('✅ [WebSocket] Chat request accepted (Rust enum):', data.ChatRequestAccepted.request_id);
      EventBus.emit('chat_request_accepted', data.ChatRequestAccepted);
      return;
    }

    if (data.ChatRequestExpired) {
      console.log('⏰ [WebSocket] Chat request expired (Rust enum):', data.ChatRequestExpired.request_id);
      EventBus.emit('chat_request_expired', data.ChatRequestExpired);
      return;
    }

    if (data.ChatRequestDeclined) {
      console.log('❌ [WebSocket] Chat request declined (Rust enum):', data.ChatRequestDeclined.request_id);
      EventBus.emit('chat_request_declined', data.ChatRequestDeclined);
      return;
    }

    if (data.ChatRequestMessageAdded) {
      console.log('💬 [WebSocket] Chat request message added (Rust enum):', data.ChatRequestMessageAdded.request_id);
      EventBus.emit('chat_request_message_added', data.ChatRequestMessageAdded);
      return;
    }

    if (data.InstantProductSent) {
      console.log('📦 [WebSocket] InstantProductSent received (Rust enum)');
      EventBus.emit('instant_product_sent', data.InstantProductSent);
      return;
    }

    if (data.ProductSentInCall) {
      console.log('📦 [WebSocket] ProductSentInCall received (Rust enum)');
      EventBus.emit('product_sent_in_call', data.ProductSentInCall);
      return;
    }

    // If no format matches, log for debugging
  }

  private async handleForceLogout() {
    // Clear local storage
    await Promise.all([
      removeData("userToken"),
      removeData("sessionId"),
      removeData("deviceToken")
    ]);

    // Close the socket
    this.close();

    // Use EventBus to notify app of logout (navigation handled by event listener)
    EventBus.emit('websocket:force_logout', null);
  }

  // Check user's online status
  public checkUserOnlineStatus(userId: string) {
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN) {
      // Warning logs disabled - uncomment below if needed for debugging
      // console.warn("⚠️ WebSocket is not connected. Cannot check online status.");
      return;
    }

    const message = {
      "check_online_status": {
        "user_id": userId
      }
    };
    this.socket.send(JSON.stringify(message));
  }

  // Get online status for a specific user
  public getUserOnlineStatus(userId: string): boolean {
    return this.onlineStatus[userId] || false;
  }

  // Get all online statuses
  public getAllOnlineStatuses(): Record<string, boolean> {
    return { ...this.onlineStatus };
  }

  // Send message through WebSocket
  public sendMessage(message: any) {
    const readyState = this.socket?.readyState;
    if (readyState === WebSocket.OPEN && this.socket) {
      try {
        const messageStr = JSON.stringify(message);
        console.log('📤 [WebSocket] Sending message:', messageStr);
        this.socket.send(messageStr);
        return true;
      } catch (error) {
        console.error('❌ [WebSocket] Error sending message:', error);
        return false;
      }
    }
    console.warn('⚠️ [WebSocket] Cannot send message - not connected. State:', readyState, '(OPEN = 1)');
    console.warn('⚠️ [WebSocket] Current user ID:', this.currentUserId?.substring(0, 8) + '...');
    return false;
  }

  // Alias for sendMessage (for compatibility)
  public send(message: any) {
    return this.sendMessage(message);
  }

  public addMessageListener(listener: (data: any) => void): void {
    this.listeners.add(listener);
  }

  public removeMessageListener(listener: (data: any) => void): void {
    this.listeners.delete(listener);
  }

  // Get connection status
  public getIsConnected(): boolean {
    return this.isConnected();
  }

  // Check if connected
  public isConnected(): boolean {
    return this.socket?.readyState === WebSocket.OPEN || false;
  }

  // Get error status
  public getError() {
    return this.error;
  }

  // Close the WebSocket connection
  public close() {
    this.disconnect();
  }

  // Disconnect the WebSocket connection
  public disconnect() {
    if (this.socket) {
      this.isExplicitlyClosed = true;  // Set flag before closing
      this.socket.close();
      this.socket = null;
    }
    this.currentUserId = null;
    
    // Clear reconnection timeout
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
  }

  // Manual reconnect
  public reconnect(userId: string | null) {
    // Reconnect logs disabled - uncomment below if needed for debugging
    // console.log("🔄 Manually reconnecting WebSocket");
    this.disconnect();
    setTimeout(() => {
      if (userId) {
        this.connect(userId);
      }
    }, 100);
  }
}

const wsManager = WebSocketManager.getInstance();
export default wsManager;
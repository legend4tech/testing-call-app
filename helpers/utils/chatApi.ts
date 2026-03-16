import { createApiInstance } from '@/config/axiosInstance';
import {
  AudioUploadResponse,
  FileUploadResponse,
  ForwardMessageRequest,
  LocationSharingSessionDto,
  LocationUpdateDto,
  LocationUpdateRequest,
  MessageDto,
  SendAudioMessageRequest,
  SendCustomChatMessageRequest,
  SendFileMessageRequest,
  SendInstantProductRequest,
  SendProductMessageRequest,
  SendReplyMessageRequest,
  StartLocationSharingRequest
} from '@/helpers/types/chats/chat.type';
import { apiCall } from './request';

/**
 * Upload audio file for chat
 * @param audioUri - Local file URI from expo-av recording
 * @returns Upload response with file_url
 */
export const uploadChatAudio = async (audioUri: string): Promise<AudioUploadResponse> => {
  try {
    // Get file info
    const filename = audioUri.split('/').pop() || `audio_${Date.now()}.m4a`;
    
    // Create FormData for multipart upload
    const formData = new FormData();
    
    // Append file to FormData with field name "audio" (as per chat.md)
    formData.append('audio', {
      uri: audioUri,
      type: 'audio/m4a', // Default type, adjust if needed
      name: filename,
    } as any);

    // Use axios directly for multipart/form-data
    const api = await createApiInstance();
    const response = await api.post('/chat/upload/audio', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 60000, // 60 seconds for file upload
    });

    if (!response.data?.success || !response.data?.data) {
      throw new Error('Failed to upload audio: No data in response');
    }

    console.log('✅ Audio uploaded successfully:', response.data.data);
    return response.data.data;
  } catch (error: any) {
    console.error('❌ Error uploading audio:', error);
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }
    throw new Error('Failed to upload audio file. Please try again.');
  }
};

/**
 * Send audio message after uploading
 * @param request - Audio message request with uploaded URL
 * @returns MessageDto from backend
 */
export const sendAudioMessage = async (
  request: SendAudioMessageRequest
): Promise<MessageDto> => {
  try {
    // Verify request has recipient_id or store_id for backend to send notifications
    if (!request.recipient_id && !request.store_id) {
      console.error('❌ [sendAudioMessage] Missing recipient_id or store_id - backend cannot send notification');
      throw new Error('Cannot send audio message: recipient_id or store_id is required');
    }

    console.log('📤 [sendAudioMessage] Sending audio message. Push notification will be sent automatically to recipient.');
    const response = await apiCall<MessageDto>(
      '/chat/messages/audio',
      'POST',
      request
    );

    if (!response?.data) {
      throw new Error('Failed to send audio message: No data in response');
    }

    console.log('✅ Audio message sent successfully:', response.data);
    console.log('📬 Push notification should be sent to recipient by backend');
    return response.data;
  } catch (error: any) {
    console.error('❌ Error sending audio message:', error);
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }
    throw new Error('Failed to send audio message. Please try again.');
  }
};

/**
 * Send an existing store product as a chat message
 * POST /chat/messages with message_type: "instant_product"
 * Use this when the product already exists (e.g. customer adds to cart from vendor store)
 */
export const sendProductMessage = async (
  request: SendProductMessageRequest
): Promise<MessageDto> => {
  try {
    if (!request.conversation_id && !request.recipient_id && !request.store_id) {
      throw new Error('Either conversation_id, recipient_id, or store_id is required');
    }

    const response = await apiCall<MessageDto>('/chat/messages', 'POST', request);

    if (!response?.data) {
      throw new Error('Failed to send product message: No data in response');
    }

    return response.data;
  } catch (error: any) {
    console.error('❌ Error sending product message:', error);
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }
    throw error;
  }
};

/**
 * Send instant product in chat context
 * POST /chat/messages/instant-product
 * Requires: conversation_id OR recipient_id OR store_id, product_name, price
 */
export const sendInstantProductChat = async (
  request: SendInstantProductRequest
): Promise<MessageDto> => {
  try {
    if (!request.conversation_id && !request.recipient_id && !request.store_id) {
      throw new Error(
        'Either conversation_id, recipient_id, or store_id is required to send instant product'
      );
    }
    if (!request.product_name || request.price == null) {
      throw new Error('product_name and price are required');
    }

    const response = await apiCall<MessageDto>(
      '/chat/messages/instant-product',
      'POST',
      request
    );

    if (!response?.data) {
      throw new Error('Failed to send instant product: No data in response');
    }

    return response.data;
  } catch (error: any) {
    console.error('❌ Error sending instant product:', error);
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }
    throw error;
  }
};

/**
 * Upload file for chat (images, videos, documents)
 * @param fileUri - Local file URI
 * @param mimeType - MIME type of the file
 * @returns Upload response with file_url
 */
export const uploadChatFile = async (
  fileUri: string,
  mimeType: string
): Promise<FileUploadResponse> => {
  try {
    // Get file info
    const filename = fileUri.split('/').pop() || `file_${Date.now()}`;
    
    // Create FormData for multipart upload
    const formData = new FormData();
    
    // Append file to FormData with field name "file" (as per chat.md)
    formData.append('file', {
      uri: fileUri,
      type: mimeType,
      name: filename,
    } as any);

    // Use axios directly for multipart/form-data
    const api = await createApiInstance();
    const response = await api.post('/chat/upload/file', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 120000, // 120 seconds for file upload (50MB max)
    });

    if (!response.data?.success || !response.data?.data) {
      throw new Error('Failed to upload file: No data in response');
    }

    console.log('✅ File uploaded successfully:', response.data.data);
    return response.data.data;
  } catch (error: any) {
    console.error('❌ Error uploading file:', error);
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }
    throw new Error('Failed to upload file. Please try again.');
  }
};

/**
 * Send file message after uploading
 * @param request - File message request with uploaded URL
 * @returns MessageDto from backend
 */
export const sendFileMessage = async (
  request: SendFileMessageRequest
): Promise<MessageDto> => {
  try {
    // Verify request has recipient_id or store_id for backend to send notifications
    if (!request.recipient_id && !request.store_id) {
      console.error('❌ [sendFileMessage] Missing recipient_id or store_id - backend cannot send notification');
      throw new Error('Cannot send file message: recipient_id or store_id is required');
    }

    console.log('📤 [sendFileMessage] Sending file message. Push notification will be sent automatically to recipient.');
    const response = await apiCall<MessageDto>(
      '/chat/messages/file',
      'POST',
      request
    );

    if (!response?.data) {
      throw new Error('Failed to send file message: No data in response');
    }

    console.log('✅ File message sent successfully:', response.data);
    console.log('📬 Push notification should be sent to recipient by backend');
    return response.data;
  } catch (error: any) {
    console.error('❌ Error sending file message:', error);
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }
    throw new Error('Failed to send file message. Please try again.');
  }
};

/**
 * Send typing indicator to conversation
 * @param conversationId - Conversation ID
 * @param isTyping - Whether user is typing
 */
export const sendTypingIndicator = async (
  conversationId: string,
  isTyping: boolean
): Promise<void> => {
  try {
    await apiCall(
      `/chat/conversations/${conversationId}/typing`,
      'POST',
      {
        is_typing: isTyping,
      }
    );
    console.log(`⌨️ Typing indicator sent: ${isTyping ? 'typing' : 'stopped'}`);
  } catch (error: any) {
    console.error('❌ Error sending typing indicator:', error);
    // Don't throw - typing indicators are non-critical
  }
};

/**
 * Forward a message to one or more conversations
 * @param request - Forward message request with message_id and target_conversation_ids
 * @returns Array of MessageDto (one for each target conversation)
 */
export const forwardMessage = async (
  request: ForwardMessageRequest
): Promise<MessageDto[]> => {
  try {
    if (!request.message_id) {
      throw new Error('message_id is required');
    }

    // At least one of recipient_ids, store_ids, or target_conversation_ids must be provided
    const hasRecipients = request.recipient_ids && request.recipient_ids.length > 0;
    const hasStores = request.store_ids && request.store_ids.length > 0;
    const hasConversations = request.target_conversation_ids && request.target_conversation_ids.length > 0;

    if (!hasRecipients && !hasStores && !hasConversations) {
      throw new Error('At least one of recipient_ids, store_ids, or target_conversation_ids must be provided');
    }

    console.log('📤 [forwardMessage] Forwarding message:', request.message_id, {
      recipient_ids: request.recipient_ids?.length || 0,
      store_ids: request.store_ids?.length || 0,
      target_conversation_ids: request.target_conversation_ids?.length || 0,
    });

    const response = await apiCall<MessageDto[]>(
      '/chat/messages/forward',
      'POST',
      request
    );

    if (!response?.data) {
      throw new Error('Failed to forward message: No data in response');
    }

    console.log('✅ Message forwarded successfully to', response.data.length, 'conversations');
    return response.data;
  } catch (error: any) {
    console.error('❌ Error forwarding message:', error);
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }
    throw new Error('Failed to forward message. Please try again.');
  }
};

/**
 * Send a reply message
 * @param request - Reply message request with message_text and reply_to_message_id
 * @returns MessageDto with reply_to field populated
 */
export const sendReplyMessage = async (
  request: SendReplyMessageRequest
): Promise<MessageDto> => {
  try {
    if (!request.reply_to_message_id) {
      throw new Error('reply_to_message_id is required');
    }

    if (!request.message_text) {
      throw new Error('message_text is required');
    }

    // Verify request has recipient_id or store_id for backend to send notifications
    if (!request.recipient_id && !request.store_id) {
      console.error('❌ [sendReplyMessage] Missing recipient_id or store_id - backend cannot send notification');
      throw new Error('Cannot send reply message: recipient_id or store_id is required');
    }

    console.log('📤 [sendReplyMessage] Sending reply message. Push notification will be sent automatically to recipient.');
    const response = await apiCall<MessageDto>(
      '/chat/messages/reply',
      'POST',
      request
    );

    if (!response?.data) {
      throw new Error('Failed to send reply message: No data in response');
    }

    console.log('✅ Reply message sent successfully:', response.data);
    console.log('📬 Push notification should be sent to recipient by backend');
    return response.data;
  } catch (error: any) {
    console.error('❌ Error sending reply message:', error);
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }
    throw new Error('Failed to send reply message. Please try again.');
  }
};

/**
 * Edit a text message
 * @param messageId - UUID of message to edit
 * @param messageText - New message text
 * @returns Updated MessageDto
 */
export const editMessage = async (
  messageId: string,
  messageText: string
): Promise<MessageDto> => {
  try {
    console.log('✏️ [editMessage] Editing message:', messageId);
    const response = await apiCall<MessageDto>(
      `/chat/messages/${messageId}`,
      'PATCH',
      {
        message_text: messageText,
      }
    );

    if (!response?.data) {
      throw new Error('Failed to edit message: No data in response');
    }

    console.log('✅ Message edited successfully:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('❌ Error editing message:', error);
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }
    throw new Error('Failed to edit message. Please try again.');
  }
};

/**
 * Edit a custom chat message's payload
 * PATCH /chat/messages/{messageId} with updated custom_payload
 */
export const editCustomChatMessage = async (
  messageId: string,
  customPayload: Record<string, unknown>
): Promise<MessageDto> => {
  try {
    const response = await apiCall<MessageDto>(
      `/chat/messages/${messageId}`,
      'PATCH',
      { custom_payload: customPayload }
    );

    if (!response?.data) {
      throw new Error('Failed to edit custom message: No data in response');
    }

    return response.data;
  } catch (error: any) {
    console.error('❌ Error editing custom chat message:', error);
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }
    throw error;
  }
};

/**
 * Delete a message (soft delete)
 * @param messageId - UUID of message to delete
 * @returns Success message
 */
export const deleteMessage = async (messageId: string): Promise<void> => {
  try {
    console.log('🗑️ [deleteMessage] Deleting message:', messageId);
    await apiCall(
      `/chat/messages/${messageId}`,
      'DELETE'
    );

    console.log('✅ Message deleted successfully');
  } catch (error: any) {
    console.error('❌ Error deleting message:', error);
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }
    throw new Error('Failed to delete message. Please try again.');
  }
};

/**
 * Start location sharing session
 * @param request - Location sharing request with recipient_id/store_id, conversation_id, duration_minutes
 * @returns LocationSharingSessionDto with session_id
 */
export const startLocationSharing = async (
  request: StartLocationSharingRequest
): Promise<LocationSharingSessionDto> => {
  try {
    // Verify request has recipient_id or store_id
    if (!request.recipient_id && !request.store_id) {
      console.error('❌ [startLocationSharing] Missing recipient_id or store_id');
      throw new Error('Cannot start location sharing: recipient_id or store_id is required');
    }

    console.log('📍 [startLocationSharing] Starting location sharing session');
    console.log('📍 [startLocationSharing] Request payload:', JSON.stringify(request, null, 2));
    
    const response = await apiCall<LocationSharingSessionDto>(
      '/chat/location/start',
      'POST',
      request
    );

    // Add detailed logging to see what we actually received
    console.log('📥 [startLocationSharing] Full response object:', JSON.stringify(response, null, 2));
    console.log('📥 [startLocationSharing] Response.data:', JSON.stringify(response?.data, null, 2));
    console.log('📥 [startLocationSharing] Response.data keys:', response?.data ? Object.keys(response.data) : 'no data');
    console.log('📥 [startLocationSharing] Response.data.session_id:', response?.data?.session_id);
    console.log('📥 [startLocationSharing] Response.data.id:', response?.data?.id);

    if (!response?.data) {
      console.error('❌ [startLocationSharing] No data in response. Full response:', response);
      throw new Error('Failed to start location sharing: No data in response');
    }

    // Check if session_id exists, or if it's using a different field name
    const sessionId = response.data.session_id || response.data.id || (response.data as any).sessionId;
    if (!sessionId) {
      console.error('❌ [startLocationSharing] No session_id found in response.');
      console.error('❌ [startLocationSharing] Response.data structure:', JSON.stringify(response.data, null, 2));
      console.error('❌ [startLocationSharing] Response.data keys:', Object.keys(response.data));
      throw new Error('Session ID not returned from server. Response: ' + JSON.stringify(response.data));
    }

    // If backend uses 'id' instead of 'session_id', normalize it
    if (!response.data.session_id && response.data.id) {
      console.log('⚠️ [startLocationSharing] Backend returned "id" instead of "session_id", normalizing...');
      response.data.session_id = response.data.id;
    }

    console.log('✅ Location sharing session started. Session ID:', sessionId);
    return response.data;
  } catch (error: any) {
    console.error('❌ Error starting location sharing:', error);
    // Log the full error response if available
    if (error.response) {
      console.error('❌ [startLocationSharing] Error response status:', error.response.status);
      console.error('❌ [startLocationSharing] Error response data:', JSON.stringify(error.response.data, null, 2));
      console.error('❌ [startLocationSharing] Error response headers:', error.response.headers);
    }
    if (error.message) {
      console.error('❌ [startLocationSharing] Error message:', error.message);
    }
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }
    throw new Error('Failed to start location sharing. Please try again.');
  }
};

/**
 * Send location update for an active session
 * @param sessionId - Session ID from startLocationSharing response
 * @param update - Location update with latitude, longitude, and optional accuracy/heading/speed
 * @returns LocationUpdateDto
 */
export const sendLocationUpdate = async (
  sessionId: string,
  update: LocationUpdateRequest
): Promise<LocationUpdateDto> => {
  try {
    if (!sessionId) {
      throw new Error('sessionId is required');
    }

    if (update.latitude === undefined || update.longitude === undefined) {
      throw new Error('latitude and longitude are required');
    }

    console.log('📍 [sendLocationUpdate] Sending location update for session:', sessionId);
    const response = await apiCall<LocationUpdateDto>(
      `/chat/location/${sessionId}/update`,
      'POST',
      update
    );

    if (!response?.data) {
      throw new Error('Failed to send location update: No data in response');
    }

    console.log('✅ Location update sent successfully');
    return response.data;
  } catch (error: any) {
    console.error('❌ Error sending location update:', error);
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }
    throw new Error('Failed to send location update. Please try again.');
  }
};

/**
 * Stop location sharing session
 * @param sessionId - Session ID from startLocationSharing response
 * @returns Success message
 */
export const stopLocationSharing = async (sessionId: string): Promise<void> => {
  try {
    if (!sessionId) {
      throw new Error('sessionId is required');
    }

    console.log('🛑 [stopLocationSharing] Stopping location sharing session:', sessionId);
    await apiCall(
      `/chat/location/${sessionId}/stop`,
      'POST'
    );

    console.log('✅ Location sharing session stopped successfully');
  } catch (error: any) {
    console.error('❌ Error stopping location sharing:', error);
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }
    throw new Error('Failed to stop location sharing. Please try again.');
  }
};

/**
 * Get active location sharing sessions for current user
 * @returns Array of LocationSharingSessionDto
 */
export const getActiveLocationSessions = async (): Promise<LocationSharingSessionDto[]> => {
  try {
    console.log('📋 [getActiveLocationSessions] Fetching active location sessions');
    const response = await apiCall<LocationSharingSessionDto[]>(
      '/chat/location/sessions',
      'GET'
    );

    if (!response?.data) {
      throw new Error('Failed to get active location sessions: No data in response');
    }

    console.log('✅ Active location sessions fetched:', response.data.length);
    return response.data;
  } catch (error: any) {
    console.error('❌ Error getting active location sessions:', error);
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }
    throw new Error('Failed to get active location sessions. Please try again.');
  }
};

/**
 * Send a custom chat message (unified endpoint for product messages etc.)
 * POST /chat/messages with message_type: "custom"
 * Backend persists the message and sends ChatMessageReceived via WebSocket.
 */
export const sendCustomChatMessage = async (
  request: SendCustomChatMessageRequest
): Promise<MessageDto> => {
  try {
    if (!request.conversation_id && !request.recipient_id && !request.store_id) {
      throw new Error('Either conversation_id, recipient_id, or store_id is required');
    }

    const response = await apiCall<MessageDto>('/chat/messages', 'POST', request);

    if (!response?.data) {
      throw new Error('Failed to send custom chat message: No data in response');
    }

    return response.data;
  } catch (error: any) {
    console.error('❌ Error sending custom chat message:', error);
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }
    throw error;
  }
};


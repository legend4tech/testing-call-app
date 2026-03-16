// Backend DTOs matching chat.md architecture
export interface ConversationDto {
  id: string;
  other_participant_id: string;
  other_participant_name: string;
  other_participant_full_name?: string;
  other_participant_profile_image_url?: string | null;
  last_message_preview?: string | null;
  last_message_type?: string;
  last_message_created_at?: string;
  last_message_at?: string; // Alternative field name for last message timestamp
  unread_count: number;
  type?: string; // user-to-user, user-to-store, etc.
  conversation_type?: string; // Alias for type: user-to-user, user-to-vendor, user-to-store, etc.
  store_id?: string; // Store ID for store conversations
  store_name?: string; // Store name for store conversations
  store_logo_url?: string | null; // Store logo URL for store conversations
  room_name?: string; // LiveKit room name
  created_at?: string;
  updated_at?: string;
}

export interface MessageDto {
  id: string;
  conversation_id: string;
  sender_id: string;
  sender_name?: string;
  sender_full_name?: string;
  sender_profile_image_url?: string | null;
  message_text?: string | null;
  message_type: string; // "text", "image", "audio", "file", "contact", "live_location"
  file_name?: string | null;
  file_url?: string | null;
  local_file_path?: string | null; // Local cached path for offline playback
  created_at: string;
  read_at?: string | null;
  // Edit/Delete fields
  edited_at?: string | null;
  is_deleted?: boolean;
  deleted_at?: string | null;
  // Reply field
  reply_to?: {
    message_id: string;
    preview_text?: string;
    message_type: string;
    sender_id: string;
    sender_name?: string;
  };
  // Contact message data
  contact_data?: {
    user_id: string;
    name: string;
    phone?: string;
    profile_image_url?: string;
  };
  // Instant product (vendor sent to customer or vice versa)
  instant_product?: Record<string, unknown>;
  // Custom message fields (for custom WebSocket messages)
  custom_event_type?: string;
  custom_payload?: unknown;
}

// Request types for API calls
export interface SendMessageRequest {
  message_text?: string; // Optional for audio/file messages
  message_type?: string; // "text", "audio", "image", "file"
  file_url?: string; // For audio/image/file messages
  file_name?: string; // For audio/image/file messages
  recipient_id?: string; // Optional - either recipient_id OR store_id must be provided
  store_id?: string; // Optional - either recipient_id OR store_id must be provided
  conversation_id?: string;
}

export interface LiveKitTokenResponse {
  token: string;
  room_name: string;
  server_url: string;
}

// Audio upload and message types
export interface AudioUploadResponse {
  file_url: string; // Full Cloudflare R2 URL
  file_name: string;
  file_size: number;
  mime_type: string; // e.g., "audio/mpeg", "audio/wav"
}

export interface SendAudioMessageRequest {
  audio_url: string; // Required - URL from upload
  mime_type: string; // Required - e.g., "audio/mpeg", "audio/wav"
  file_size: number; // Required - Size in bytes
  duration_seconds?: number; // Optional - Audio duration
  conversation_id?: string;
  recipient_id?: string;
  store_id?: string;
}

// File upload and message types
export interface FileUploadResponse {
  file_url: string; // Full Cloudflare URL (Images API for images, R2 for other files)
  file_name: string;
  file_size: number;
  mime_type: string; // e.g., "image/jpeg", "video/mp4", "application/pdf"
  thumbnail_url?: string; // Optional - for images/videos
}

export interface SendFileMessageRequest {
  file_url: string; // Required - URL from upload
  file_name: string; // Required - Original filename
  mime_type: string; // Required - e.g., "image/jpeg", "video/mp4", "application/pdf"
  file_size: number; // Required - Size in bytes
  thumbnail_url?: string; // Optional - For images/videos
  conversation_id?: string;
  recipient_id?: string;
  store_id?: string;
}

// Instant product request (chat context)
export interface InstantProductComplimentaryItem {
  name: string;
  price: number;
}

export interface InstantProductComplimentaryGroup {
  group_name: string;
  min_selections: number;
  max_selections: number;
  items: InstantProductComplimentaryItem[];
}

export interface InstantProductExtraItem {
  name: string;
  price: number;
}

export interface InstantProductExtraGroup {
  group_name: string;
  items: InstantProductExtraItem[];
}

export interface SendInstantProductRequest {
  conversation_id?: string;
  recipient_id?: string;
  store_id?: string;
  product_name: string;
  price: number;
  product_description?: string;
  category_name?: string;
  save_to_db?: boolean;
  product_image_id?: string;
  complimentary?: InstantProductComplimentaryGroup[];
  extras?: InstantProductExtraGroup[];
  quantity?: number;
}

// Send existing product as a chat message (product already exists in store)
export interface SendProductMessageRequest {
  conversation_id?: string;
  recipient_id?: string;
  store_id?: string;
  message_type: 'instant_product';
  instant_product: {
    product_name: string;
    price: string | number;
    product_description?: string | null;
    category_name?: string | null;
    image_url?: string | null;
    quantity?: number;
    [key: string]: unknown;
  };
}

// Custom chat message request (unified endpoint for product messages)
export interface SendCustomChatMessageRequest {
  conversation_id?: string;
  recipient_id?: string;
  store_id?: string;
  message_type: 'custom';
  custom_event_type: string;
  custom_payload: Record<string, unknown>;
}

// Reply message request
export interface SendReplyMessageRequest {
  message_text: string; // Required - The reply text
  reply_to_message_id: string; // Required - UUID of message being replied to
  conversation_id?: string;
  recipient_id?: string;
  store_id?: string;
}

// Forward message request
export interface ForwardMessageRequest {
  message_id: string; // Required - UUID of message to forward
  recipient_ids?: string[]; // Optional: User IDs to forward to (backend will create conversations if needed)
  store_ids?: string[]; // Optional: Store IDs to forward to (resolves to owner_ids, backend will create conversations if needed)
  // Legacy support - keep for backward compatibility but prefer recipient_ids/store_ids
  target_conversation_ids?: string[]; // Optional: Direct conversation IDs (if you already have them)
}

// Location sharing types
export interface StartLocationSharingRequest {
  recipient_id?: string; // Optional - either recipient_id OR store_id must be provided
  store_id?: string; // Optional - either recipient_id OR store_id must be provided
  conversation_id?: string; // Optional - if provided, user must be participant
  duration_minutes?: number; // Optional - in minutes (defaults to backend default if not provided)
}

export interface LocationSharingSessionDto {
  id: string; // Session UUID
  session_id: string; // Session ID (same as id, for consistency)
  conversation_id?: string;
  sharer_id: string;
  recipient_id: string;
  status: 'active' | 'paused' | 'ended';
  started_at: string;
  ended_at?: string;
  expires_at?: string;
  created_at: string;
  updated_at: string;
  sharer_name?: string;
  sharer_full_name?: string;
  recipient_name?: string;
  recipient_full_name?: string;
}

export interface LocationUpdateRequest {
  latitude: number; // Required - latitude (-90 to 90)
  longitude: number; // Required - longitude (-180 to 180)
  accuracy?: number; // Optional - accuracy in meters
  heading?: number; // Optional - heading in degrees (0-360)
  speed?: number; // Optional - speed in m/s
}

export interface LocationUpdateDto {
  id: string;
  session_id: string;
  latitude: number;
  longitude: number;
  accuracy?: number;
  heading?: number;
  speed?: number;
  timestamp: string;
}

// Legacy types (keeping for backward compatibility)
export interface ChatData {
  id: string;
  name: string;
  profile_image: string | null;
  username: string;
  last_message: Message | null;
}

export interface ChatProps {
  item: Message, 
  sender?: string, 
  name?: string
  isStatus?: boolean
}

export interface Message {
  id: string;
  ordering_number: number;
  sender_id: string;
  receiver_id: string;
  message: string;
  file_url: string | null;
  seen: boolean;
  reply_message_id: string | null;
  reply_message: Message | null;
  is_forwarded: boolean;
  location: location | null;
  created_at: string;
  updated_at: string;
}

type location = {
  longitude: string;
  latitude: string;
}
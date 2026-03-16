/**
 * Status of a keyword/category chat request
 */
export type KeywordChatRequestStatus =
  | "pending"
  | "assigned"
  | "expired"
  | "cancelled";

/**
 * Main DTO for keyword/category chat requests
 */
export interface KeywordChatRequestDto {
  id: string;
  status: KeywordChatRequestStatus;
  user_id: string;
  keyword_id: string | null;
  store_category_id: number | null;
  initial_message_text: string;
  expires_at: string;
  created_at: string;
  updated_at: string;
  keyword_name: string;
  keyword_image_url: string;
  target_store_id: string | null; // For vendor - which store to use when accepting
  assigned_store_id: string | null;
  conversation_id: string | null;
  // Optional customer info (only visible after acceptance for vendors)
  customer_name?: string;
  customer_profile_image_url?: string;
}

/**
 * Message sent as part of a chat request (before acceptance)
 */
export interface KeywordChatRequestMessageDto {
  id: string;
  request_id: string;
  message_text: string;
  message_type?: string;
  file_url?: string;
  file_name?: string;
  created_at: string;
}

/**
 * Payload for accepting a chat request
 */
export interface AcceptChatRequestPayload {
  store_id: string; // Must match target_store_id from the request
  message_text: string; // Required first message from vendor
}

/**
 * Payload for declining a chat request
 */
export interface DeclineChatRequestPayload {
  store_id: string; // Must match target_store_id from the request
}

/**
 * Payload for adding a message to a pending request
 */
export interface AddMessageToRequestPayload {
  message_text: string;
}

/**
 * Response when accepting a chat request
 */
export interface AcceptChatRequestResponse {
  request: KeywordChatRequestDto;
  message: string;
}

/**
 * WebSocket event for new chat request (sent to vendors)
 */
export interface NewChatRequestEvent {
  type: "newChatRequest";
  request_id: string;
  user_id: string;
  keyword_id: string | null;
  keyword_name: string;
  keyword_image_url: string;
  store_category_id: number | null;
  initial_message_text: string;
  expires_at: string;
  target_store_id: string; // Which store should respond
}

/**
 * WebSocket event when a chat request is accepted (sent to customer)
 */
export interface ChatRequestAcceptedEvent {
  type: "chatRequestAccepted";
  request_id: string;
  conversation_id: string;
  store_id: string;
  store_name: string;
  store_profile_image_url?: string;
}

/**
 * WebSocket event when a chat request expires
 */
export interface ChatRequestExpiredEvent {
  type: "chatRequestExpired";
  request_id: string;
}
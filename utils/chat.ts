import { MessageStatus } from "@/components/chats/MessageStatusIndicator";

export const getMessageStatus = (message: any): MessageStatus => {
    const messageId = String(message._id);
    const messageData = (message as any).messageData;

    // Priority 1: Check sync_status first (most reliable indicator)
    // If sync_status is explicitly set, use it (unless it's 'failed', then treat as pending)
    if (messageData?.sync_status) {
      if (messageData.sync_status === "synced") {
        // Message is synced - check if read
        if (messageData?.read_at) {
          return "read";
        }
        return "sent";
      } else if (messageData.sync_status === "pending") {
        return "pending";
      }
      // If sync_status is 'failed', treat as pending (still trying to send)
      return "pending";
    }

    // Priority 2: Check if message is read (has read_at timestamp)
    if (messageData?.read_at) {
      return "read";
    }

    // Priority 3: Check temp ID (fallback for optimistic messages without sync_status)
    if (messageId.startsWith("temp-")) {
      return "pending";
    }

    // Default to sent (message exists and has no pending indicators)
    return "sent";
}
export const getMessageRecipient = (params: {
    recipientId?: string;
    storeId?: string;
    chatId?: string;
  }): { finalRecipientId?: string; finalStoreId?: string } => {
    const { recipientId, storeId, chatId } = params;
  
    // If storeId is provided, prioritize it - don't use recipient_id
    if (storeId) {
      return {
        finalRecipientId: undefined,
        finalStoreId: storeId,
      };
    }
    return {
      finalRecipientId: recipientId || chatId,
      finalStoreId: undefined,
    };
  };
  /**
 * Normalize reply data structure from API or SQLite format
 * Handles both API format (message_id, preview_text) and SQLite format (id, message_text)
 */
export const normalizeReplyData = (data: any): any => {
    if (!data) return null;
  
    // Handle API structure (message_id, preview_text)
    if (data.message_id) {
      return {
        _id: data.message_id,
        text: data.preview_text || data.message_text || "",
        user: {
          _id: data.sender_id,
          name: data.sender_name || data.sender_full_name || "User",
        },
        type: data.message_type || "text",
        image:
          data.message_type === "image" && data.file_url ? data.file_url : undefined,
        video:
          data.message_type === "video" && data.file_url ? data.file_url : undefined,
      };
    }
  
    // Handle SQLite structure (id, message_text)
    if (data.id || data.message_text || data.sender_id) {
      return {
        _id: data.id || data._id || data.message_id,
        text: data.message_text || data.preview_text || data.text || "",
        user: {
          _id: data.sender_id,
          name: data.sender_name || data.sender_full_name || "User",
        },
        type: data.message_type || data.type || "text",
        image:
          data.message_type === "image" && data.file_url ? data.file_url : undefined,
        video:
          data.message_type === "video" && data.file_url ? data.file_url : undefined,
      };
    }
  
    // If already in correct format
    if (data._id && data.user) {
      return data;
    }
  
    return null;
  };
  export const getFileIcon = (mimeType: string): string => {
    if (mimeType.includes("pdf")) return "document-text";
    if (mimeType.includes("word") || mimeType.includes("doc")) return "document";
    if (mimeType.includes("excel") || mimeType.includes("sheet")) return "grid";
    if (mimeType.includes("powerpoint") || mimeType.includes("presentation")) return "easel";
    if (mimeType.includes("zip") || mimeType.includes("rar")) return "archive";
    return "document-text-outline";
  };
  /**
 * Format a date to message time string (e.g., "2:30 PM")
 */
export const formatMessageTime = (date: Date | string): string => {
    const d = typeof date === "string" ? new Date(date) : date;
    return d.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };
/**
 * Get human-readable file type label from mime type
 */
export const getFileTypeLabel = (mimeType: string): string => {
 if (mimeType.includes("pdf")) return "PDF Document";
 if (mimeType.includes("doc")) return "Word Document";
 if (mimeType.includes("excel") || mimeType.includes("sheet")) return "Spreadsheet";
 if (mimeType.includes("powerpoint") || mimeType.includes("presentation")) return "Presentation";
 if (mimeType.includes("zip") || mimeType.includes("rar")) return "Archive";
 return "Document";
};
/**
 * Check if message is an image message
 */
export const isImageMessage = (message: any): boolean => {
    const msgType = message.type || message.messageData?.message_type;
    return msgType === "image";
  };
  
  /**
   * Check if message is an audio message
   */
  export const isAudioMessage = (message: any): boolean => {
    const msgType = message.type || message.messageData?.message_type;
    return msgType === "audio";
  };
  
  /**
   * Check if message is a file/document message
   */
  export const isFileMessage = (message: any): boolean => {
    const msgType = message.type || message.messageData?.message_type;
    return msgType === "file" || msgType === "document";
  };
  
  /**
   * Check if message is a location message
   */
  export const isLocationMessage = (message: any): boolean => {
    const msgType = message.type || message.messageData?.message_type;
    return msgType === "location" || msgType === "live_location";
  };
  
  /**
   *    Check if message is a contact message
   */
  export const isContactMessage = (message: any): boolean => {
    const msgType = message.type || message.messageData?.message_type;
    return msgType === "contact";
  };

  /**
   * Check if message is an instant product message (legacy: vendor/customer product card)
   * Kept for backward compatibility with existing messages in DB.
   */
  export const isInstantProductMessage = (message: any): boolean => {
    const msgType = message.type || message.messageData?.message_type;
    return msgType === "instant_product";
  };

  /**
   * Product-related custom_event_type values.
   * Both cart_product and shared_product are sent as message_type: "custom".
   */
  const PRODUCT_CUSTOM_EVENTS = ["cart_product", "shared_product"];

  /**
   * Check if message is a custom product message (cart_product or shared_product).
   * This is the primary detection path for all product messages going forward.
   */
  export const isCustomProductMessage = (message: any): boolean => {
    const msgType = message.type || message.messageData?.message_type;
    const eventType = message.messageData?.custom_event_type;
    return msgType === "custom" && PRODUCT_CUSTOM_EVENTS.includes(eventType);
  };

  /**
   * Normalize a MessageDto so that custom product messages
   * always have `instant_product` and `custom_event_type` populated.
   * Safe to call multiple times — returns the same object if already normalized.
   */
  export const normalizeProductMessageDto = (msg: any): any => {
    if (!msg) return msg;

    // Custom product messages (cart_product / shared_product) → instant_product
    if (
      msg.message_type === "custom" &&
      PRODUCT_CUSTOM_EVENTS.includes(msg.custom_event_type) &&
      !msg.instant_product
    ) {
      try {
        const payload =
          typeof msg.custom_payload === "string"
            ? JSON.parse(msg.custom_payload)
            : msg.custom_payload;
        if (payload) {
          msg.instant_product = payload;
        }
      } catch {
        // ignore parse errors
      }
    }

    return msg;
  };
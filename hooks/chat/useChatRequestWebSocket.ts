import { useEffect, useRef } from "react";
import EventBus from "@/helpers/utils/eventBus";
import {
  NewChatRequestEvent,
  ChatRequestAcceptedEvent,
  ChatRequestExpiredEvent,
  KeywordChatRequestDto,
} from "@/helpers/types/chats/chatRequest.type";

interface UseChatRequestWebSocketOptions {
  /**
   * Called when vendor receives a new keyword/category chat request
   * Contains request details including target_store_id for accepting
   */
  onNewChatRequest?: (request: NewChatRequestEvent) => void;

  /**
   * Called when customer's request is accepted by a vendor
   * Contains conversation_id to navigate to the new chat
   */
  onChatRequestAccepted?: (data: ChatRequestAcceptedEvent) => void;

  /**
   * Called when a chat request expires (no vendor accepted in time)
   */
  onChatRequestExpired?: (data: ChatRequestExpiredEvent) => void;

  /**
   * Called when a vendor declines the request
   * Note: Other vendors can still accept
   */
  onChatRequestDeclined?: (data: { request_id: string; store_id: string }) => void;

  /**
   * Called when customer adds more messages to their pending request
   * Vendors should refresh their request messages view
   */
  onChatRequestMessageAdded?: (data: {
    request_id: string;
    message_text: string;
    created_at: string;
  }) => void;
}
const useChatRequestWebSocket = ({
  onNewChatRequest,
  onChatRequestAccepted,
  onChatRequestExpired,
  onChatRequestDeclined,
  onChatRequestMessageAdded,
}: UseChatRequestWebSocketOptions = {}) => {
  // Keep callback refs updated to avoid stale closures
  const onNewChatRequestRef = useRef(onNewChatRequest);
  const onChatRequestAcceptedRef = useRef(onChatRequestAccepted);
  const onChatRequestExpiredRef = useRef(onChatRequestExpired);
  const onChatRequestDeclinedRef = useRef(onChatRequestDeclined);
  const onChatRequestMessageAddedRef = useRef(onChatRequestMessageAdded);

  useEffect(() => {
    onNewChatRequestRef.current = onNewChatRequest;
  }, [onNewChatRequest]);

  useEffect(() => {
    onChatRequestAcceptedRef.current = onChatRequestAccepted;
  }, [onChatRequestAccepted]);

  useEffect(() => {
    onChatRequestExpiredRef.current = onChatRequestExpired;
  }, [onChatRequestExpired]);

  useEffect(() => {
    onChatRequestDeclinedRef.current = onChatRequestDeclined;
  }, [onChatRequestDeclined]);

  useEffect(() => {
    onChatRequestMessageAddedRef.current = onChatRequestMessageAdded;
  }, [onChatRequestMessageAdded]);

  useEffect(() => {
    // Handler for new chat request (vendor receives)
    const handleNewChatRequest = (data: any) => {
      const request: NewChatRequestEvent = {
        type: "newChatRequest",
        request_id: data.request_id || data.id || "",
        user_id: data.user_id || "",
        keyword_id: data.keyword_id || null,
        keyword_name: data.keyword_name || "",
        keyword_image_url: data.keyword_image_url || "",
        store_category_id: data.store_category_id || null,
        initial_message_text: data.initial_message_text || data.message_text || "",
        expires_at: data.expires_at || "",
        target_store_id: data.target_store_id || "",
      };

      if (onNewChatRequestRef.current) {
        onNewChatRequestRef.current(request);
      }
    };

    // Handler for request accepted (customer receives)
    const handleChatRequestAccepted = (data: any) => {
      const acceptedData: ChatRequestAcceptedEvent = {
        type: "chatRequestAccepted",
        request_id: data.request_id || data.id || "",
        conversation_id: data.conversation_id || "",
        store_id: data.store_id || data.assigned_store_id || "",
        store_name: data.store_name || "",
        store_profile_image_url: data.store_profile_image_url || undefined,
      };

      if (onChatRequestAcceptedRef.current) {
        onChatRequestAcceptedRef.current(acceptedData);
      }
    };

    // Handler for request expired
    const handleChatRequestExpired = (data: any) => {
      const expiredData: ChatRequestExpiredEvent = {
        type: "chatRequestExpired",
        request_id: data.request_id || data.id || "",
      };

      if (onChatRequestExpiredRef.current) {
        onChatRequestExpiredRef.current(expiredData);
      }
    };

    // Handler for request declined
    const handleChatRequestDeclined = (data: any) => {
      if (onChatRequestDeclinedRef.current) {
        onChatRequestDeclinedRef.current({
          request_id: data.request_id || data.id || "",
          store_id: data.store_id || "",
        });
      }
    };

    // Handler for message added to request
    const handleChatRequestMessageAdded = (data: any) => {
      if (onChatRequestMessageAddedRef.current) {
        onChatRequestMessageAddedRef.current({
          request_id: data.request_id || data.id || "",
          message_text: data.message_text || "",
          created_at: data.created_at || new Date().toISOString(),
        });
      }
    };

    // Subscribe to all chat request events
    EventBus.on("new_chat_request", handleNewChatRequest);
    EventBus.on("chat_request_accepted", handleChatRequestAccepted);
    EventBus.on("chat_request_expired", handleChatRequestExpired);
    EventBus.on("chat_request_declined", handleChatRequestDeclined);
    EventBus.on("chat_request_message_added", handleChatRequestMessageAdded);

    // Cleanup: unsubscribe from all events
    return () => {
      EventBus.off("new_chat_request", handleNewChatRequest);
      EventBus.off("chat_request_accepted", handleChatRequestAccepted);
      EventBus.off("chat_request_expired", handleChatRequestExpired);
      EventBus.off("chat_request_declined", handleChatRequestDeclined);
      EventBus.off("chat_request_message_added", handleChatRequestMessageAdded);
    };
  }, []);

  return {};
};

export default useChatRequestWebSocket;

/**
 * Helper function to convert WebSocket event to KeywordChatRequestDto
 * Useful for adding to local state/cache
 */
export const eventToRequestDto = (event: NewChatRequestEvent): KeywordChatRequestDto => {
  return {
    id: event.request_id,
    status: "pending",
    user_id: event.user_id,
    keyword_id: event.keyword_id,
    store_category_id: event.store_category_id,
    initial_message_text: event.initial_message_text,
    expires_at: event.expires_at,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    keyword_name: event.keyword_name,
    keyword_image_url: event.keyword_image_url,
    target_store_id: event.target_store_id,
    assigned_store_id: null,
    conversation_id: null,
  };
};

/**
 * Unified product messaging utility.
 *
 * Both cart-product (customer) and shared-product (vendor) are sent as
 * `message_type: "custom"` via REST `POST /chat/messages`.
 *
 * - `custom_event_type: "cart_product"`    – customer added item to cart
 * - `custom_event_type: "shared_product"`  – vendor shared a product
 *
 * The backend persists the message and delivers `ChatMessageReceived`
 * (with `message_type: "custom"`, `custom_event_type`, `custom_payload`)
 * to the other participant via WebSocket.
 *
 * `normalizeProductMessageDto` in utils/chat.ts extracts
 * `custom_payload` → `instant_product` so ProductMessage.tsx renders
 * both variants identically.
 */
import { sendCustomChatMessage, editCustomChatMessage } from './chatApi';
import EventBus from './eventBus';
import type { MessageDto } from '../types/chats/chat.type';

// ── Shared product payload shape ────────────────────────────────────────────

export interface ProductPayload {
  product_name: string;
  price: string | number;
  product_description?: string | null;
  category_name?: string | null;
  image_url?: string | null;
  quantity?: number;
  [key: string]: unknown;
}

// ── Param types ─────────────────────────────────────────────────────────────

export interface CartProductMessageParams {
  conversationId?: string;
  recipientId?: string;
  storeId: string;
  product: {
    id: number | string;
    name: string;
    price: number;
    image_url?: string;
  };
  quantity: number;
  currency?: string;
  senderId: string;
  senderName?: string;
}

export interface SharedProductMessageParams {
  conversationId?: string;
  recipientId?: string;
  storeId?: string;
  product: ProductPayload;
  senderId: string;
  senderName?: string;
}

// ── Cart product message (customer → vendor) ────────────────────────────────

/**
 * Send a cart-product custom message via REST.
 * Returns the created MessageDto (includes real `id` for deduplication).
 */
export async function sendCartProductMessage(
  params: CartProductMessageParams
): Promise<MessageDto> {
  const {
    conversationId,
    recipientId,
    storeId,
    product,
    quantity,
    senderId,
    senderName,
  } = params;

  const payload: ProductPayload = {
    product_name: product.name,
    price: String(product.price),
    image_url: product.image_url || null,
    quantity,
  };

  const message = await sendCustomChatMessage({
    ...(conversationId && { conversation_id: conversationId }),
    ...(recipientId && { recipient_id: recipientId }),
    ...(!conversationId && !recipientId && storeId && { store_id: storeId }),
    message_type: 'custom',
    custom_event_type: 'cart_product',
    custom_payload: payload as Record<string, unknown>,
  });

  EventBus.emit('product_message_sent', {
    ...message,
    conversation_id: (message as any).conversation_id ?? conversationId ?? '',
    sender_id: (message as any).sender_id ?? senderId,
    sender_name: (message as any).sender_name ?? senderName,
    created_at: (message as any).created_at ?? new Date().toISOString(),
    message_type: 'custom',
    custom_event_type: 'cart_product',
    custom_payload: payload,
    instant_product: payload,
  });

  return message;
}

// ── Vendor shared product message (vendor → customer) ───────────────────────

/**
 * Share a product into a conversation via REST custom message.
 * Returns the created MessageDto (includes real `id` for deduplication).
 */
export async function sendSharedProductMessage(
  params: SharedProductMessageParams
): Promise<MessageDto> {
  const { conversationId, recipientId, storeId, product, senderId, senderName } = params;

  const message = await sendCustomChatMessage({
    ...(conversationId && { conversation_id: conversationId }),
    ...(recipientId && { recipient_id: recipientId }),
    ...(!conversationId && !recipientId && storeId && { store_id: storeId }),
    message_type: 'custom',
    custom_event_type: 'shared_product',
    custom_payload: product as Record<string, unknown>,
  });

  EventBus.emit('product_message_sent', {
    ...message,
    conversation_id: (message as any).conversation_id ?? conversationId ?? '',
    sender_id: (message as any).sender_id ?? senderId,
    sender_name: (message as any).sender_name ?? senderName,
    created_at: (message as any).created_at ?? new Date().toISOString(),
    message_type: 'custom',
    custom_event_type: 'shared_product',
    custom_payload: product,
    instant_product: product,
  });

  return message;
}

// ── Mark cart product as removed ────────────────────────────────────────────

/**
 * Update a cart product message to show "Removed from cart" status.
 * PATCHes the custom_payload with `status: "removed"`.
 */
export async function markCartProductRemoved(
  messageId: string
): Promise<MessageDto> {
  const message = await editCustomChatMessage(messageId, { status: 'removed' });

  EventBus.emit('message_edited', {
    ...message,
    message_id: messageId,
    custom_event_type: 'cart_product',
  });

  return message;
}

import { apiCall } from '@/helpers/utils/request';

/**
 * Fetch call by channel_id to get the DB call id (for instant_product_messages FK).
 * The backend's instant_product_messages.call_id references calls.id, which may differ from channel_id.
 */
export const getCallIdByChannel = async (channelId: string): Promise<string | null> => {
  try {
    const res = await apiCall<{ id?: string; channel_id?: string }>(`/calls/from-notification/${channelId}`, 'GET');
    const id = res?.data?.id ?? (res as any)?.id;
    return typeof id === 'string' ? id : null;
  } catch {
    return null;
  }
};

export interface SendInstantProductPayload {
  channel_id?: string;
  call_id?: string; // Same as channel_id for call context
  recipient_id: string;
  store_id?: string;
  product_name: string;
  price: number | string;
  product_description?: string | null;
  product_image_id?: string | null;
  category_name?: string | null;
  save_to_db?: boolean;
  complimentary?: Array<{
    group_name: string;
    min_selections: number;
    max_selections: number;
    items: Array<{ name: string; price: number }>;
  }> | null;
  extras?: any;
}

export interface SendExistingProductPayload {
  channel_id?: string;
  call_id?: string;
  recipient_id: string;
  store_id?: string;
  existing_product_id: number;
}

/**
 * Send instant product (created on the fly) to buyer during call
 * POST /v1/calls/messages/instant-product
 *
 * Backend expects call_id = DB calls.id (UUID). channel_id = LiveKit room ID.
 * Only send call_id when we have the actual DB call id; otherwise send channel_id
 * so backend can resolve the call.
 */
export const sendInstantProductInCall = async (
  payload: SendInstantProductPayload
) => {
  const channelId = payload.channel_id;
  const callId = payload.call_id;
  // Send channel_id for backend to resolve call (LiveKit room ID). Only add call_id when
  // we have the actual DB calls.id from getCallIdByChannel - never use channel_id as call_id.
  const body: Record<string, any> = {
    ...(channelId && { channel_id: channelId }),
    ...(callId && callId !== channelId && { call_id: callId }),
    recipient_id: payload.recipient_id,
    store_id: payload.store_id ?? undefined,
    product_name: payload.product_name,
    price: payload.price,
    product_description: payload.product_description ?? null,
    product_image_id: payload.product_image_id ?? null,
    category_name: payload.category_name ?? null,
    save_to_db: payload.save_to_db ?? false,
    complimentary: payload.complimentary ?? null,
    extras: payload.extras ?? null,
  };
  if (__DEV__) {
    console.log('[sendInstantProductInCall]', { path: '/calls/messages/instant-product', body });
  }
  try {
    return await apiCall('/calls/messages/instant-product', 'POST', body);
  } catch (err: any) {
    if (err?.response?.status === 404) {
      if (__DEV__) {
        console.log('[sendInstantProductInCall] 404, trying /call/messages/instant-product');
      }
      return apiCall('/call/messages/instant-product', 'POST', body);
    }
    throw err;
  }
};

/**
 * Send existing product from store to buyer during call
 * POST /v1/calls/messages/instant-product
 * Same call_id vs channel_id logic as sendInstantProductInCall.
 */
export const sendExistingProductInCall = async (
  payload: SendExistingProductPayload
) => {
  const channelId = payload.channel_id;
  const callId = payload.call_id;
  const body: Record<string, any> = {
    ...(channelId && { channel_id: channelId }),
    ...(callId && callId !== channelId && { call_id: callId }),
    recipient_id: payload.recipient_id,
    existing_product_id: payload.existing_product_id,
    product_name: 'Sent from store',
    price: 0,
    store_id: payload.store_id ?? null,
    product_description: null,
    category_name: null,
    save_to_db: false,
    complimentary: null,
    extras: null,
  };
  if (__DEV__) {
    console.log('[sendExistingProductInCall]', { path: '/calls/messages/instant-product', body });
  }
  try {
    return await apiCall('/calls/messages/instant-product', 'POST', body);
  } catch (err: any) {
    if (err?.response?.status === 404) {
      if (__DEV__) {
        console.log('[sendExistingProductInCall] 404 on /calls/..., trying /call/messages/instant-product');
      }
      return apiCall('/call/messages/instant-product', 'POST', body);
    }
    throw err;
  }
};

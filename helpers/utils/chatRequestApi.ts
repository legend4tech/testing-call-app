import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiCall } from "./request";
import {
  KeywordChatRequestDto,
  KeywordChatRequestMessageDto,
  AcceptChatRequestPayload,
  DeclineChatRequestPayload,
  AddMessageToRequestPayload,
  AcceptChatRequestResponse,
} from "@/helpers/types/chats/chatRequest.type";

// ============================================================================
// NON-HOOK API FUNCTIONS (core functions - used by hooks and externally)
// ============================================================================

/**
 * Payload for creating a new chat request via the unified messages endpoint
 * According to API docs, keyword chat requests go through POST /chat/messages
 * with keyword_id (and NO store_id or recipient_id)
 */
export interface CreateChatRequestPayload {
  keyword_id?: string;
  store_category_id?: number;
  message_text: string;
}

/**
 * Response from creating a keyword chat request
 */
export interface CreateChatRequestResponse {
  request_id?: string;
  message_id?: string;
  conversation_id?: string;
  status?: string;
}

/**
 * Create a new chat request for a keyword
 * Uses the unified /chat/messages endpoint with keyword_id
 * Backend routes to keyword chat request flow when keyword_id is present
 * and no store_id/recipient_id is provided
 */
export const createChatRequest = async (
  payload: CreateChatRequestPayload
): Promise<KeywordChatRequestDto> => {

  const res = await apiCall<CreateChatRequestResponse>(
    "/chat/messages",
    "POST",
    payload
  );
  
  console.log("🔑 [createChatRequest] Response:", res);
  
  if (!res?.data) {
    throw new Error("Failed to create chat request");
  }

  // The response structure from /chat/messages may differ
  // We need to fetch the actual request details or construct from response
  // For now, return a minimal DTO that can be used
  const responseData = res.data as any;
  
  return {
    id: responseData.request_id || responseData.id || "",
    status: "pending",
    user_id: "",
    keyword_id: payload.keyword_id || null,
    store_category_id: payload.store_category_id || null,
    initial_message_text: payload.message_text,
    expires_at: "",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    keyword_name: "",
    keyword_image_url: "",
    target_store_id: null,
    assigned_store_id: null,
    conversation_id: responseData.conversation_id || null,
  };
};

/**
 * Get incoming chat requests for vendor's stores
 */
export const getIncomingRequests = async (): Promise<KeywordChatRequestDto[]> => {
  const res = await apiCall<KeywordChatRequestDto[]>(
    "/chat/requests/incoming",
    "GET"
  );
  return res?.data || [];
};

/**
 * Get customer's pending requests
 */
export const getMyPendingRequests = async (): Promise<KeywordChatRequestDto[]> => {
  const res = await apiCall<KeywordChatRequestDto[]>(
    "/chat/requests/my",
    "GET"
  );
  return res?.data || [];
};

/**
 * Get incoming requests for a specific store
 */
export const getStoreRequests = async (
  storeId: string
): Promise<KeywordChatRequestDto[]> => {
  const res = await apiCall<KeywordChatRequestDto[]>(
    `/chat/requests/store/${storeId}`,
    "GET"
  );
  return res?.data || [];
};

/**
 * Get messages for a request (before acceptance)
 */
export const getRequestMessages = async (
  requestId: string
): Promise<KeywordChatRequestMessageDto[]> => {
  const res = await apiCall<KeywordChatRequestMessageDto[]>(
    `/chat/requests/${requestId}/messages`,
    "GET"
  );
  return res?.data || [];
};

/**
 * Accept a chat request
 */
export const acceptChatRequest = async (
  requestId: string,
  payload: AcceptChatRequestPayload
): Promise<AcceptChatRequestResponse | null> => {
  try {
  const res = await apiCall<AcceptChatRequestResponse>(
    `/chat/requests/${requestId}/accept`,
    "POST",
    payload
  );
  if (!res?.data) {
    throw new Error("Failed to accept chat request");
  }
  return res.data;
} catch (error) {
  console.error("Failed to accept chat request:", error);
  throw error;
}
};

/**
 * Decline a chat request
 */
export const declineChatRequest = async (
  requestId: string,
  payload: DeclineChatRequestPayload
): Promise<void> => {
  await apiCall(`/chat/requests/${requestId}/decline`, "POST", payload);
};

/**
 * Add message to a pending request
 */
export const addMessageToRequest = async (
  requestId: string,
  payload: AddMessageToRequestPayload
): Promise<KeywordChatRequestMessageDto> => {
  const res = await apiCall<KeywordChatRequestMessageDto>(
    `/chat/requests/${requestId}/messages`,
    "POST",
    payload
  );
  if (!res?.data) {
    throw new Error("Failed to add message to request");
  }
  return res.data;
};

// ============================================================================
// REACT QUERY HOOKS (use the core functions above)
// ============================================================================

/**
 * Hook: Create a new chat request for a keyword
 */
export const useCreateChatRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateChatRequestPayload) => createChatRequest(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-pending-requests"] });
    },
  });
};

/**
 * Hook: Get customer's pending keyword/category chat requests
 * @param enabled - Whether to fetch (default true). Set to false to skip fetching.
 */
export const useGetMyPendingRequests = (enabled: boolean = true) => {
  return useQuery({
    queryKey: ["my-pending-requests"],
    queryFn: getMyPendingRequests,
    staleTime: 0,
    enabled,
  });
};

/**
 * Hook: Get a specific pending request by keyword_id or store_category_id
 * Returns the pending request if found, null otherwise
 * Only fetches when at least one of keywordId or storeCategoryId is provided
 */
export const useGetMyPendingRequestFor = (
  keywordId: string | null,
  storeCategoryId: string | number | null
) => {
  // Only fetch if we're actually looking for a specific request
  const shouldFetch = !!(keywordId || storeCategoryId);
  
  const { data: allRequests, ...rest } = useGetMyPendingRequests(shouldFetch);

  // Find the matching pending request
  const pendingRequest = allRequests?.find((req) => {
    if (keywordId && req.keyword_id === keywordId) return true;
    if (storeCategoryId && String(req.store_category_id) === String(storeCategoryId)) return true;
    return false;
  }) || null;

  return {
    data: pendingRequest,
    ...rest,
  };
};

/**
 * Hook: Get messages for a specific chat request (before acceptance)
 */
export const useGetRequestMessages = (requestId: string | null) => {
  return useQuery({
    queryKey: ["request-messages", requestId],
    queryFn: () => (requestId ? getRequestMessages(requestId) : Promise.resolve([])),
    enabled: !!requestId,
    staleTime: 0,
  });
};

/**
 * Hook: Add a message to an existing pending request
 */
export const useAddMessageToRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      requestId,
      payload,
    }: {
      requestId: string;
      payload: AddMessageToRequestPayload;
    }) => addMessageToRequest(requestId, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["request-messages", variables.requestId],
      });
    },
  });
};

/**
 * Hook: Get all incoming chat requests for vendor's stores
 */
export const useGetIncomingRequests = () => {
  return useQuery({
    queryKey: ["incoming-chat-requests"],
    queryFn: getIncomingRequests,
    staleTime: 0,
  });
};

/**
 * Hook: Get incoming chat requests for a specific store
 */
export const useGetStoreRequests = (storeId: string | null) => {
  return useQuery({
    queryKey: ["store-chat-requests", storeId],
    queryFn: () => (storeId ? getStoreRequests(storeId) : Promise.resolve([])),
    enabled: !!storeId,
    staleTime: 0,
  });
};

/**
 * Hook: Accept a chat request as a specific store
 */
export const useAcceptChatRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      requestId,
      payload,
    }: {
      requestId: string;
      payload: AcceptChatRequestPayload;
    }) => acceptChatRequest(requestId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["incoming-chat-requests"] });
      queryClient.invalidateQueries({ queryKey: ["store-chat-requests"] });
      queryClient.invalidateQueries({ queryKey: ["my-pending-requests"] });
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
  });
};

/**
 * Hook: Decline a chat request for a specific store
 */
export const useDeclineChatRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      requestId,
      payload,
    }: {
      requestId: string;
      payload: DeclineChatRequestPayload;
    }) => declineChatRequest(requestId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["incoming-chat-requests"] });
      queryClient.invalidateQueries({ queryKey: ["store-chat-requests"] });
    },
  });
};

import WebSocketManager from '@/services/websocketManager';
import { useCallback, useState } from 'react';

export type CallIdType = 'store_id' | 'product_id' | 'keyword_id' | 'callee_id';
export type CallType = 'audio' | 'video';
export type CallIntent = 'browsing_inquiry' | 'enquiry' | 'ready_to_buy';
export type UrgencyLevel = 'very_urgent' | 'somewhat_urgent' | 'not_urgent';
export type LocationType = 'home' | 'office' | 'other';
export type FrequencyType = 'once' | 'occasionally' | 'very_often';

export interface CallQuestionnaire {
  intent_type: CallIntent;
  request_description: string; // Minimum 100 characters (backend requirement)
  urgency_level: UrgencyLevel;
  is_one_time: boolean;
  location_type: LocationType;
  frequency_type: FrequencyType;
  questionnaire_confirmed: boolean; // Must be true
}

interface UseSendCallRequestParams {
  userInfo: {
    id: string;
  } | null;
  calleeId: string | null | undefined;
  callType: CallType | null | undefined;
  idType?: CallIdType; // 'store_id', 'product_id', 'keyword_id', or 'callee_id' (defaults to 'store_id')
  callRequest?: string; // Optional message/request for the call (deprecated, use questionnaire.request_description)
  intent?: CallIntent; // Optional intent (deprecated, use questionnaire.intent_type)
  questionnaire?: CallQuestionnaire; // Questionnaire data (required for store/product/keyword calls)
}

interface UseSendCallRequestReturn {
  sendCallRequest: (callRequest?: string, questionnaire?: CallQuestionnaire) => Promise<{ success: boolean; error?: string }>;
  isSending: boolean;
  error: string | null;
}

/**
 * Custom hook for sending/initiating a call request via WebSocket
 * 
 * @param userInfo - User information containing the caller's ID
 * @param calleeId - The ID of the person/store/product/keyword being called
 * @param callType - Type of call: 'audio' or 'video'
 * @param idType - Type of ID being used: 'store_id', 'product_id', or 'keyword_id' (defaults to 'store_id')
 * @param callRequest - Optional message/request that will be shown to the callee
 * 
 * @returns Object containing:
 *   - sendCallRequest: Function to initiate the call
 *   - isSending: Loading state indicating if call is being sent
 *   - error: Error message if call failed to send
 * 
 * @example
 * ```tsx
 * const { sendCallRequest, isSending, error } = useSendCallRequest({
 *   userInfo,
 *   calleeId: storeId,
 *   callType: 'audio',
 *   idType: 'store_id',
 *   callRequest: 'I need help with my order'
 * });
 * 
 * const handleCall = async () => {
 *   const success = await sendCallRequest();
 *   if (success) {
 *     // Call initiated successfully
 *   }
 * };
 * ```
 */
const useSendCallRequest = ({
  userInfo,
  calleeId,
  callType,
  idType = 'store_id',
  callRequest,
  intent,
  questionnaire,
}: UseSendCallRequestParams): UseSendCallRequestReturn => {
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ws = WebSocketManager;

  const sendCallRequest = useCallback(async (overrideCallRequest?: string, overrideQuestionnaire?: CallQuestionnaire): Promise<{ success: boolean; error?: string }> => {
    // Reset error state
    setError(null);
    setIsSending(true);

    try {
      // Validate required data
      if (!calleeId || !callType || !userInfo?.id) {
        const missingFields = [];
        if (!calleeId) missingFields.push('calleeId');
        if (!callType) missingFields.push('callType');
        if (!userInfo?.id) missingFields.push('userInfo.id');

        const errorMsg = `Missing required call details: ${missingFields.join(', ')}`;
        console.error('❌', errorMsg);
        setError(errorMsg);
        setIsSending(false);
        return { success: false, error: errorMsg };
      }

      // Use override callRequest if provided, otherwise use the one from hook params
      const finalCallRequest = overrideCallRequest?.trim() || callRequest?.trim();

      // Use override questionnaire if provided, otherwise use the one from hook params
      const finalQuestionnaire = overrideQuestionnaire || questionnaire;

      // Determine if questionnaire is required (store/product/keyword calls require it)
      const requiresQuestionnaire = idType === 'store_id' || idType === 'product_id' || idType === 'keyword_id';

      // Validate questionnaire for store/product/keyword calls
      if (requiresQuestionnaire && !finalQuestionnaire) {
        const errorMsg = 'Questionnaire is required for store/product/keyword calls. All fields must be completed.';
        console.error('❌', errorMsg);
        setError(errorMsg);
        setIsSending(false);
        return { success: false, error: errorMsg };
      }

      if (requiresQuestionnaire && finalQuestionnaire) {
        // Validate questionnaire fields
        if (!finalQuestionnaire.intent_type) {
          const errorMsg = 'Intent type is required';
          setError(errorMsg);
          setIsSending(false);
          return { success: false, error: errorMsg };
        }
        if (!finalQuestionnaire.request_description || finalQuestionnaire.request_description.trim().length < 100) {
          const errorMsg = 'Request description must be at least 100 characters';
          setError(errorMsg);
          setIsSending(false);
          return { success: false, error: errorMsg };
        }
        if (!finalQuestionnaire.urgency_level) {
          const errorMsg = 'Urgency level is required';
          setError(errorMsg);
          setIsSending(false);
          return { success: false, error: errorMsg };
        }
        if (finalQuestionnaire.is_one_time === undefined || finalQuestionnaire.is_one_time === null) {
          const errorMsg = 'Please specify if this is a one-time or recurring request';
          setError(errorMsg);
          setIsSending(false);
          return { success: false, error: errorMsg };
        }
        if (!finalQuestionnaire.location_type) {
          const errorMsg = 'Location type is required';
          setError(errorMsg);
          setIsSending(false);
          return { success: false, error: errorMsg };
        }
        if (!finalQuestionnaire.frequency_type) {
          const errorMsg = 'Frequency type is required';
          setError(errorMsg);
          setIsSending(false);
          return { success: false, error: errorMsg };
        }
        if (!finalQuestionnaire.questionnaire_confirmed) {
          const errorMsg = 'Please confirm that all information is correct';
          setError(errorMsg);
          setIsSending(false);
          return { success: false, error: errorMsg };
        }
      }

      // Prepare the call message
      const callMessage: {
        type: 'start_call';
        caller_id: string;
        call_type: CallType;
        callee_id?: string; // For direct user calls (UUID string)
        store_id?: string; // For store calls (UUID string)
        product_id?: number; // For product calls (integer)
        keyword_id?: number; // For keyword calls (integer)
        call_request?: string; // Optional message (deprecated, use questionnaire.request_description)
        intent_type?: CallIntent; // From questionnaire
        request_description?: string; // From questionnaire
        urgency_level?: UrgencyLevel; // From questionnaire
        is_one_time?: boolean; // From questionnaire
        location_type?: LocationType; // From questionnaire
        frequency_type?: FrequencyType; // From questionnaire
        questionnaire_confirmed?: boolean; // From questionnaire
        [key: string]: string | number | boolean | CallType | CallIntent | UrgencyLevel | LocationType | FrequencyType | undefined; // Allow dynamic fields
      } = {
        type: 'start_call',
        caller_id: userInfo?.id,
        call_type: callType,
      };

      // Handle different ID types based on WebSocket API requirements
      if (idType === 'callee_id') {
        // Direct user call - callee_id is a UUID string
        callMessage.callee_id = calleeId;
      } else if (idType === 'product_id' || idType === 'keyword_id') {
        // Product or keyword calls - must be integers
        const numId = typeof calleeId === 'string' ? parseInt(calleeId, 10) : (calleeId as any);
        if (!isNaN(numId) && numId > 0) {
          callMessage[idType] = numId;
        } else {
          const errorMsg = `Invalid ${idType}: must be a positive integer`;
          console.error('❌', errorMsg);
          setError(errorMsg);
          setIsSending(false);
          return { success: false, error: errorMsg };
        }
      } else {
        // Store call (default) - store_id is a UUID string
        callMessage.store_id = calleeId;
      }

      // Include questionnaire fields ONLY for store/product/keyword calls (NOT for user-to-user calls)
      // User-to-user calls (callee_id) should NOT include questionnaire data
      if (finalQuestionnaire && idType !== 'callee_id') {
        callMessage.intent_type = finalQuestionnaire.intent_type;
        callMessage.request_description = finalQuestionnaire.request_description.trim();
        callMessage.urgency_level = finalQuestionnaire.urgency_level;
        callMessage.is_one_time = finalQuestionnaire.is_one_time;
        callMessage.location_type = finalQuestionnaire.location_type;
        callMessage.frequency_type = finalQuestionnaire.frequency_type;
        callMessage.questionnaire_confirmed = finalQuestionnaire.questionnaire_confirmed;
      }
      
      // For user-to-user calls, if questionnaire was provided, log a warning but don't include it
      if (finalQuestionnaire && idType === 'callee_id') {
        console.warn('⚠️ Questionnaire provided for user-to-user call (callee_id). Ignoring questionnaire data.');
      }

      // Include legacy call_request and intent for backward compatibility (if questionnaire not provided)
      if (!questionnaire) {
        if (finalCallRequest) {
          callMessage.call_request = finalCallRequest;
        }
        // Note: intent field is deprecated, but keeping for backward compatibility
        // The backend expects intent_type from questionnaire
      }

      console.log('📤 Sending call request:', JSON.stringify(callMessage, null, 2));
      console.log('📋 Questionnaire included:', !!finalQuestionnaire);
      console.log('🏪 Call type:', idType);
      if (idType === 'store_id') {
        console.log('🏪 Store call - questionnaire required:', {
          hasQuestionnaire: !!finalQuestionnaire,
          intentType: finalQuestionnaire?.intent_type,
          requestDescriptionLength: finalQuestionnaire?.request_description?.length,
        });
      }

      // Check WebSocket connection
      if (!ws.isConnected()) {
        console.log('⚠️ WebSocket not connected. Reconnecting...');

        // Reconnect using user ID
        if (userInfo.id) {
          ws.reconnect(userInfo.id);

          // Wait for connection, then send (with retries)
          return new Promise((resolve) => {
            let attempts = 0;
            const maxAttempts = 5;
            
            const trySend = () => {
              attempts++;
              if (ws.isConnected()) {
                const sent = ws.send(callMessage);
                if (sent) {
                  console.log('✅ Call request sent after reconnection');
                  setIsSending(false);
                  resolve({ success: true });
                } else {
                  const errorMsg = 'Failed to send call request. Please try again.';
                  console.error('❌ Failed to send call message');
                  setError(errorMsg);
                  setIsSending(false);
                  resolve({ success: false, error: errorMsg });
                }
              } else if (attempts < maxAttempts) {
                setTimeout(trySend, 500);
              } else {
                const errorMsg = 'Failed to connect WebSocket after multiple attempts. Please check your connection.';
                console.error('❌', errorMsg);
                setError(errorMsg);
                setIsSending(false);
                resolve({ success: false, error: errorMsg });
              }
            };
            
            setTimeout(trySend, 1000);
          });
        } else {
          const errorMsg = 'User ID is required to connect WebSocket.';
          console.error('❌', errorMsg);
          setError(errorMsg);
          setIsSending(false);
          return { success: false, error: errorMsg };
        }
      } else {
        // WebSocket is connected, send immediately
        const sent = ws.send(callMessage);
        if (sent) {
          console.log('✅ Call request sent successfully');
          setIsSending(false);
          return { success: true };
        } else {
          const errorMsg = 'Failed to send call request. Please try again.';
          console.error('❌ Failed to send call message');
          setError(errorMsg);
          setIsSending(false);
          return { success: false, error: errorMsg };
        }
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to send call request';
      console.error('❌ Error sending call request:', err);
      setError(errorMsg);
      setIsSending(false);
      return { success: false, error: errorMsg };
    }
  }, [userInfo, calleeId, callType, idType, callRequest, intent, questionnaire, ws]);

  return {
    sendCallRequest,
    isSending,
    error,
  };
};

export default useSendCallRequest;

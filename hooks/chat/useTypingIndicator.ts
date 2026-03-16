import { useEffect, useRef, useState, useCallback } from 'react';
import EventBus from '@/helpers/utils/eventBus';
import { sendTypingIndicator } from '@/helpers/utils/chatApi';

export interface TypingIndicatorData {
  conversation_id: string;
  user_id: string;
  user_name: string;
  is_typing: boolean;
}

interface UseTypingIndicatorOptions {
  conversationId: string | null;
  currentUserId: string | null;
  onTypingReceived?: (data: TypingIndicatorData) => void;
  enabled?: boolean;
}

/**
 * Hook for managing typing indicators in chat
 * Listens for typing indicators from WebSocket and provides function to send them
 */
const useTypingIndicator = ({
  conversationId,
  currentUserId,
  onTypingReceived,
  enabled = true,
}: UseTypingIndicatorOptions) => {
  const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set());
  const callbackRef = useRef(onTypingReceived);
  const typingTimeoutRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const lastSentTypingRef = useRef<boolean | null>(null);

  // Keep callback updated
  useEffect(() => {
    callbackRef.current = onTypingReceived;
  }, [onTypingReceived]);

  // Listen for typing indicators
  useEffect(() => {
    if (!enabled || !conversationId) return;

    const handleTypingIndicator = (data: TypingIndicatorData) => {
      // Ignore our own typing indicators
      if (data.user_id === currentUserId) return;

      // Only handle typing for current conversation
      if (data.conversation_id !== conversationId) return;

      if (data.is_typing) {
        setTypingUsers((prev) => {
          const updated = new Set(prev);
          updated.add(data.user_id);
          return updated;
        });
        
        // Clear existing timeout for this user
        const existingTimeout = typingTimeoutRef.current.get(data.user_id);
        if (existingTimeout) {
          clearTimeout(existingTimeout);
        }

        // Auto-clear after 3 seconds
        const timeout = setTimeout(() => {
          setTypingUsers((prev) => {
            const updated = new Set(prev);
            updated.delete(data.user_id);
            return updated;
          });
          typingTimeoutRef.current.delete(data.user_id);
        }, 3000);

        typingTimeoutRef.current.set(data.user_id, timeout);
      } else {
        setTypingUsers((prev) => {
          const updated = new Set(prev);
          updated.delete(data.user_id);
          return updated;
        });
        
        // Clear timeout if exists
        const existingTimeout = typingTimeoutRef.current.get(data.user_id);
        if (existingTimeout) {
          clearTimeout(existingTimeout);
          typingTimeoutRef.current.delete(data.user_id);
        }
      }

      if (callbackRef.current) {
        callbackRef.current(data);
      }
    };

    EventBus.on('typing_indicator', handleTypingIndicator);

    return () => {
      EventBus.off('typing_indicator', handleTypingIndicator);
      // Clear all timeouts
      typingTimeoutRef.current.forEach((timeout) => {
        clearTimeout(timeout);
      });
      typingTimeoutRef.current.clear();
    };
  }, [enabled, conversationId, currentUserId]);

  // Send typing indicator
  const sendTyping = useCallback(async (isTyping: boolean) => {
    if (!conversationId || !enabled) return;

    // For typing: false, always allow (for cleanup)
    if (!isTyping) {
      lastSentTypingRef.current = isTyping;
      sendTypingIndicator(conversationId, isTyping).catch(err => {
        console.error('Failed to send typing indicator:', err);
        lastSentTypingRef.current = null;
      });
      return;
    }

    // For typing: true, allow periodic sends (heartbeat mechanism)
    // We need to send it periodically (every 2.5s) to keep indicator alive
    // on recipient's side (they auto-clear after 3 seconds)
    // Don't block periodic sends - they're intentional heartbeats
    lastSentTypingRef.current = isTyping;
    
    // Send immediately without blocking the UI
    sendTypingIndicator(conversationId, isTyping).catch(err => {
      console.error('Failed to send typing indicator:', err);
      // Reset on error so we can retry next time
      lastSentTypingRef.current = null;
    });
  }, [conversationId, enabled]);

  // Reset last sent typing when conversation changes
  useEffect(() => {
    lastSentTypingRef.current = null;
  }, [conversationId]);

  return {
    typingUsers,
    sendTyping,
    isTyping: typingUsers.size > 0,
  };
};

export default useTypingIndicator;


import { useCallback, useMemo } from "react";
import { Alert } from "react-native";
import { router } from "expo-router";

import useSendCallRequest from "@/hooks/useSendCallRequest";

interface UserInfo {
  id?: string;
  store_id?: string;
  first_name?: string | null;
  last_name?: string | null;
  profile_image_url?: string | null;
}

interface StoreInfo {
  id?: string;
}

interface UserData {
  id?: string;
}

interface UseCallHandlingProps {
  chatType: string | string[] | undefined;
  storeId: string | string[] | undefined;
  recipientId: string | string[] | undefined;
  chatId: string | string[] | undefined;
  userInfo: UserInfo | null;
  storeInfo: StoreInfo | null;
  userData: UserData | null;
}

interface UseCallHandlingReturn {
  callId: string | null;
  idType: "store_id" | "callee_id";
  handleCallPress: () => void;
  isCallSending: boolean;
}

export default function useCallHandling({
  chatType,
  storeId,
  recipientId,
  chatId,
  userInfo,
  storeInfo,
  userData,
}: UseCallHandlingProps): UseCallHandlingReturn {
  // Determine if it's a store or user for call initiation
  const determineCallIdType = useCallback((): "store_id" | "callee_id" => {
    // For user_to_vendor chats, check if current user is the vendor (store owner)
    if (chatType === "user_to_vendor" || chatType === "user-to-store") {
      const currentUserStoreId = storeInfo?.id || userInfo?.store_id;
      const isCurrentUserVendor =
        storeId && currentUserStoreId && storeId === currentUserStoreId;

      if (isCurrentUserVendor) {
        // Current user IS the vendor - they're calling another user/vendor
        return "callee_id"; // Use user_id
      } else {
        // Current user is a customer - calling the store
        // BUT check if storeId is not the current user's store
        if (storeId && storeId === currentUserStoreId) {
          return "callee_id";
        }
        return "store_id"; // Use store_id
      }
    }

    // For user_to_user chats, always use callee_id
    // Also check for 'user' chatType as it's used for user-to-user chats
    if (chatType === "user_to_user" || chatType === "user") {
      return "callee_id";
    }

    // Priority 1: Check if storeId param exists (and user is not the owner)
    if (storeId) {
      const currentUserStoreId = storeInfo?.id || userInfo?.store_id;
      if (storeId !== currentUserStoreId) {
        return "store_id";
      }
    }

    // Priority 2: If recipientId exists and no storeId (or storeId is user's own), it's a user
    if (
      recipientId &&
      (!storeId || storeId === (storeInfo?.id || userInfo?.store_id))
    ) {
      return "callee_id";
    }

    // Default to callee_id for safety (better than calling yourself)
    return "callee_id";
  }, [storeId, chatType, recipientId, storeInfo?.id, userInfo?.store_id]);

  // Get the ID to use for the call
  const getCallId = useCallback((): string | null => {
    // For user_to_vendor chats, check if current user is the vendor (store owner)
    if (chatType === "user_to_vendor" || chatType === "user-to-store") {
      // Use storeInfo?.id first (more reliable), then fallback to userInfo?.store_id
      const currentUserStoreId = storeInfo?.id || userInfo?.store_id;
      const isCurrentUserVendor =
        storeId && currentUserStoreId && storeId === currentUserStoreId;

      if (isCurrentUserVendor) {
        // Current user IS the vendor - they're calling the customer
        // userData.id is the correct customer's user_id (from otherParticipantId when vendor views)
        const customerId = userData?.id;

        // Safety check: make sure we're not using the vendor's own ID
        if (customerId && customerId !== userInfo?.id) {
          return customerId as string;
        } else {
          // Fallback to recipientId if userData.id is not available or is the vendor's own ID
          if (recipientId && recipientId !== userInfo?.id) {
            return recipientId as string;
          }
          return null;
        }
      } else {
        // Current user is a customer - call the store using storeId
        // BUT check if storeId is not the current user's store
        if (storeId && storeId === currentUserStoreId) {
          // For store chats, if storeId matches current user's store, use userData.id (the vendor's personal ID)
          if (userData?.id && userData.id !== userInfo?.id) {
            return userData.id as string;
          }
          if (recipientId && recipientId !== userInfo?.id) {
            return recipientId as string;
          }
          return null;
        }
        // Ensure storeId is a string and not an array
        const finalStoreId = Array.isArray(storeId) ? storeId[0] : storeId;
        if (finalStoreId) {
          return finalStoreId as string;
        }
        return null;
      }
    }

    // For user_to_user chats, use recipientId
    // Also check for 'user' chatType as it's used for user-to-user chats
    if (chatType === "user_to_user" || chatType === "user") {
      // Priority 1: Use recipientId if available
      if (recipientId && recipientId !== userInfo?.id) {
        return recipientId as string;
      }

      // Priority 2: Use userData.id if recipientId is not available (userData.id is always the other user's personal ID)
      if (userData?.id && userData.id !== userInfo?.id) {
        return userData.id as string;
      }

      // Priority 3: Fallback to chatId
      if (chatId && chatId !== userInfo?.id) {
        return chatId as string;
      }

      return null;
    }

    // Fallback priority: Check storeId first, but only if it's not the current user's store
    const currentUserStoreId = storeInfo?.id || userInfo?.store_id;

    if (storeId && storeId !== currentUserStoreId) {
      // Store ID exists and is not the current user's store - use it
      return storeId as string;
    }

    // If storeId is the current user's store or doesn't exist, use recipientId
    if (recipientId && recipientId !== userInfo?.id) {
      return recipientId as string;
    }

    // Last resort: use chatId if available
    if (chatId) {
      return chatId as string;
    }

    return null;
  }, [
    storeId,
    recipientId,
    chatId,
    chatType,
    userInfo?.store_id,
    userInfo?.id,
    storeInfo?.id,
    userData?.id,
  ]);

  // Memoize callId and idType to prevent recalculation on every render (fixes lag during recording)
  const callId = useMemo(() => getCallId(), [getCallId]);
  const idType = useMemo(() => determineCallIdType(), [determineCallIdType]);

  // Note: We no longer need useSendCallRequest here since we navigate to BeforeYouCall
  // Keeping isCallSending as false for backward compatibility
  const isCallSending = false;

  // Handle call button press - navigate to BeforeYouCall screen
  // This ensures the questionnaire is shown for store/product/keyword calls
  const handleCallPress = useCallback(() => {
    if (!callId || !userInfo?.id) {
      console.warn(
        "⚠️ [handleCallPress] Cannot initiate call: missing callId or userInfo",
        {
          callId,
          userId: userInfo?.id,
        },
      );
      Alert.alert("Error", "Unable to initiate call. Please try again.");
      return;
    }

    const currentUserStoreId = storeInfo?.id || userInfo?.store_id;

    // ✅ Prevent calling yourself - check if callId matches current user's ID
    if (idType === "callee_id" && callId === userInfo.id) {
      Alert.alert("Error", "Cannot call yourself");
      console.error(
        "❌ [handleCallPress] Prevented self-call (callee_id matches user ID):",
        {
          callId,
          userId: userInfo.id,
          idType,
        },
      );
      return;
    }

    // ✅ For store calls, verify storeId is not the current user's store
    if (idType === "store_id" && callId === currentUserStoreId) {
      Alert.alert("Error", "Cannot call your own store");
      console.error("❌ [handleCallPress] Prevented calling own store:", {
        callId,
        userStoreId: userInfo.store_id,
        storeInfoId: storeInfo?.id,
        computedStoreId: currentUserStoreId,
        idType,
      });
      return;
    }

    // Determine source based on ID type
    let source: "store" | "product" | "keyword" | "user" = "user";
    if (idType === "store_id") {
      source = "store";
    } else {
      source = "user";
    }

    // Navigate to BeforeYouCall screen first
    // This will show the questionnaire for store/product/keyword calls
    router.push({
      pathname: "/(buy)/BeforeYouCall",
      params: {
        callee_id: callId,
        call_type: "audio",
        id_type: idType,
        source: source,
      },
    });
  }, [
    callId,
    userInfo?.id,
    userInfo?.store_id,
    idType,
    storeInfo,
  ]);

  return {
    callId,
    idType,
    handleCallPress,
    isCallSending,
  };
}

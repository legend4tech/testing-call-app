import { useCallback } from "react";
import { router } from "expo-router";
import useGetConversations from "./useGetConversations";

interface ContactInfo {
  user_id: string;
  name?: string;
  first_name?: string;
  last_name?: string;
  profile_image_url?: string;
  image_url?: string;
}

/**
 * Hook to navigate to ChatBoard with proper conversation handling
 * Automatically checks for existing conversations and passes correct params
 */
const useNavigateToChat = () => {
  const { conversations } = useGetConversations();

  const navigateToChat = useCallback(
    (contact: ContactInfo, options?: { replace?: boolean }) => {
      if (!contact?.user_id) {
        console.error("Cannot navigate to chat: contact has no user_id");
        return;
      }

      const { replace = false } = options || {};

      // Check if existing conversation exists with this contact
      const existingChat = conversations?.find(
        (conv: any) => conv.other_participant_id === contact.user_id
      );

      console.log("🔍 Checking for existing chat:", {
        contactId: contact.user_id,
        found: !!existingChat,
        conversationId: existingChat?.id,
      });

      const contactName =
        contact.name ||
        `${contact.first_name || ""} ${contact.last_name || ""}`.trim() ||
        "User";

      const profileImage =
        contact.profile_image_url || contact.image_url || undefined;

      if (existingChat) {
        // Existing conversation found - navigate with conversationId
        const params = {
          chatId: existingChat.other_participant_id || contact.user_id,
          chatType: existingChat.conversation_type || "user",
          conversationId: existingChat.id,
          recipientId: existingChat.other_participant_id,
          recipientName: existingChat.other_participant_name || contactName,
          data: JSON.stringify({
            id: existingChat.other_participant_id,
            name: existingChat.other_participant_name || contactName,
            profile_image_url:
              existingChat.other_participant_profile_image_url || profileImage,
          }),
        };

        if (replace) {
          router.replace({
            pathname: "/(chats)/ChatBoard",
            params,
          });
        } else {
          router.push({
            pathname: "/(chats)/ChatBoard",
            params,
          });
        }
      } else {
        // No existing conversation - ChatBoard will create one on first message
        const params = {
          chatId: contact.user_id,
          chatType: "user",
          recipientId: contact.user_id,
          recipientName: contactName,
          data: JSON.stringify({
            id: contact.user_id,
            name: contactName,
            profile_image_url: profileImage,
          }),
        };

        if (replace) {
          router.replace({
            pathname: "/(chats)/ChatBoard",
            params,
          });
        } else {
          router.push({
            pathname: "/(chats)/ChatBoard",
            params,
          });
        }
      }
    },
    [conversations]
  );

  return {
    navigateToChat,
    conversations,
  };
};

export default useNavigateToChat;

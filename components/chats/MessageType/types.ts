import { IMessage } from "react-native-gifted-chat";
import { MessageStatus } from "@/components/chats/MessageStatusIndicator";

/**
 * Layout dimensions for message positioning
 */
export interface MessageLayout {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Base props shared across all message type components
 */
export interface BaseMessageProps {
  currentMessage: IMessage;
  isCurrentUser: boolean;
  messageId: string;
  messageStatus: MessageStatus | null;
  enteringAnimation: any;
  onSwipeReply: (message: IMessage) => void;
  onSwipeableClose: (messageId: string) => void;
  updateRowRef: (ref: any, messageId: string) => void;
  swipeableRowRef: React.MutableRefObject<Map<string, any>>;
}

/**
 * Props for messages with dropdown menu support
 */
export interface DropdownMessageProps extends BaseMessageProps {
  menuItems: any[];
  isDropdownOpen: boolean;
  onLongPress: (messageId: string) => void;
  onLayout: (messageId: string, event: any) => void;
  onDropdownClose: () => void;
  messageLayout: MessageLayout | undefined;
}

/**
 * Props for handleSwipeOpen utility function
 */
export interface HandleSwipeOpenParams {
  swipeableRowRef: React.MutableRefObject<Map<string, any>>;
  messageId: string;
  onSwipeReply: (message: IMessage) => void;
  currentMessage: IMessage;
}

/**
 * Location data for live location messages
 */
export interface LiveLocationData {
  latitude: number | null;
  longitude: number | null;
  session_id?: string;
  status?: string;
  is_active?: boolean;
  expires_at?: string;
  ended_at?: string;
  comment?: string;
}

/**
 * Location data for static location messages
 */
export interface StaticLocationData {
  latitude: number;
  longitude: number;
  type: string;
}

/**
 * Contact data for contact messages
 */
export interface ContactData {
  user_id?: string;
  name?: string;
  phone?: string;
  profile_image_url?: string;
}

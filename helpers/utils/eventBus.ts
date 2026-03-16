import mitt from 'mitt';
import { CallStatus } from '../types/call.types';
import {
  NewChatRequestEvent,
  ChatRequestAcceptedEvent,
  ChatRequestExpiredEvent,
} from '../types/chats/chatRequest.type';

type AppEvents = {
  incoming_call: {
    caller_id: string;
    call_type: 'video' | 'audio';
    channel_id: string;
    token: string;
  };
  call_started: {
    channel_id: string;
    token: string;
  };
  call_ended: null;
  [key: string]: any;
  call_status_updated: {
    channel_id: string;
    status: CallStatus;
  };
  wallet_status_updated: any;
  conversation_opened: {
    conversation_id: string;
  };
  conversation_closed: {
    conversation_id: string;
  };
  // Chat Request Events (Keyword/Category Chat)
  new_chat_request: NewChatRequestEvent;
  chat_request_accepted: ChatRequestAcceptedEvent;
  chat_request_expired: ChatRequestExpiredEvent;
  chat_request_declined: {
    request_id: string;
    store_id: string;
  };
  chat_request_message_added: {
    request_id: string;
    message_text: string;
    created_at: string;
  };
};

class EventBus {
  private static instance: EventBus;
  private emitter = mitt<AppEvents>();

  private constructor() {
    this.emitter = mitt<AppEvents>();
  }

  public static getInstance(): EventBus {
    if (!EventBus.instance) {
      EventBus.instance = new EventBus();
    }
    return EventBus.instance;
  }

  public emit<K extends keyof AppEvents>(event: K, payload: AppEvents[K]): void {
    this.emitter.emit(event, payload);
  }

  public on<K extends keyof AppEvents>(event: K, callback: (payload: AppEvents[K]) => void): void {
    this.emitter.on(event, callback);
  }

  public off<K extends keyof AppEvents>(event: K, callback: (payload: AppEvents[K]) => void): void {
    this.emitter.off(event, callback);
  }
}

export default EventBus.getInstance();

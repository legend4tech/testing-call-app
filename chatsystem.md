# Chat System - React Native Integration Guide

This document explains how the KudiCall chat system works, focusing on message sending, read receipts, and WebSocket events.

---

## Table of Contents

1. [System Overview](#system-overview)
2. [WebSocket Events](#websocket-events)
3. [Message Flow](#message-flow)
4. [Read Receipt Flow](#read-receipt-flow)
5. [API Endpoints](#api-endpoints)
6. [Implementation Guide](#implementation-guide)

---

## System Overview

### Architecture

```
┌─────────────────┐        ┌─────────────────┐        ┌─────────────────┐
│   User A (RN)   │◄──────►│     Backend     │◄──────►│   User B (RN)   │
│   React Native  │  HTTP  │   Rust Server   │  HTTP  │   React Native  │
│                 │◄──────►│   + WebSocket   │◄──────►│                 │
└─────────────────┘   WS   └─────────────────┘   WS   └─────────────────┘
```

### Key Components

1. **HTTP API**: For sending messages and marking as read
2. **WebSocket**: For real-time notifications
3. **Database**: Stores messages with `read_at` timestamps

---

## WebSocket Events

The backend sends these events to connected clients:

### 1. `chat_message_received`
**When**: Someone sends you a message  
**Sent to**: The recipient

```json
{
  "message_id": "uuid-123",
  "conversation_id": "conv-uuid-456",
  "sender_id": "user-uuid-789",
  "sender_name": "John",
  "sender_full_name": "John Doe",
  "sender_profile_image_url": "https://...",
  "message_text": "Hello!",
  "message_type": "text",
  "file_name": null,
  "file_url": null,
  "thumbnail_url": null,
  "mime_type": null,
  "file_size": null,
  "file_duration": null,
  "created_at": "2025-12-07T22:00:00Z"
}
```

### 2. `messages_read`
**When**: Someone reads your messages  
**Sent to**: The message sender(s)

```json
{
  "conversation_id": "conv-uuid-456",
  "message_ids": ["msg-uuid-1", "msg-uuid-2"],
  "read_by": "user-uuid-789",
  "timestamp": "2025-12-07T22:05:30Z"
}
```

---

## Message Flow

### Scenario: User A sends a message to User B

```
┌─────────┐                      ┌─────────┐                      ┌─────────┐
│ User A  │                      │ Backend │                      │ User B  │
└────┬────┘                      └────┬────┘                      └────┬────┘
     │                                │                                │
     │ 1. POST /chat/messages         │                                │
     ├───────────────────────────────►│                                │
     │   { recipient_id, text }       │                                │
     │                                │                                │
     │                                │ 2. Save to database            │
     │                                │    read_at = NULL              │
     │                                │                                │
     │ 3. 200 OK + message data       │                                │
     │◄───────────────────────────────┤                                │
     │                                │                                │
     │                                │ 4. WebSocket: chat_message_received
     │                                ├───────────────────────────────►│
     │                                │                                │
     │                                │                          5. Show message
     │                                │                             (unread)
     │                                │                                │
```

### Backend Processing (Step 2)

1. Creates conversation if it doesn't exist
2. Encrypts text message (audio/images stored as URLs)
3. Saves to `messages` table with `read_at = NULL`
4. Updates conversation's `last_message_at`
5. Sends WebSocket event to recipient

---

## Read Receipt Flow

### Scenario: User B opens conversation and reads messages

```
┌─────────┐                      ┌─────────┐                      ┌─────────┐
│ User A  │                      │ Backend │                      │ User B  │
└────┬────┘                      └────┬────┘                      └────┬────┘
     │                                │                                │
     │                                │   1. Opens chat screen         │
     │                                │◄───────────────────────────────┤
     │                                │                                │
     │                                │   2. POST /conversations/{id}/read
     │                                │◄───────────────────────────────┤
     │                                │   { message_ids: [...] }       │
     │                                │                                │
     │                                │ 3. UPDATE messages             │
     │                                │    SET read_at = NOW()         │
     │                                │    WHERE id IN (...)           │
     │                                │                                │
     │                                │   4. 200 OK                    │
     │                                ├───────────────────────────────►│
     │                                │                                │
     │ 5. WebSocket: messages_read    │                                │
     │◄───────────────────────────────┤                                │
     │                                │                                │
     │ 6. Update UI                   │                                │
     │    (show double checkmark ✓✓)  │                                │
     │                                │                                │
```

### Backend Processing (Step 3)

```sql
-- 1. Find messages to mark as read
SELECT id, sender_id 
FROM messages
WHERE conversation_id = $1
  AND id = ANY($2)
  AND read_at IS NULL  -- Only unread
  AND sender_id != $3  -- Not sent by current user
```

```sql
-- 2. Mark them as read
UPDATE messages
SET read_at = NOW()
WHERE conversation_id = $1
  AND id = ANY($2)
  AND read_at IS NULL
```

```rust
// 3. Send WebSocket to each sender
for (sender_id, message_ids) in messages_by_sender {
    send_websocket_event(sender_id, MessagesRead {
        conversation_id,
        message_ids,
        read_by: current_user_id,
        timestamp: now()
    })
}
```

---

## API Endpoints

### Send Text Message

```http
POST /v1/chat/messages
Authorization: Bearer <token>
Content-Type: application/json

{
  "recipient_id": "uuid-or-null",
  "store_id": "uuid-or-null",  // Auto-resolves to owner_id
  "conversation_id": "uuid-optional",
  "message_text": "Hello!"
}
```

**Response:**
```json
{
  "status": "success",
  "message": "Message sent successfully",
  "data": {
    "id": "msg-uuid",
    "conversation_id": "conv-uuid",
    "sender_id": "your-uuid",
    "message_text": "Hello!",
    "message_type": "text",
    "created_at": "2025-12-07T22:00:00Z",
    // ... sender profile info
  }
}
```

### Mark Messages as Read

```http
POST /v1/chat/conversations/{conversation_id}/read
Authorization: Bearer <token>
Content-Type: application/json

{
  "message_ids": ["msg-uuid-1", "msg-uuid-2"]
}
```

**Response:**
```json
{
  "status": "success",
  "message": "Messages marked as read"
}
```

### Get Messages

```http
GET /v1/chat/conversations/{conversation_id}/messages?limit=50&offset=0
Authorization: Bearer <token>
```

**Response:**
```json
{
  "status": "success",
  "data": [
    {
      "id": "msg-uuid",
      "conversation_id": "conv-uuid",
      "sender_id": "user-uuid",
      "message_text": "Hello!",
      "message_type": "text",
      "read_at": "2025-12-07T22:05:30Z",  // null if unread
      "created_at": "2025-12-07T22:00:00Z",
      // ... sender profile info
    }
  ]
}
```

### Get Conversations List

```http
GET /v1/chat/conversations
Authorization: Bearer <token>
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "conversations": [
      {
        "id": "conv-uuid",
        "other_participant_id": "user-uuid",
        "other_participant_name": "John",
        "last_message_preview": "Hello!",
        "last_message_created_at": "2025-12-07T22:00:00Z",
        "unread_count": 3,
        // ... more fields
      }
    ],
    "total_count": 10
  }
}
```

---

## Implementation Guide

### React Native Setup

#### 1. WebSocket Connection

```typescript
import io from 'socket.io-client';

// Connect to WebSocket
const socket = io('wss://api.kudicall.com', {
  auth: {
    token: accessToken
  },
  transports: ['websocket']
});

// Listen for connection
socket.on('connect', () => {
  console.log('WebSocket connected');
});

socket.on('disconnect', () => {
  console.log('WebSocket disconnected');
});
```

#### 2. Listen for Message Events

```typescript
// New message received
socket.on('chat_message_received', (data) => {
  console.log('New message:', data);
  
  // Add to messages state
  setMessages(prev => [...prev, {
    id: data.message_id,
    conversationId: data.conversation_id,
    senderId: data.sender_id,
    text: data.message_text,
    type: data.message_type,
    createdAt: data.created_at,
    readAt: null,  // Unread
    sender: {
      name: data.sender_name,
      fullName: data.sender_full_name,
      profileImage: data.sender_profile_image_url
    }
  }]);
  
  // Play notification sound
  playNotificationSound();
  
  // Show badge on conversation list
  updateUnreadCount(data.conversation_id, +1);
});
```

#### 3. Listen for Read Receipts

```typescript
// Messages marked as read
socket.on('messages_read', (data) => {
  console.log('Messages read:', data);
  
  // Update messages state
  setMessages(prev => prev.map(msg => {
    if (data.message_ids.includes(msg.id)) {
      return {
        ...msg,
        readAt: data.timestamp  // Mark as read
      };
    }
    return msg;
  }));
  
  // Update UI to show double checkmark ✓✓
});
```

#### 4. Send Message

```typescript
async function sendMessage(conversationId: string, text: string) {
  try {
    const response = await fetch('https://api.kudicall.com/v1/chat/messages', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        conversation_id: conversationId,
        recipient_id: otherUserId,
        message_text: text
      })
    });
    
    const result = await response.json();
    
    if (result.status === 'success') {
      // Add to local state (optimistic update)
      const newMessage = {
        id: result.data.id,
        text: result.data.message_text,
        senderId: result.data.sender_id,
        createdAt: result.data.created_at,
        readAt: null,  // Not read yet
        sending: false
      };
      
      setMessages(prev => [...prev, newMessage]);
    }
  } catch (error) {
    console.error('Failed to send message:', error);
  }
}
```

#### 5. Mark Messages as Read (Auto-called when opening chat)

```typescript
async function markMessagesAsRead(conversationId: string, messageIds: string[]) {
  // Only mark unread messages
  const unreadIds = messageIds.filter(id => {
    const msg = messages.find(m => m.id === id);
    return msg && !msg.readAt && msg.senderId !== currentUserId;
  });
  
  if (unreadIds.length === 0) return;
  
  try {
    await fetch(`https://api.kudicall.com/v1/chat/conversations/${conversationId}/read`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        message_ids: unreadIds
      })
    });
    
    // Backend will send WebSocket event to sender
    // No need to update local state here - sender gets notified
  } catch (error) {
    console.error('Failed to mark as read:', error);
  }
}

// Call this when user opens a conversation
useEffect(() => {
  if (conversationId && messages.length > 0) {
    const messageIds = messages.map(m => m.id);
    markMessagesAsRead(conversationId, messageIds);
  }
}, [conversationId, messages]);
```

#### 6. Display Read Status

```typescript
function MessageBubble({ message, isOwnMessage }) {
  const getReadStatus = () => {
    if (!isOwnMessage) return null;  // Only show for sent messages
    
    if (message.readAt) {
      return <Text style={styles.readIndicator}>✓✓ Read</Text>;
    } else {
      return <Text style={styles.sentIndicator}>✓ Sent</Text>;
    }
  };
  
  return (
    <View style={isOwnMessage ? styles.ownMessage : styles.theirMessage}>
      <Text>{message.text}</Text>
      <Text style={styles.timestamp}>
        {formatTime(message.createdAt)}
      </Text>
      {getReadStatus()}
    </View>
  );
}
```

---

## Complete Flow Example

### User A sends "Hello!" to User B

1. **User A** calls `sendMessage("Hello!")`
2. **Frontend** sends `POST /chat/messages`
3. **Backend** saves message with `read_at = NULL`
4. **Backend** sends WebSocket `chat_message_received` to **User B**
5. **User B's app** receives event and shows notification
6. **User B** taps notification, opens chat
7. **Frontend** automatically calls `markMessagesAsRead()`
8. **Backend** updates `read_at = NOW()`
9. **Backend** sends WebSocket `messages_read` to **User A**
10. **User A's app** updates UI to show ✓✓ (double checkmark)

---

## Database Schema Reference

### Messages Table

```sql
CREATE TABLE messages (
  id UUID PRIMARY KEY,
  conversation_id UUID NOT NULL,
  sender_id UUID NOT NULL,
  message_type VARCHAR(20),  -- 'text', 'audio', 'image', 'video', 'file'
  encrypted_message TEXT,    -- For text messages
  nonce TEXT,
  file_url TEXT,             -- For media messages
  file_name TEXT,
  mime_type TEXT,
  file_size BIGINT,
  file_duration DOUBLE PRECISION,
  thumbnail_url TEXT,
  read_at TIMESTAMP,         -- NULL = unread, timestamp = read
  created_at TIMESTAMP DEFAULT NOW()
);
```

**Key Point**: The `read_at` field is the single source of truth for read status!

---

## Best Practices

### For React Native Developers

1. **Auto-mark as read**: Call `markMessagesAsRead()` when user opens a conversation
2. **Optimistic updates**: Show sent messages immediately, update on WebSocket confirm
3. **Handle offline**: Queue messages when offline, send when reconnected
4. **Batch read receipts**: Don't call mark-as-read for every message individually
5. **Listen to WebSocket carefully**: Don't miss `messages_read` events for your sent messages

### Error Handling

```typescript
// Handle WebSocket disconnection
socket.on('disconnect', () => {
  // Show "Connecting..." indicator
  setConnectionStatus('disconnected');
  
  // Attempt to reconnect
  setTimeout(() => socket.connect(), 3000);
});

socket.on('reconnect', () => {
  // Refresh conversations to catch missed messages
  fetchConversations();
  setConnectionStatus('connected');
});
```

---

## Summary

### The Two Main Flows

**Sending Messages:**
- HTTP POST → Database → WebSocket to recipient

**Read Receipts:**
- HTTP POST (mark as read) → Database UPDATE → WebSocket to sender

### Key WebSocket Events

1. `chat_message_received` - You got a new message
2. `messages_read` - Someone read your message

### Database Field

- `messages.read_at` - NULL = unread, timestamp = read at that time

That's it! The system is straightforward: send via HTTP, receive via WebSocket, track with `read_at`.
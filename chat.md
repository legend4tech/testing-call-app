## KudiCall Chat – End‑to‑End Integration & Architecture

This document explains the **entire chat system** in KudiCall:

- What “chat” means in this app.
- How the **backend** stores and exposes chat.
- How the **WebSocket** in `ws_handler.rs` is used for chat notifications.
- How **LiveKit** is used for real‑time delivery inside a conversation.
- How the **frontend** integrates everything.

It is written so that:

- A **human engineer** can implement or extend the chat.
- An **AI assistant** can reason about the architecture and safely propose changes.

---

## 1. Core Domain Concepts

- **User**  
  Identified by a UUID string (e.g. `"6f1945e9-..."`). This ID is used consistently:

  - In the database (`users.id`).
  - In JWTs (`claims.sub`).
  - As the key in the WebSocket `UserConnMap`.

- **Conversation**

  - Identified by `conversation_id` (UUID).
  - Connects:
    - `participant_a` (user)
    - `participant_b` (user or vendor/store owner)
  - Has metadata:
    - `type` (user‑to‑user, user‑to‑store, etc.)
    - `room_name` (LiveKit room name, e.g. `chat-<conversation_id>`)
    - `last_message_at`, `unread_count` (per participant)

- **Message**

  - Belongs to a `conversation_id`.
  - Has:
    - `id` (UUID).
    - `sender_id` (UUID string).
    - `encrypted_message` (ciphertext for text messages, backend only).
    - `message_type` (`"text"`, `"image"`, `"audio"`, `"video"`, `"file"`, `"document"`).
    - `file_url`, `file_name`, `file_size`, `mime_type` for media messages.
    - `file_duration` (for audio/video messages, in seconds).
    - `thumbnail_url` (for images/videos).
    - `created_at`, `read_at`.
  - The backend exposes a **decrypted DTO** (`MessageDto`) to the frontend.
  - **Note:** Text messages are encrypted, but file URLs (audio, images, videos, documents) are stored as-is since files are already stored securely on Cloudflare.
  - **Image URLs:** All image URLs (profile images, store logos, file attachments) are returned as full Cloudflare URLs in the format `{CLOUDFLARE_DELIVERY_URL}/{image_id}/public`, constructed using the backend's `Config::from_env()` to access the delivery URL.

- **Encryption**
  - Each conversation has a symmetric key.
  - The backend:
    - Encrypts plaintext messages into `encrypted_message` + `nonce`.
    - Decrypts them when returning `MessageDto`.
  - The frontend **does not** handle encryption directly; it works with decrypted DTOs only.

---

## 2. High‑Level Architecture

The chat system is built from 3 pieces working together:

1. **HTTP API (REST)** – Persistent operations

   - Creating / fetching conversations.
   - Sending messages (write to DB).
   - Listing messages (read from DB).
   - Marking messages as read.

2. **Backend WebSocket (ws_handler.rs)** – Global notifications

   - One WebSocket per user (`/v1/ws`).
   - Used for:
     - Call signalling.
     - Wallet notifications.
     - **Chat message notifications** for all conversations.
   - Pushes `ChatMessageReceived` events to connected users.

3. **LiveKit (Data channel)** – In‑room real‑time delivery
   - One LiveKit room per conversation (room name derived from `conversation_id`).
   - Used when both participants are actively viewing that conversation.
   - Publishes/receives JSON messages over LiveKit **data channels**.

The design goal:

- **HTTP** is the single source of truth (DB).
- **WebSocket** ensures every online recipient gets a **notification** for new messages.
- **LiveKit** provides low‑latency, in‑room real‑time for the currently open conversation.

---

## 3. Backend – HTTP Chat API

### 3.1 Main Components

- `src/services/chat_service.rs`

  - Core business logic:
    - Conversation lookup and creation.
    - Message creation (encryption, inserts).
    - Fetching conversations and messages.
    - Marking messages as read.
    - Generating LiveKit tokens for conversations.
    - Image URL construction:
      - Uses `ChatService::get_image_url()` helper to build full Cloudflare image URLs.
      - Format: `{CLOUDFLARE_DELIVERY_URL}/{image_id}/public`
      - Applied to profile images and store logos in conversation and message DTOs.

- `src/handlers/chat_handler.rs`

  - HTTP handlers:
    - `POST /v1/chat/messages` – send text message.
    - `POST /v1/chat/messages/audio` – send audio message.
    - `POST /v1/chat/messages/file` – send file message (image, video, document, etc.).
    - `POST /v1/chat/upload/file` – upload file for chat (images, videos, documents).
    - `POST /v1/chat/upload/audio` – upload audio file for chat.
    - `GET  /v1/chat/conversations` – list conversations for the authenticated user.
    - `GET  /v1/chat/conversations/{conversation_id}` – get a single conversation (with room info).
    - `GET  /v1/chat/conversations/{conversation_id}/messages` – list messages.
    - `POST /v1/chat/conversations/{conversation_id}/read` – mark messages as read.
    - `GET  /v1/chat/conversations/{conversation_id}/livekit-token` – LiveKit token & room name.

- `src/routes/chat_route.rs`
  - Wires the HTTP endpoints into the Actix app under `/v1/chat/...`.

### 3.2 File Upload Flow

**Before sending file or audio messages, files must be uploaded first:**

1. **Upload File** (`POST /v1/chat/upload/file`):

   - Multipart form data with field name `"file"`
   - Accepts: images, videos, documents, etc.
   - Max size: 50MB
   - Response includes:
     - `file_url` - Full Cloudflare URL (Images API for images, R2 for other files)
     - `file_name` - Original filename
     - `file_size` - Size in bytes
     - `mime_type` - Content type
   - Images are uploaded to Cloudflare Images API
   - Non-image files (videos, documents) are uploaded to Cloudflare R2

2. **Upload Audio** (`POST /v1/chat/upload/audio`):

   - Multipart form data with field name `"audio"`
   - Accepts: audio files (MP3, WAV, etc.)
   - Max size: 25MB
   - Response includes:
     - `file_url` - Full Cloudflare R2 URL
     - `file_name` - Original filename
     - `file_size` - Size in bytes
     - `mime_type` - Content type (e.g., "audio/mpeg", "audio/wav")
   - All audio files are uploaded to Cloudflare R2

3. After upload, use the returned `file_url` in the message payload.

### 3.3 Message Flow (HTTP)

**When a user sends a message:**

1. Client can send messages in three ways:

   **Text Message** (`POST /v1/chat/messages`):

   - `message_text` (required)
   - Optional `conversation_id` (if continuing an existing conversation)
   - Either `recipient_id` OR `store_id` (one must be provided)

   **Audio Message** (`POST /v1/chat/messages/audio`):

   - `audio_url` (required) - URL of uploaded audio file
   - `mime_type` (required) - e.g., "audio/mpeg", "audio/wav"
   - `file_size` (required) - Size in bytes
   - `duration_seconds` (optional) - Audio duration
   - Optional `conversation_id`, `recipient_id`, or `store_id`

   **File Message** (`POST /v1/chat/messages/file`):

   - `file_url` (required) - URL of uploaded file
   - `file_name` (required) - Original filename
   - `mime_type` (required) - e.g., "image/jpeg", "video/mp4", "application/pdf"
   - `file_size` (required) - Size in bytes
   - `thumbnail_url` (optional) - For images/videos
   - Optional `conversation_id`, `recipient_id`, or `store_id`

   Either `recipient_id` OR `store_id` (one must be provided):

   - `recipient_id`: Direct user-to-user chat (UUID of the recipient user)
   - `store_id`: Chat with a store - automatically resolves to the store owner's `user_id`

2. Handler (`chat_handler::send_message`, `send_audio_message`, or `send_file_message`):

   - Extracts `user_id` from JWT (`AuthenticatedUser`).
   - **Auto-resolves `store_id` to owner's `user_id`** if `store_id` is provided and `recipient_id` is not:
     - If `store_id` is provided: looks up the store owner via `get_store_owner_id_from_uuid()`
     - If `recipient_id` is provided: uses it directly
     - If both are provided: uses `recipient_id` (takes precedence)
     - If neither is provided: returns `400 Bad Request`
   - Calls appropriate service method:
     - `ChatService::send_text_message()` - encrypts text and saves
     - `ChatService::send_audio_message()` - saves audio file metadata
     - `ChatService::send_file_message()` - saves file metadata (auto-detects type from mime_type)
   - Service methods:
     - Ensure conversation exists (creates if needed).
     - For text: loads conversation key, encrypts the plaintext.
     - For files: stores file URL and metadata directly (files already on Cloudflare).
     - Inserts DB row into `messages`.
     - Updates conversation `last_message_at`.
     - Builds a `MessageDto` as response.

3. After saving, handler:

   - Calls into `ws_handler::send_chat_message_notification` to push a WebSocket notification to the recipient (see section 4).

4. Returns `MessageDto` to the caller.

> **Note:** The chat system works similarly to the call system - you can pass either a `recipient_id` (user UUID) directly, or a `store_id` which automatically resolves to the store owner's `user_id`. This makes it easy to chat with stores without needing to know the owner's user ID upfront.

The **HTTP API** is the only way messages are persisted. WebSocket and LiveKit do not write to the DB.

---

## 4. Backend – WebSocket Chat Notifications (`ws_handler.rs`)

### 4.1 WebSocket Handshake

- Endpoint: `GET /v1/ws` (Actix handler `ws_index`).
- Query parameters:
  - `?user_id=<UUID>` **or**
  - `?token=<JWT>`
- Logic:
  - If `user_id` is provided: use it directly.
  - Else if `token` is provided:
    - Use `JwtService` to validate the token.
    - Take `claims.sub` as the `user_id`.
  - If neither is present: return `400 Bad Request`.

When the WebSocket actor (`MyWebSocket`) starts:

- It logs `"WebSocket connected: <user_id>"`.
- Inserts an entry into the global map:
  - `UserConnMap: DashMap<String, Addr<MyWebSocket>>`
  - Key: `user_id` string.
  - Value: WebSocket actor address.

When the WebSocket stops:

- It removes the entry from `UserConnMap`.

> **Important:** The chat system relies on the `user_id` string used here matching:
>
> - The `recipient_id` used in `ChatService` and `chat_handler`.
> - The `sub` claim in JWTs used by the frontend WebSocket client.

### 4.2 Outgoing Chat Event – `WsOutgoingMessage::ChatMessageReceived`

In `ws_handler.rs`, the WebSocket output enum includes:

- `ChatMessageReceived {`
  - `message_id: String`
  - `conversation_id: String`
  - `sender_id: String`
  - `sender_name: Option<String>`
  - `sender_full_name: Option<String>`
  - `sender_profile_image_url: Option<String>` (full Cloudflare URL)
  - `message_text: Option<String>`
  - `message_type: String`
  - `file_name: Option<String>`
  - `file_url: Option<String>` (full Cloudflare URL for uploaded files)
  - `thumbnail_url: Option<String>` (full Cloudflare URL for images/videos)
  - `mime_type: Option<String>`
  - `file_size: Option<i64>`
  - `file_duration: Option<i32>` (for audio/video messages)
  - `created_at: String`
  - `}`

It is serialized to JSON as a **Rust enum**:

- `{ "ChatMessageReceived": { ...fields above... } }`

### 4.3 Notification Helper – `send_chat_message_notification`

Still in `ws_handler.rs`:

- `send_chat_message_notification(user_map: &UserConnMap, recipient_id: &str, message: WsOutgoingMessage)`
  - Looks up `recipient_id` in `user_map`.
  - If a connection exists:
    - Serializes `message` to JSON.
    - Sends it via `SendText` to that WebSocket.
  - Otherwise:
    - Logs that the recipient is not connected and skips.

### 4.4 Where This Is Called (Chat)

In `chat_handler::send_message`:

1. After `ChatService::send_text_message` returns a `MessageDto`:
   - The code builds a `WsOutgoingMessage::ChatMessageReceived` using the DTO fields.
2. It converts `recipient_id` to a string.
3. Calls `send_chat_message_notification(user_map.get_ref(), &recipient_id_string, ws_message)`.

> **Effect:** Any user who has a WebSocket connection open (and whose `user_id` matches that `recipient_id_string`) will receive a `ChatMessageReceived` JSON payload in real time.

---

## 5. Backend – LiveKit Integration for Chat

### 5.1 Room Naming

- Each conversation’s LiveKit room name is derived from its `conversation_id`, e.g.:
  - `chat-<conversation_id>`
- This is typically stored on the conversation record or deterministically computed.

### 5.2 Token Generation (Chat)

`ChatService` includes logic to generate a LiveKit access token for a conversation:

- Inputs:
  - `conversation_id`
  - `user_id` (current user)
- Steps:
  - Compute/lookup the room name for this conversation.
  - Read `LIVEKIT_API_KEY` and `LIVEKIT_API_SECRET`.
  - Optionally read TTLs from env (`LIVEKIT_CHAT_TOKEN_TTL_SECS` or `LIVEKIT_ROOM_TTL_SECS`).
  - Use `LiveKitTokenService` to create a token with **video grants**:
    - `room_join = true`
    - `room = <room_name>`
    - `can_publish_data = true`
  - Return:
    - `token`
    - `room_name`
    - `server_url` (e.g. `wss://kudicall-...livekit.cloud`).

### 5.3 HTTP Endpoint

- `GET /v1/chat/conversations/{conversation_id}/livekit-token`
  - Calls the service method above.
  - Returns JSON to the frontend.

> **Note:** For chat, we primarily use LiveKit **data channels**, not audio/video tracks. The grants only need to allow joining and publishing data.

---

## 6. Frontend – Concepts and Responsibilities

The frontend is built so that all of the above is hidden behind a small set of **hooks**, **DTOs**, and **containers**.

### 6.1 Types (DTOs)

In `Frontend/charts/types/chat.ts` you'll find:

- `ConversationDto`

  - Aligns with the backend conversation DTO:
    - `id`
    - `other_participant_id`
    - `other_participant_name`
    - `other_participant_profile_image_url` (full Cloudflare URL: `{delivery_url}/{image_id}/public`)
    - `store_logo_url` (full Cloudflare URL, if vendor conversation)
    - `store_name` (if vendor conversation)
    - `last_message_preview`
    - `last_message_type`
    - `last_message_created_at`
    - `unread_count`
    - etc.

- `MessageDto`

  - Aligns with what `chat_handler` returns and `WsOutgoingMessage::ChatMessageReceived` sends:
    - `id`
    - `conversation_id`
    - `sender_id`
    - `message_text`
    - `message_type`
    - `file_name`
    - `file_url` (full Cloudflare URL for uploaded files)
    - `thumbnail_url` (full Cloudflare URL for images/videos)
    - `sender_name`
    - `sender_full_name`
    - `sender_profile_image_url` (full Cloudflare URL: `{delivery_url}/{image_id}/public`)
    - `created_at`

- `SendMessageRequest`
  - Request payload for sending messages:
    - `message_text: string` (required)
    - `conversation_id?: string` (optional - for continuing existing conversation)
    - `recipient_id?: string` (optional - UUID of recipient user)
    - `store_id?: string` (optional - UUID of store, auto-resolves to owner)
    - **Note:** Either `recipient_id` OR `store_id` must be provided

These types are the **contract** between backend and frontend.

### 6.2 API Client (`utils/api.ts`)

Key functions:

- `chatApi.getConversations()`
- `chatApi.getMessages(conversationId, limit?, offset?)`
- `chatApi.sendMessage(request: SendMessageRequest)`
- `chatApi.sendAudioMessage(request: SendAudioMessageRequest)`
- `chatApi.sendFileMessage(request: SendFileMessageRequest)`
- `chatApi.uploadChatFile(file: File)` - Upload file (multipart) before sending file message
- `chatApi.uploadChatAudio(audio: File)` - Upload audio (multipart) before sending audio message
- `chatApi.getConversationLivekitToken(conversationId)`
- `getImageUrl(relativeUrl)` – converts relative backend URLs to full URLs using `NEXT_PUBLIC_API_URL`.

**Image URLs:** All image URLs returned by the backend (profile images, store logos, message attachments) are already full Cloudflare URLs in the format `{delivery_url}/{image_id}/public`. The frontend can use them directly without additional transformation.

**File Upload Flow:** For file and audio messages, the frontend should:

1. First upload the file using `uploadChatFile()` or `uploadChatAudio()`
2. Receive the `file_url` from the upload response
3. Then send the message with the `file_url` included in the message payload

All HTTP integration goes through this file.

### 6.3 Global WebSocket Hook (`hooks/useChatWebSocket.ts`)

Responsibilities:

- Establish a single WebSocket connection per logged‑in user:
  - URL: `${NEXT_PUBLIC_WS_URL}?token=${JWT}` or `?user_id=${userId}`.
- Handle connect/disconnect/reconnect with exponential backoff.
- For each incoming message:
  - Parse `JSON.parse(event.data)`.
  - If the object has a `"ChatMessageReceived"` key:
    - Extract and normalize into `MessageDto`.
    - Call `onChatMessageReceived(message)` callback.
  - For other message types (call, wallet, errors):
    - Log or handle if needed.

This hook is **global** and does not know about the current conversation; it just passes messages up.

### 6.4 LiveKit Chat Hook (`hooks/useLiveKitChat.ts`)

Responsibilities:

- For a given `conversationId`:
  - Fetch a LiveKit token from `/v1/chat/conversations/{conversation_id}/livekit-token`.
  - Connect to the LiveKit room using the returned `server_url` and `token`.
  - Subscribe to:
    - `RoomEvent.Connected`, `Disconnected`, `Reconnecting` (state).
    - `RoomEvent.DataReceived` (chat data).
  - When a data message is received:
    - Decode to a string.
    - Parse JSON into `MessageDto`.
    - Call `onMessageReceived(message)`.
- Expose:
  - `sendLiveKitMessage(message: MessageDto)`:
    - Serializes the message DTO to JSON and publishes via `publishData`.
  - `roomState` and `isConnected` flags.

This hook is **scoped to one conversation** and is only enabled when:

- There is a non‑temporary `conversationId`.
- The feature is turned on for that conversation.

### 6.5 Chat Container (Frontend)

The main container (often called `ChatApp`) is responsible for:

- Loading:
  - Conversations via `chatApi.getConversations()`.
  - Messages for the selected conversation.
- Managing state:
  - `conversations[]`
  - `selectedConversation`
  - `messages[]` for the selected conversation
  - `pendingRecipient` for new chats
- Wiring hooks:
  - Call `useChatWebSocket` and pass a handler:
    - On `ChatMessageReceived`, call `handleNewMessage`.
  - Call `useLiveKitChat` with:
    - `conversationId` for the currently selected conversation.
    - `onMessageReceived` → also `handleNewMessage`.
- Providing callbacks to UI:
  - `onSelectConversation(conversation)`
  - `onStartNewChat(recipientId?, storeId?)` - Either recipientId OR storeId
  - `onSendMessage(text, recipientId?, storeId?)` - Either recipientId OR storeId

This container is the **integration point** that merges HTTP, WebSocket and LiveKit into a single UX.

---

## 7. Message Lifecycle (End‑to‑End View)

### 7.1 Sender's Perspective

1. User types a message and clicks **Send**.
2. Frontend calls `chatApi.sendMessage(request)`:

   - Request payload:
     - `message_text`: The message content
     - `recipient_id` OR `store_id`: Either the user UUID directly, or store UUID which auto-resolves to owner
     - Optional `conversation_id`: If continuing an existing conversation
   - Examples:

     ```json
     // Text message - chat with a user directly
     POST /v1/chat/messages
     { "recipient_id": "user-uuid", "message_text": "Hello!" }

     // Text message - chat with a store (auto-resolves to owner)
     POST /v1/chat/messages
     { "store_id": "store-uuid", "message_text": "Hi, I have a question" }

     // Audio message
     POST /v1/chat/messages/audio
     {
       "recipient_id": "user-uuid",
       "audio_url": "https://...",
       "mime_type": "audio/mpeg",
       "file_size": 524288,
       "duration_seconds": 30
     }

     // File message (image, video, document)
     POST /v1/chat/messages/file
     {
       "recipient_id": "user-uuid",
       "file_url": "https://...",
       "file_name": "photo.jpg",
       "mime_type": "image/jpeg",
       "file_size": 1048576,
       "thumbnail_url": "https://..." // optional
     }
     ```

   - If this is a new chat:
     - No `conversation_id` is sent; backend creates the conversation.
   - If this is an existing chat:
     - `conversation_id` is included.

3. Backend:
   - Auto-resolves `store_id` to owner's `user_id` if needed.
   - Encrypts and saves message.
   - Returns `MessageDto` with real `conversation_id`.
4. Frontend:
   - Immediately calls `handleNewMessage(message)`:
     - Appends message to the current messages list (for the current conversation).
     - Updates conversation list (last message preview, timestamp).
   - If conversation was temporary:
     - Reloads conversations from API.
     - Switches to the real conversation.
   - If LiveKit is connected for this conversation:
     - Calls `sendLiveKitMessage(message)` to broadcast over data channel.

### 7.2 Recipient’s Perspective

1. Recipient has a WebSocket connection open (using `useChatWebSocket`).
2. Backend’s `chat_handler::send_message` sends a `ChatMessageReceived` WebSocket event to the recipient’s `user_id`.
3. Recipient’s frontend:
   - WebSocket receives JSON: `{ "ChatMessageReceived": { ... } }`.
   - `useChatWebSocket` converts it to `MessageDto`.
   - Calls `onChatMessageReceived(message)` → `handleNewMessage`.
4. `handleNewMessage`:
   - If the recipient is currently viewing that conversation:
     - Appends the message to the messages list.
   - If not:
     - Updates the conversation list:
       - `last_message_preview`, `last_message_created_at`.
       - Increments `unread_count` for that conversation.

If the recipient also has LiveKit connected to that conversation, they may receive the message second time from the LiveKit data channel; deduplication by message `id` prevents duplicates.

---

## 8. How to Integrate or Extend Chat

### 8.1 Adding Chat to a New Frontend Client

1. **Authentication**

   - Ensure you can obtain:
     - `userId` (UUID) – from your auth flow.
     - `jwtToken` – same token used for HTTP calls.

2. **HTTP integration**

   - Implement functions equivalent to:
     - `getConversations()`
     - `getMessages(conversationId)`
     - `sendMessage(request)` - for text messages
     - `sendAudioMessage(request)` - for audio messages
     - `sendFileMessage(request)` - for file messages (images, videos, documents)
     - `uploadFile(file)` - upload file before sending file message
     - `uploadAudio(audio)` - upload audio before sending audio message
     - `getConversationLivekitToken(conversationId)`
   - Use the same endpoint paths described above.
   - **Upload Endpoints:**
     - File Upload: `POST /v1/chat/upload/file` with multipart form data (field: `"file"`)
       - Max size: 50MB
       - Images → Cloudflare Images API
       - Other files → Cloudflare R2
     - Audio Upload: `POST /v1/chat/upload/audio` with multipart form data (field: `"audio"`)
       - Max size: 25MB
       - All audio → Cloudflare R2
   - **Message Types:**
     - Text: `POST /v1/chat/messages` with `message_text`
     - Audio: `POST /v1/chat/messages/audio` with `audio_url` (from upload), `mime_type`, `file_size`, `duration_seconds`
     - File: `POST /v1/chat/messages/file` with `file_url` (from upload), `file_name`, `mime_type`, `file_size`, optional `thumbnail_url`
   - **Important:** All message types support two modes:
     - Direct user-to-user: provide `recipient_id` with the user's UUID
     - Store chat: provide `store_id` with the store's UUID (backend auto-resolves to owner)
   - **File Upload Flow:**
     1. Upload file/audio using upload endpoint
     2. Receive `file_url` in response
     3. Send message with the `file_url` in the message payload

3. **WebSocket integration**

   - Connect to:
     - `${API_BASE_WS}/v1/ws?token=${jwtToken}`
     - Or `?user_id=${userId}` if you trust the client.
   - For each message:
     - `JSON.parse` it.
     - If it has `"ChatMessageReceived"`:
       - Convert to your `MessageDto` equivalent.
       - Pass it into your local message handler.

4. **LiveKit integration (optional but recommended)**

   - For each open conversation:
     - Call `GET /v1/chat/conversations/{conversation_id}/livekit-token`.
     - Connect to the LiveKit server via the returned `server_url` and `token`.
     - Subscribe to data messages and treat the payloads as `MessageDto` JSON.
     - Provide a function to publish `MessageDto` as JSON via LiveKit.

5. **UI behavior**
   - Maintain:
     - A list of conversations with unread counts.
     - A messages list for the selected conversation.
   - On any new message (from HTTP response, WebSocket, or LiveKit):
     - Update messages if it belongs to the open conversation.
     - Update conversation’s last message + unread counts otherwise.

### 8.2 Adding New Message Types

1. Extend `MessageType` in the backend.
2. Update the DB schema if extra fields are needed.
3. Ensure `MessageDto` (backend) and `MessageDto` (frontend) both include the new fields.
4. Update:
   - `WsOutgoingMessage::ChatMessageReceived` to include relevant fields.
   - Frontend `useChatWebSocket` normalization to map those to `MessageDto`.
   - UI rendering logic to display the new type.

### 8.3 Debugging Checklist

If chat messages are not appearing:

- **Backend**

  - Confirm `POST /v1/chat/messages` returns `200` and a valid `MessageDto`.
  - Check logs for:
    - `"Sending chat message notification: sender=..., recipient=..., message_id=..."`.
    - `"Sending chat message notification via WebSocket to recipient ..."` or
    - `"Recipient ... not connected via WebSocket, skipping chat notification"`.

- **WebSocket**

  - Ensure the frontend logs:
    - Connection success.
    - Raw messages: `"[Chat WS] 📨 Received raw message:"`.
  - Confirm `ChatMessageReceived` is parsed correctly.

- **LiveKit**
  - Check that:
    - Tokens are generated successfully.
    - Rooms connect (no permanent `Client initiated disconnect` loops).
    - Data messages arrive for the currently open conversation.

---

## 9. Image URL Construction

All image URLs in the chat system are constructed as full Cloudflare URLs:

- **Format:** `{CLOUDFLARE_DELIVERY_URL}/{image_id}/public`
- **Used in:**

  - `ConversationDto.other_participant_profile_image_url` - Profile picture of the other participant
  - `ConversationDto.store_logo_url` - Store logo for vendor conversations
  - `MessageDto.sender_profile_image_url` - Profile picture of message sender
  - `MessageDto.file_url` - Uploaded file URLs (images, videos, documents)
  - `MessageDto.thumbnail_url` - Thumbnails for images/videos

- **Backend Implementation:**

  - `ChatService::get_image_url()` helper function constructs URLs using `Config::from_env().cloudflare.delivery_url`
  - `CloudflareService::get_image_url()` method also available for consistency
  - URLs are ready-to-use by the frontend without additional transformation

- **Configuration:**
  - Delivery URL is set via `CLOUDFLARE_DELIVERY_URL` environment variable
  - Default: `https://imagedelivery.net/Cqu-eMglnJ-Y8eiFxgQPgQ` (if not set)

---

## 10. Summary

- The **backend** offers a clean separation:
  - HTTP for persistence and business rules.
  - WebSocket for global notifications from `ws_handler.rs`.
  - LiveKit for in‑room, low‑latency data streaming.
  - Image URLs constructed as full Cloudflare URLs for immediate use by frontend.
- **Store Chat Support:**
  - Chat with stores using `store_id` which automatically resolves to the store owner's `user_id`.
  - Works the same way as the call system - pass either `recipient_id` (user UUID) or `store_id` (store UUID).
  - The backend handles resolution transparently, so frontend doesn't need to know store owner IDs.
  - Store logos and participant profile images are returned as full Cloudflare URLs.
- The **frontend**:
  - Treats everything in terms of **DTOs** (`ConversationDto`, `MessageDto`).
  - Uses:
    - One global WebSocket hook for all conversations.
    - One LiveKit hook per active conversation.
  - Exposes a simple container that other UIs can reuse or emulate.
  - Can send messages with either `recipient_id` or `store_id` - backend handles resolution.
  - Can use image URLs directly from DTOs without additional URL transformation.

With this document, both humans and AI agents should be able to:

- Understand the chat architecture.
- Safely integrate a new client.
- Understand how store chat works with automatic owner resolution.
- Extend the system with new features without breaking existing flows.







## KudiCall Chat – Complete Integration & Architecture Guide

This document provides a **comprehensive guide** to the entire chat system in KudiCall:

- Core domain concepts and data models
- Backend HTTP API endpoints
- WebSocket real-time notifications
- LiveKit integration for low-latency delivery
- Frontend integration patterns
- Advanced features: typing indicators, reactions, replies, forwarding, read receipts
- Smart message delivery system

It is written so that:

- A **human engineer** can implement or extend the chat system
- An **AI assistant** can reason about the architecture and safely propose changes
- **Frontend developers** can integrate chat functionality into any client

---

## Table of Contents

1. [Core Domain Concepts](#1-core-domain-concepts)
2. [High-Level Architecture](#2-high-level-architecture)
3. [Backend – HTTP Chat API](#3-backend--http-chat-api)
4. [Backend – WebSocket Chat Notifications](#4-backend--websocket-chat-notifications)
5. [Backend – LiveKit Integration](#5-backend--livekit-integration)
6. [Smart Message Delivery System](#6-smart-message-delivery-system)
7. [Advanced Features](#7-advanced-features)
8. [Frontend Integration](#8-frontend-integration)
9. [Message Lifecycle](#9-message-lifecycle)
10. [Integration Guide](#10-integration-guide)
11. [Image URL Construction](#11-image-url-construction)
12. [Summary](#12-summary)

---

## 1. Core Domain Concepts

### 1.1 User

Identified by a UUID string (e.g. `"6f1945e9-..."`). This ID is used consistently:

- In the database (`users.id`)
- In JWTs (`claims.sub`)
- As the key in the WebSocket `UserConnMap`
- For all chat operations (sender, recipient, participant)

### 1.2 Conversation

A conversation represents a chat thread between two participants:

- **Identified by:** `conversation_id` (UUID)
- **Participants:**
  - `participant1_id` (user UUID)
  - `participant2_id` (user UUID or store owner UUID)
- **Metadata:**
  - `type` (user-to-user, user-to-store, etc.)
  - `room_name` (LiveKit room name, e.g. `chat-<conversation_id>`)
  - `store_id` (optional, for store conversations)
  - `last_message_at` (timestamp of last message)
  - `unread_count` (per participant, tracked separately)
  - `created_at`, `updated_at`

### 1.3 Message

A message belongs to a conversation and can be of various types:

**Core Fields:**

- `id` (UUID)
- `conversation_id` (UUID)
- `sender_id` (UUID)
- `message_type` (`"text"`, `"image"`, `"audio"`, `"video"`, `"file"`, `"document"`)
- `encrypted_message` (ciphertext for text messages, backend only)
- `nonce` (for AES-GCM encryption)
- `created_at`, `read_at`

**File/Media Fields:**

- `file_url` (full Cloudflare URL)
- `file_name` (original filename)
- `file_size` (bytes)
- `mime_type` (e.g., `"image/jpeg"`, `"audio/mpeg"`)
- `file_duration` (seconds, for audio/video)
- `thumbnail_url` (for images/videos)

**Reply Fields:**

- `reply_to_message_id` (UUID of message being replied to)
- `reply_preview_text` (preview of original message)
- `reply_preview_type` (type of original message)
- `reply_sender_id` (UUID of original sender)
- `reply_sender_name` (name of original sender)

**Forward Fields:**

- `is_forwarded` (boolean)
- `original_message_id` (UUID of original message if forwarded)

**DTO (Data Transfer Object):**

- The backend exposes a **decrypted DTO** (`MessageDto`) to the frontend
- Includes sender information (name, profile image URL)
- Includes `reply_to` metadata as `ReplyMetadata` object
- Text messages are decrypted automatically by the backend

### 1.4 Encryption

- Each conversation has a symmetric encryption key stored securely
- The backend:
  - Encrypts plaintext messages into `encrypted_message` + `nonce` using AES-GCM
  - Decrypts them when returning `MessageDto`
- The frontend **does not** handle encryption directly; it works with decrypted DTOs only
- File URLs are stored as-is (files are already secured on Cloudflare)

### 1.5 Message Reactions

Users can react to messages with emojis:

- **Model:** `MessageReaction`

  - `id` (UUID)
  - `message_id` (UUID)
  - `user_id` (UUID)
  - `reaction` (emoji string, e.g., `"❤️"`, `"👍"`, `"😂"`)
  - `created_at` (timestamp)

- **Summary:** Reactions are grouped by emoji type with counts and user lists

### 1.6 Typing Indicators

Real-time indicators showing when a user is typing:

- Sent via LiveKit (if room active) or WebSocket
- Includes: `conversation_id`, `user_id`, `user_name`, `is_typing` (boolean)

---

## 2. High-Level Architecture

The chat system uses a **three-layer delivery architecture**:

### 2.1 HTTP API (REST) – Single Source of Truth

- **Purpose:** Persistent operations, database writes
- **Operations:**
  - Creating/fetching conversations
  - Sending messages (write to DB)
  - Listing messages (read from DB)
  - Marking messages as read
  - Managing reactions, typing indicators
  - Uploading files/audio

### 2.2 Backend WebSocket (`ws_handler.rs`) – Global Notifications

- **Purpose:** Real-time notifications for all conversations
- **Connection:** One WebSocket per user (`/v1/ws`)
- **Used for:**
  - Call signalling
  - Wallet notifications
  - **Chat message notifications** for all conversations
  - Typing indicators
  - Read receipts
  - Reaction updates
- **Events:** `ChatMessageReceived`, `TypingIndicator`, `MessagesRead`, `ReactionAdded`, `ReactionRemoved`

### 2.3 LiveKit (Data Channel) – In-Room Real-Time

- **Purpose:** Low-latency delivery for actively viewed conversations
- **Connection:** One LiveKit room per conversation
- **Used when:** Both participants are actively viewing that conversation
- **Method:** Publishes/receives JSON messages over LiveKit **data channels**
- **Benefits:** Lowest latency, direct peer-to-peer-like delivery

### 2.4 Smart Delivery System

The system uses a **smart delivery strategy** that tries multiple channels:

1. **LiveKit** (if recipient is in room) → fastest delivery
2. **WebSocket** (always) → instant notification for online users
3. **Firebase Push** (always) → offline delivery

This ensures messages are delivered via the fastest available channel while maintaining reliability.

---

## 3. Backend – HTTP Chat API

### 3.1 Main Components

**`src/services/chat_service.rs`**

- Core business logic:
  - Conversation lookup and creation
  - Message creation (encryption, inserts)
  - Fetching conversations and messages
  - Marking messages as read
  - Generating LiveKit tokens
  - Reply and forward message handling
  - Reaction management
  - Image URL construction

**`src/handlers/chat_handler.rs`**

- HTTP request handlers for all chat endpoints
- Authentication via JWT
- Auto-resolution of `store_id` to owner's `user_id`
- Smart message delivery orchestration

**`src/routes/chat_route.rs`**

- Routes all HTTP endpoints under `/v1/chat/...`

### 3.2 Complete API Endpoints

#### 3.2.1 Conversation Management

**GET `/v1/chat/conversations`**

- List all conversations for the authenticated user
- Returns: `ConversationDto[]` with unread counts, last message preview
- **Response includes:**
  - `id`, `other_participant_id`, `other_participant_name`
  - `other_participant_profile_image_url` (full Cloudflare URL)
  - `store_name`, `store_logo_url` (if store conversation)
  - `last_message_preview`, `last_message_type`, `last_message_created_at`
  - `unread_count`, `room_name`

**GET `/v1/chat/conversations/{conversation_id}`**

- Get a single conversation with full details
- Returns: `ConversationDto` with participant info
- Includes LiveKit room information

**GET `/v1/chat/conversations/{conversation_id}/messages`**

- List messages for a conversation
- **Query parameters:**
  - `limit` (default: 50, max: 100)
  - `offset` (default: 0)
- Returns: `MessageDto[]` (decrypted, with sender info)

**GET `/v1/chat/conversations/{conversation_id}/livekit-token`**

- Get LiveKit access token for a conversation
- Returns: `{ token, room_name, server_url }`
- Token includes grants for joining room and publishing data

#### 3.2.2 Message Sending

**POST `/v1/chat/messages`** – Send text message

- **Request body:**
  ```json
  {
    "message_text": "Hello!",
    "conversation_id": "uuid-optional",
    "recipient_id": "uuid-optional",
    "store_id": "uuid-optional"
  }
  ```
- **Either `recipient_id` OR `store_id` must be provided**
- Creates conversation if `conversation_id` is not provided
- Auto-resolves `store_id` to owner's `user_id` if provided
- Returns: `MessageDto` (decrypted)

**POST `/v1/chat/messages/audio`** – Send audio message

- **Request body:**
  ```json
  {
    "audio_url": "https://...",
    "mime_type": "audio/mpeg",
    "file_size": 524288,
    "duration_seconds": 30,
    "conversation_id": "uuid-optional",
    "recipient_id": "uuid-optional",
    "store_id": "uuid-optional"
  }
  ```
- Audio must be uploaded first via `/v1/chat/upload/audio`
- Returns: `MessageDto`

**POST `/v1/chat/messages/file`** – Send file message (image, video, document)

- **Request body:**
  ```json
  {
    "file_url": "https://...",
    "file_name": "photo.jpg",
    "mime_type": "image/jpeg",
    "file_size": 1048576,
    "thumbnail_url": "https://...",
    "conversation_id": "uuid-optional",
    "recipient_id": "uuid-optional",
    "store_id": "uuid-optional"
  }
  ```
- File must be uploaded first via `/v1/chat/upload/file`
- Returns: `MessageDto`

**POST `/v1/chat/messages/reply`** – Send reply message

- **Request body:**
  ```json
  {
    "message_text": "This is a reply",
    "reply_to_message_id": "uuid-required",
    "conversation_id": "uuid-optional",
    "recipient_id": "uuid-optional",
    "store_id": "uuid-optional"
  }
  ```
- Creates a message that references another message
- Includes reply metadata in response
- Returns: `MessageDto` with `reply_to` field populated

**POST `/v1/chat/messages/forward`** – Forward message to conversations

- **Request body:**
  ```json
  {
    "message_id": "uuid-required",
    "target_conversation_ids": ["uuid1", "uuid2", ...]
  }
  ```
- Forwards a message to one or more conversations
- Returns: `MessageDto[]` (one for each target conversation)
- Each forwarded message has `is_forwarded: true`

#### 3.2.3 File Upload

**POST `/v1/chat/upload/file`** – Upload file for chat

- **Content-Type:** `multipart/form-data`
- **Field name:** `"file"`
- **Max size:** 50MB
- **Accepts:** Images, videos, documents, etc.
- **Response:**
  ```json
  {
    "file_url": "https://...",
    "file_name": "photo.jpg",
    "file_size": 1048576,
    "mime_type": "image/jpeg"
  }
  ```
- **Storage:**
  - Images → Cloudflare Images API
  - Other files → Cloudflare R2

**POST `/v1/chat/upload/audio`** – Upload audio file

- **Content-Type:** `multipart/form-data`
- **Field name:** `"audio"`
- **Max size:** 25MB
- **Accepts:** Audio files (MP3, WAV, etc.)
- **Response:**
  ```json
  {
    "file_url": "https://...",
    "file_name": "audio.mp3",
    "file_size": 524288,
    "mime_type": "audio/mpeg"
  }
  ```
- **Storage:** All audio → Cloudflare R2

#### 3.2.4 Read Receipts

**POST `/v1/chat/conversations/{conversation_id}/read`** – Mark messages as read

- **Request body (optional):**
  ```json
  {
    "message_ids": ["uuid1", "uuid2", ...]
  }
  ```
- If `message_ids` is empty or not provided, marks all unread messages in conversation as read
- Updates `read_at` timestamp for messages
- Sends `MessagesRead` WebSocket notification to message senders
- Returns: Success message

#### 3.2.5 Typing Indicators

**POST `/v1/chat/conversations/{conversation_id}/typing`** – Send typing indicator

- **Request body:**
  ```json
  {
    "is_typing": true
  }
  ```
- Sends real-time typing indicator to the other participant
- Delivered via LiveKit (if room active) or WebSocket
- Returns: Success message

#### 3.2.6 Message Reactions

**POST `/v1/chat/messages/{message_id}/reactions`** – Add reaction

- **Request body:**
  ```json
  {
    "reaction": "❤️"
  }
  ```
- Adds an emoji reaction to a message
- Supports any emoji (e.g., `"❤️"`, `"👍"`, `"😂"`, `"🔥"`)
- Returns: `ReactionDto` with user info
- Sends `ReactionAdded` WebSocket notification

**DELETE `/v1/chat/messages/{message_id}/reactions`** – Remove reaction

- **Request body:**
  ```json
  {
    "reaction": "❤️"
  }
  ```
- Removes a specific reaction from a message
- Returns: Success message
- Sends `ReactionRemoved` WebSocket notification

**GET `/v1/chat/messages/{message_id}/reactions`** – Get all reactions

- Returns: `ReactionSummary[]` (grouped by emoji)
- **Response:**
  ```json
  [
    {
      "reaction": "❤️",
      "count": 3,
      "user_ids": ["uuid1", "uuid2", "uuid3"]
    },
    {
      "reaction": "👍",
      "count": 1,
      "user_ids": ["uuid4"]
    }
  ]
  ```

### 3.3 File Upload Flow

**Important:** Before sending file or audio messages, files must be uploaded first:

1. **Upload File/Audio:**

   - Call `POST /v1/chat/upload/file` or `POST /v1/chat/upload/audio`
   - Send multipart form data with file
   - Receive `file_url` in response

2. **Send Message:**
   - Use the `file_url` from upload response
   - Call `POST /v1/chat/messages/file` or `POST /v1/chat/messages/audio`
   - Include `file_url` and metadata in request body

### 3.4 Store Chat Auto-Resolution

When sending messages, you can use either:

- **`recipient_id`:** Direct user-to-user chat (UUID of recipient user)
- **`store_id`:** Chat with a store (UUID of store, auto-resolves to owner's `user_id`)

The backend automatically:

- Resolves `store_id` to the store owner's `user_id`
- Creates conversation with appropriate participants
- Handles store logo and participant info in responses

**Example:**

```json
// Chat with a user directly
POST /v1/chat/messages
{ "recipient_id": "user-uuid", "message_text": "Hello!" }

// Chat with a store (auto-resolves to owner)
POST /v1/chat/messages
{ "store_id": "store-uuid", "message_text": "Hi, I have a question" }
```

---

## 4. Backend – WebSocket Chat Notifications

### 4.1 WebSocket Connection

**Endpoint:** `GET /v1/ws`

**Query Parameters:**

- `?user_id=<UUID>` **OR**
- `?token=<JWT>`

**Connection Flow:**

1. If `user_id` provided: use it directly
2. Else if `token` provided: validate JWT, extract `claims.sub` as `user_id`
3. If neither: return `400 Bad Request`

**Connection Management:**

- On connect: Logs `"WebSocket connected: <user_id>"`, adds entry to `UserConnMap`
- On disconnect: Removes entry from `UserConnMap`
- `UserConnMap`: `DashMap<String, Addr<MyWebSocket>>` (key: `user_id` string)

### 4.2 WebSocket Message Types

All WebSocket messages are JSON objects with a type discriminator:

#### 4.2.1 ChatMessageReceived

```json
{
  "ChatMessageReceived": {
    "message_id": "uuid",
    "conversation_id": "uuid",
    "sender_id": "uuid",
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
    "reply_to": {
      "message_id": "uuid",
      "preview_text": "Original message",
      "message_type": "text",
      "sender_id": "uuid",
      "sender_name": "Jane"
    },
    "is_forwarded": false,
    "created_at": "2024-01-01T12:00:00Z"
  }
}
```

#### 4.2.2 TypingIndicator

```json
{
  "TypingIndicator": {
    "conversation_id": "uuid",
    "user_id": "uuid",
    "user_name": "John",
    "is_typing": true
  }
}
```

#### 4.2.3 MessagesRead

```json
{
  "MessagesRead": {
    "conversation_id": "uuid",
    "message_ids": ["uuid1", "uuid2"],
    "read_by": "uuid",
    "timestamp": "2024-01-01T12:00:00Z"
  }
}
```

#### 4.2.4 ReactionAdded

```json
{
  "ReactionAdded": {
    "message_id": "uuid",
    "conversation_id": "uuid",
    "reaction": "❤️",
    "user_id": "uuid",
    "user_name": "John"
  }
}
```

#### 4.2.5 ReactionRemoved

```json
{
  "ReactionRemoved": {
    "message_id": "uuid",
    "conversation_id": "uuid",
    "reaction": "❤️",
    "user_id": "uuid"
  }
}
```

### 4.3 Notification Helper

**Function:** `send_chat_message_notification(user_map: &UserConnMap, recipient_id: &str, message: WsOutgoingMessage)`

**Behavior:**

1. Looks up `recipient_id` in `user_map`
2. If connection exists: serializes message to JSON, sends via `SendText`
3. Otherwise: logs that recipient is not connected, skips

**Where Called:**

- After sending any message (text, audio, file, reply, forward)
- After marking messages as read
- After adding/removing reactions
- After sending typing indicators

---

## 5. Backend – LiveKit Integration

### 5.1 Room Naming

- Each conversation has a LiveKit room name
- Format: `chat-<conversation_id>`
- Stored in `conversations.room_name` or computed deterministically

### 5.2 Token Generation

**Endpoint:** `GET /v1/chat/conversations/{conversation_id}/livekit-token`

**Process:**

1. Validates user is participant in conversation
2. Computes/looks up room name
3. Reads `LIVEKIT_API_KEY` and `LIVEKIT_API_SECRET` from env
4. Optionally reads TTL from `LIVEKIT_CHAT_TOKEN_TTL` or `LIVEKIT_ROOM_TTL_SECS`
5. Creates token with **VideoGrants**:
   - `room_join = true`
   - `room = <room_name>`
   - `can_publish_data = true` (for chat messages)
6. Returns: `{ token, room_name, server_url }`

**Response:**

```json
{
  "token": "eyJ...",
  "room_name": "chat-uuid",
  "server_url": "wss://kudicall-...livekit.cloud"
}
```

### 5.3 LiveKit Data Channel Messages

When connected to a LiveKit room, messages are sent/received via data channels:

**Outgoing (Publish):**

```json
{
  "type": "chat_message",
  "message": {
    "id": "uuid",
    "conversation_id": "uuid",
    "sender_id": "uuid",
    "message_text": "Hello!",
    "message_type": "text",
    ...
  }
}
```

**Incoming (Subscribe):**

- Listen for `RoomEvent.DataReceived`
- Parse JSON payload
- Extract message data
- Handle as `MessageDto`

**Other LiveKit Events:**

- `typing_indicator`: Real-time typing status
- `reaction_added`: Reaction updates
- `reaction_removed`: Reaction removals

### 5.4 Participant Presence

The system checks if a recipient is in a LiveKit room before sending:

- Uses `LiveKitTokenService::is_participant_in_room(room_name, user_id)`
- If present: sends via LiveKit data channel
- If not: falls back to WebSocket

---

## 6. Smart Message Delivery System

The chat system uses a **multi-channel delivery strategy** to ensure messages reach recipients via the fastest available method:

### 6.1 Delivery Priority

1. **LiveKit Data Channel** (if recipient is in room)

   - Lowest latency
   - Direct delivery within active conversation
   - Used when both participants are viewing the conversation

2. **WebSocket** (always sent)

   - Instant notification for online users
   - Works across all conversations
   - Fallback if LiveKit unavailable

3. **Firebase Push Notification** (always sent)
   - Offline delivery
   - Ensures message reaches user even when app is closed
   - Includes message preview and metadata

### 6.2 Implementation

**Function:** `smart_deliver_message()`

**Flow:**

1. **Check LiveKit:**

   - If conversation has `room_name`
   - Check if recipient is in room
   - If yes: send via LiveKit data channel
   - Log delivery method

2. **Send WebSocket:**

   - Always sends WebSocket notification
   - Works for all online users
   - Instant delivery

3. **Send Firebase:**
   - Always creates Firebase notification
   - For offline users
   - Includes message preview

**Result:** Messages are delivered via the fastest available channel while maintaining reliability through multiple fallbacks.

### 6.3 When Used

Smart delivery is used for:

- Reply messages (`send_reply_message`)
- Forwarded messages (`forward_message`)
- Regular messages (can be enhanced to use smart delivery)

---

## 7. Advanced Features

### 7.1 Reply Messages

**Purpose:** Allow users to reply to specific messages in a conversation

**Implementation:**

- **Endpoint:** `POST /v1/chat/messages/reply`
- **Request includes:**
  - `message_text`: The reply text
  - `reply_to_message_id`: UUID of message being replied to
  - `conversation_id`, `recipient_id`, or `store_id`

**Response:**

- `MessageDto` with `reply_to` field populated:
  ```json
  {
    "reply_to": {
      "message_id": "uuid",
      "preview_text": "Original message text",
      "message_type": "text",
      "sender_id": "uuid",
      "sender_name": "Original Sender"
    }
  }
  ```

**Frontend Display:**

- Show reply as nested/indented message
- Display preview of original message
- Link to original message (scroll to it)

**WebSocket Event:**

- `ChatMessageReceived` includes `reply_to` field
- Frontend can display reply UI immediately

### 7.2 Forward Messages

**Purpose:** Forward a message to one or more conversations

**Implementation:**

- **Endpoint:** `POST /v1/chat/messages/forward`
- **Request:**
  ```json
  {
    "message_id": "uuid",
    "target_conversation_ids": ["uuid1", "uuid2"]
  }
  ```
- Creates a copy of the message in each target conversation
- Sets `is_forwarded: true` on forwarded messages
- Preserves original message content and metadata

**Response:**

- Returns array of `MessageDto[]` (one per target conversation)
- Each message has `is_forwarded: true`

**Frontend Display:**

- Show "Forwarded" indicator
- Display original message content
- Optionally show original sender info

**Delivery:**

- Uses smart delivery for each forwarded message
- Recipients receive via LiveKit/WebSocket/Firebase

### 7.3 Typing Indicators

**Purpose:** Show real-time typing status to other participant

**Implementation:**

- **Endpoint:** `POST /v1/chat/conversations/{conversation_id}/typing`
- **Request:**
  ```json
  {
    "is_typing": true
  }
  ```

**Delivery:**

1. **LiveKit** (if room active): Sends via data channel
2. **WebSocket** (always): Sends as fallback

**Frontend Behavior:**

- Send `is_typing: true` when user starts typing
- Send `is_typing: false` when user stops typing (after delay)
- Display typing indicator in UI (e.g., "John is typing...")
- Auto-clear after timeout (e.g., 3 seconds)

**WebSocket Event:**

```json
{
  "TypingIndicator": {
    "conversation_id": "uuid",
    "user_id": "uuid",
    "user_name": "John",
    "is_typing": true
  }
}
```

### 7.4 Message Reactions

**Purpose:** Allow users to react to messages with emojis

#### 7.4.1 Add Reaction

- **Endpoint:** `POST /v1/chat/messages/{message_id}/reactions`
- **Request:**
  ```json
  {
    "reaction": "❤️"
  }
  ```
- Supports any emoji (e.g., `"❤️"`, `"👍"`, `"😂"`, `"🔥"`)
- Returns: `ReactionDto` with user info
- Sends `ReactionAdded` WebSocket event

#### 7.4.2 Remove Reaction

- **Endpoint:** `DELETE /v1/chat/messages/{message_id}/reactions`
- **Request:**
  ```json
  {
    "reaction": "❤️"
  }
  ```
- Removes specific reaction
- Sends `ReactionRemoved` WebSocket event

#### 7.4.3 Get Reactions

- **Endpoint:** `GET /v1/chat/messages/{message_id}/reactions`
- Returns: `ReactionSummary[]` grouped by emoji:
  ```json
  [
    {
      "reaction": "❤️",
      "count": 3,
      "user_ids": ["uuid1", "uuid2", "uuid3"]
    }
  ]
  ```

**Frontend Display:**

- Show reactions below/on message
- Display emoji with count
- Allow users to add/remove reactions
- Show who reacted (on hover/long-press)

**WebSocket Events:**

- `ReactionAdded`: When someone adds a reaction
- `ReactionRemoved`: When someone removes a reaction

### 7.5 Read Receipts

**Purpose:** Show when messages have been read

**Implementation:**

- **Endpoint:** `POST /v1/chat/conversations/{conversation_id}/read`
- **Request (optional):**
  ```json
  {
    "message_ids": ["uuid1", "uuid2"]
  }
  ```
- If `message_ids` empty/not provided: marks all unread messages as read
- Updates `read_at` timestamp in database
- Sends `MessagesRead` WebSocket notification to message senders

**Frontend Behavior:**

- Call endpoint when conversation is opened
- Call endpoint when messages are viewed
- Display read indicators (e.g., double checkmarks)
- Show read timestamps

**WebSocket Event:**

```json
{
  "MessagesRead": {
    "conversation_id": "uuid",
    "message_ids": ["uuid1", "uuid2"],
    "read_by": "uuid",
    "timestamp": "2024-01-01T12:00:00Z"
  }
}
```

---

## 8. Frontend Integration

### 8.1 Types (DTOs)

**ConversationDto:**

```typescript
{
  id: string;
  other_participant_id: string;
  other_participant_name?: string;
  other_participant_full_name?: string;
  other_participant_profile_image_url?: string; // Full Cloudflare URL
  store_name?: string;
  store_logo_url?: string; // Full Cloudflare URL
  last_message_preview?: string;
  last_message_type: string;
  last_message_created_at?: string;
  unread_count: number;
  room_name?: string;
}
```

**MessageDto:**

```typescript
{
  id: string;
  conversation_id: string;
  sender_id: string;
  message_text?: string; // Decrypted
  message_type: string;
  file_name?: string;
  file_url?: string; // Full Cloudflare URL
  file_size?: number;
  mime_type?: string;
  file_duration?: number;
  thumbnail_url?: string;
  reply_to?: {
    message_id: string;
    preview_text?: string;
    message_type: string;
    sender_id: string;
    sender_name?: string;
  };
  is_forwarded: boolean;
  read_at?: string;
  created_at: string;
  sender_name?: string;
  sender_full_name?: string;
  sender_profile_image_url?: string; // Full Cloudflare URL
}
```

### 8.2 API Client Functions

**Conversation Management:**

- `getConversations()` → `GET /v1/chat/conversations`
- `getConversation(id)` → `GET /v1/chat/conversations/{id}`
- `getMessages(conversationId, limit?, offset?)` → `GET /v1/chat/conversations/{id}/messages`
- `getConversationLivekitToken(conversationId)` → `GET /v1/chat/conversations/{id}/livekit-token`

**Message Sending:**

- `sendMessage(request)` → `POST /v1/chat/messages`
- `sendAudioMessage(request)` → `POST /v1/chat/messages/audio`
- `sendFileMessage(request)` → `POST /v1/chat/messages/file`
- `sendReplyMessage(request)` → `POST /v1/chat/messages/reply`
- `forwardMessage(request)` → `POST /v1/chat/messages/forward`

**File Upload:**

- `uploadChatFile(file)` → `POST /v1/chat/upload/file` (multipart)
- `uploadChatAudio(audio)` → `POST /v1/chat/upload/audio` (multipart)

**Read Receipts:**

- `markMessagesRead(conversationId, messageIds?)` → `POST /v1/chat/conversations/{id}/read`

**Typing Indicators:**

- `sendTypingIndicator(conversationId, isTyping)` → `POST /v1/chat/conversations/{id}/typing`

**Reactions:**

- `addReaction(messageId, reaction)` → `POST /v1/chat/messages/{id}/reactions`
- `removeReaction(messageId, reaction)` → `DELETE /v1/chat/messages/{id}/reactions`
- `getMessageReactions(messageId)` → `GET /v1/chat/messages/{id}/reactions`

### 8.3 WebSocket Integration

**Connection:**

```typescript
const ws = new WebSocket(`${WS_URL}/v1/ws?token=${jwtToken}`);
```

**Message Handling:**

```typescript
ws.onmessage = (event) => {
  const data = JSON.parse(event.data);

  if (data.ChatMessageReceived) {
    handleNewMessage(data.ChatMessageReceived);
  } else if (data.TypingIndicator) {
    handleTypingIndicator(data.TypingIndicator);
  } else if (data.MessagesRead) {
    handleReadReceipt(data.MessagesRead);
  } else if (data.ReactionAdded) {
    handleReactionAdded(data.ReactionAdded);
  } else if (data.ReactionRemoved) {
    handleReactionRemoved(data.ReactionRemoved);
  }
};
```

### 8.4 LiveKit Integration

**Connection:**

```typescript
// 1. Get token
const { token, room_name, server_url } = await getConversationLivekitToken(
  conversationId
);

// 2. Connect to room
const room = new Room();
await room.connect(server_url, token);

// 3. Subscribe to data messages
room.on(RoomEvent.DataReceived, (data: DataPacket) => {
  const message = JSON.parse(new TextDecoder().decode(data.payload));
  if (message.type === "chat_message") {
    handleNewMessage(message.message);
  } else if (message.type === "typing_indicator") {
    handleTypingIndicator(message.data);
  }
});

// 4. Publish messages
const encoder = new TextEncoder();
const payload = encoder.encode(
  JSON.stringify({
    type: "chat_message",
    message: messageDto,
  })
);
await room.localParticipant?.publishData(payload, DataPacket_Kind.RELIABLE);
```

### 8.5 Chat Container Pattern

**State Management:**

```typescript
const [conversations, setConversations] = useState<ConversationDto[]>([]);
const [selectedConversation, setSelectedConversation] = useState<string | null>(
  null
);
const [messages, setMessages] = useState<Record<string, MessageDto[]>>({});
const [typingUsers, setTypingUsers] = useState<Record<string, Set<string>>>({});
```

**Message Handling:**

```typescript
const handleNewMessage = (message: MessageDto) => {
  if (message.conversation_id === selectedConversation) {
    // Add to current conversation messages
    setMessages((prev) => ({
      ...prev,
      [message.conversation_id]: [
        ...(prev[message.conversation_id] || []),
        message,
      ],
    }));
  } else {
    // Update conversation list
    updateConversationPreview(message);
    incrementUnreadCount(message.conversation_id);
  }
};
```

**Typing Indicator Handling:**

```typescript
const handleTypingIndicator = (data: TypingIndicator) => {
  if (data.is_typing) {
    setTypingUsers((prev) => ({
      ...prev,
      [data.conversation_id]: new Set([
        ...(prev[data.conversation_id] || []),
        data.user_id,
      ]),
    }));
    // Auto-clear after 3 seconds
    setTimeout(() => {
      setTypingUsers((prev) => {
        const updated = { ...prev };
        const users = updated[data.conversation_id];
        if (users) {
          users.delete(data.user_id);
          if (users.size === 0) delete updated[data.conversation_id];
        }
        return updated;
      });
    }, 3000);
  } else {
    setTypingUsers((prev) => {
      const updated = { ...prev };
      const users = updated[data.conversation_id];
      if (users) users.delete(data.user_id);
      return updated;
    });
  }
};
```

---

## 9. Message Lifecycle

### 9.1 Sender's Perspective

1. **User sends message:**

   - Types text, selects file, or records audio
   - For files/audio: upload first, get `file_url`
   - Click "Send"

2. **Frontend sends HTTP request:**

   - `POST /v1/chat/messages` (or `/messages/audio`, `/messages/file`, `/messages/reply`)
   - Includes `message_text` or `file_url` + metadata
   - Includes `recipient_id` OR `store_id`

3. **Backend processes:**

   - Auto-resolves `store_id` to owner if needed
   - Encrypts text (if text message)
   - Saves to database
   - Returns `MessageDto`

4. **Frontend receives response:**

   - Immediately adds message to UI (optimistic update)
   - Updates conversation list
   - If LiveKit connected: publishes via data channel

5. **Backend delivers:**
   - Sends WebSocket notification to recipient
   - Sends Firebase notification
   - If recipient in LiveKit room: sends via data channel

### 9.2 Recipient's Perspective

1. **WebSocket receives notification:**

   - `ChatMessageReceived` event arrives
   - Frontend parses and converts to `MessageDto`

2. **Frontend handles message:**

   - If conversation is open: adds to messages list
   - If conversation not open: updates conversation preview, increments unread count

3. **User opens conversation:**

   - Calls `GET /v1/chat/conversations/{id}/messages`
   - Loads message history
   - Calls `POST /v1/chat/conversations/{id}/read` to mark as read

4. **Read receipt sent:**
   - Backend updates `read_at` timestamps
   - Sends `MessagesRead` WebSocket event to sender
   - Sender's UI updates read indicators

### 9.3 Reply Flow

1. **User selects message to reply:**

   - Long-press or click reply button
   - Frontend stores `reply_to_message_id`

2. **User types reply:**

   - Types message text
   - Sends `POST /v1/chat/messages/reply`
   - Includes `reply_to_message_id`

3. **Backend creates reply:**

   - Fetches original message
   - Creates new message with reply metadata
   - Returns `MessageDto` with `reply_to` field

4. **Recipient sees reply:**
   - Receives via WebSocket/LiveKit
   - UI displays reply with original message preview

### 9.4 Forward Flow

1. **User selects message to forward:**

   - Selects one or more messages
   - Chooses target conversations

2. **Frontend sends request:**

   - `POST /v1/chat/messages/forward`
   - Includes `message_id` and `target_conversation_ids[]`

3. **Backend forwards:**

   - Creates copy of message in each target conversation
   - Sets `is_forwarded: true`
   - Returns array of `MessageDto[]`

4. **Recipients receive:**
   - Each recipient gets forwarded message via smart delivery
   - UI shows "Forwarded" indicator

---

## 10. Integration Guide

### 10.1 Adding Chat to a New Frontend Client

#### Step 1: Authentication

- Obtain `userId` (UUID) from auth flow
- Obtain `jwtToken` for API calls and WebSocket

#### Step 2: HTTP Integration

Implement API client functions:

- Conversation management (list, get, messages)
- Message sending (text, audio, file, reply, forward)
- File upload (file, audio)
- Read receipts
- Typing indicators
- Reactions

#### Step 3: WebSocket Integration

- Connect to `${WS_URL}/v1/ws?token=${jwtToken}`
- Parse incoming messages
- Handle: `ChatMessageReceived`, `TypingIndicator`, `MessagesRead`, `ReactionAdded`, `ReactionRemoved`
- Update UI based on events

#### Step 4: LiveKit Integration (Optional but Recommended)

- For each open conversation:
  - Get LiveKit token
  - Connect to room
  - Subscribe to data messages
  - Publish messages via data channel

#### Step 5: UI Implementation

- Conversation list with unread counts
- Message list for selected conversation
- Message input (text, file, audio, reply)
- Typing indicators
- Reaction UI
- Read receipts

### 10.2 Adding New Message Types

1. **Backend:**

   - Extend `MessageType` enum
   - Update database schema if needed
   - Update `MessageDto` to include new fields
   - Update `WsOutgoingMessage::ChatMessageReceived`

2. **Frontend:**
   - Update `MessageDto` type
   - Update `useChatWebSocket` normalization
   - Add UI rendering for new type

### 10.3 Debugging Checklist

**Messages not appearing:**

- ✅ Check HTTP response (200 OK, valid `MessageDto`)
- ✅ Check WebSocket connection (connected, receiving messages)
- ✅ Check LiveKit connection (if using)
- ✅ Check recipient `user_id` matches WebSocket `user_id`
- ✅ Check backend logs for delivery attempts

**Typing indicators not working:**

- ✅ Check WebSocket connection
- ✅ Check LiveKit room connection (if using)
- ✅ Verify `conversation_id` matches
- ✅ Check frontend sends `is_typing: false` when user stops typing

**Reactions not updating:**

- ✅ Check HTTP response (200 OK)
- ✅ Check WebSocket events (`ReactionAdded`, `ReactionRemoved`)
- ✅ Verify `message_id` matches
- ✅ Check frontend state updates

**Read receipts not working:**

- ✅ Check `POST /v1/chat/conversations/{id}/read` returns success
- ✅ Check WebSocket `MessagesRead` event
- ✅ Verify `message_ids` are correct
- ✅ Check frontend updates read indicators

---

## 11. Image URL Construction

All image URLs in the chat system are constructed as **full Cloudflare URLs**:

**Format:** `{CLOUDFLARE_DELIVERY_URL}/{image_id}/public`

**Used in:**

- `ConversationDto.other_participant_profile_image_url` - Profile picture
- `ConversationDto.store_logo_url` - Store logo
- `MessageDto.sender_profile_image_url` - Sender profile picture
- `MessageDto.file_url` - Uploaded file URLs (images, videos)
- `MessageDto.thumbnail_url` - Thumbnails

**Backend Implementation:**

- `ChatService::get_image_url()` helper constructs URLs
- Uses `Config::from_env().cloudflare.delivery_url`
- URLs are ready-to-use by frontend (no additional transformation needed)

**Configuration:**

- Delivery URL set via `CLOUDFLARE_DELIVERY_URL` environment variable
- Default: `https://imagedelivery.net/Cqu-eMglnJ-Y8eiFxgQPgQ` (if not set)

**Frontend:**

- Can use image URLs directly from DTOs
- No need for additional URL transformation
- URLs are CDN-optimized and cached

---

## 12. Summary

### 12.1 Architecture Highlights

- **HTTP API:** Single source of truth, handles all persistence
- **WebSocket:** Global notifications for all conversations
- **LiveKit:** Low-latency delivery for active conversations
- **Smart Delivery:** Multi-channel delivery (LiveKit → WebSocket → Firebase)
- **Store Chat:** Auto-resolution of `store_id` to owner's `user_id`

### 12.2 Key Features

✅ **Message Types:** Text, Audio, Images, Videos, Files, Documents  
✅ **Reply Messages:** Reply to specific messages with preview  
✅ **Forward Messages:** Forward to multiple conversations  
✅ **Typing Indicators:** Real-time typing status  
✅ **Message Reactions:** Emoji reactions with counts  
✅ **Read Receipts:** Track when messages are read  
✅ **File Upload:** Separate upload endpoints (file, audio)  
✅ **Store Chat:** Chat with stores using `store_id`  
✅ **Encryption:** End-to-end encryption for text messages  
✅ **Image URLs:** Full Cloudflare URLs ready to use

### 12.3 Frontend Integration

- **DTOs:** Work with `ConversationDto` and `MessageDto`
- **WebSocket:** One global connection for all conversations
- **LiveKit:** One connection per active conversation
- **State Management:** Maintain conversations list and messages per conversation
- **Real-time Updates:** Handle WebSocket and LiveKit events

### 12.4 Best Practices

1. **Always upload files first** before sending file/audio messages
2. **Use smart delivery** for optimal message delivery
3. **Handle WebSocket reconnection** with exponential backoff
4. **Deduplicate messages** by `message_id` (may arrive via multiple channels)
5. **Mark messages as read** when conversation is opened
6. **Send typing indicators** with debouncing (send `false` after user stops typing)
7. **Use LiveKit** for active conversations (lowest latency)
8. **Handle offline scenarios** (Firebase notifications ensure delivery)

---

## Appendix: Complete API Reference

### Endpoints Summary

| Method | Endpoint                                    | Description           |
| ------ | ------------------------------------------- | --------------------- |
| GET    | `/v1/chat/conversations`                    | List conversations    |
| GET    | `/v1/chat/conversations/{id}`               | Get conversation      |
| GET    | `/v1/chat/conversations/{id}/messages`      | List messages         |
| GET    | `/v1/chat/conversations/{id}/livekit-token` | Get LiveKit token     |
| POST   | `/v1/chat/messages`                         | Send text message     |
| POST   | `/v1/chat/messages/audio`                   | Send audio message    |
| POST   | `/v1/chat/messages/file`                    | Send file message     |
| POST   | `/v1/chat/messages/reply`                   | Send reply message    |
| POST   | `/v1/chat/messages/forward`                 | Forward message       |
| POST   | `/v1/chat/upload/file`                      | Upload file           |
| POST   | `/v1/chat/upload/audio`                     | Upload audio          |
| POST   | `/v1/chat/conversations/{id}/read`          | Mark as read          |
| POST   | `/v1/chat/conversations/{id}/typing`        | Send typing indicator |
| POST   | `/v1/chat/messages/{id}/reactions`          | Add reaction          |
| DELETE | `/v1/chat/messages/{id}/reactions`          | Remove reaction       |
| GET    | `/v1/chat/messages/{id}/reactions`          | Get reactions         |

### WebSocket Events Summary

| Event                 | Description                   |
| --------------------- | ----------------------------- |
| `ChatMessageReceived` | New message received          |
| `TypingIndicator`     | User typing status            |
| `MessagesRead`        | Messages marked as read       |
| `ReactionAdded`       | Reaction added to message     |
| `ReactionRemoved`     | Reaction removed from message |

---

**Document Version:** 2.0  
**Last Updated:** 2024  
**Maintained by:** KudiCall Backend Team
/**
 * LiveKit Configuration
 * 
 * LiveKit server URL for connecting to LiveKit rooms.
 * This is used for both voice/video calls and chat data channels.
 * 
 * Note: The API_KEY and API_SECRET are backend-only credentials
 * used to generate tokens. They should NOT be in the frontend.
 */

// LiveKit WebSocket server URL
// Format: wss://your-domain.com/livekit or wss://your-domain.com/li
export const LIVEKIT_SERVER_URL = "wss://kudicall-qdosiyce.livekit.cloud";

// Room TTL (Time To Live) in seconds - used by backend for token generation
// Default: 31536000 (1 year)
export const LIVEKIT_ROOM_TTL_SECS = 31536000;


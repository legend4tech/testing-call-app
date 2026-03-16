# Firebase Cloud Messaging (FCM) Integration Guide

This document provides a comprehensive guide for integrating Firebase Cloud Messaging (FCM) push notifications in the frontend application.

## Table of Contents

1. [Overview](#overview)
2. [Backend Configuration](#backend-configuration)
3. [Device Token Registration](#device-token-registration)
4. [Notification Types](#notification-types)
5. [API Endpoints](#api-endpoints)
6. [Notification Payload Structure](#notification-payload-structure)
7. [Frontend Integration Steps](#frontend-integration-steps)
8. [Handling Notifications](#handling-notifications)
9. [Error Handling](#error-handling)
10. [Best Practices](#best-practices)

## Overview

The backend uses Firebase Cloud Messaging (FCM) to send push notifications to user devices. When a notification is created in the system, it is:

1. **Persisted** to PostgreSQL database
2. **Cached** in Redis for fast retrieval
3. **Sent** as a push notification via FCM to the user's registered device

The notification system supports multiple notification types including wallet transactions, team invitations, store updates, chat messages, and more.

### Chat Message Notifications

When a user receives a chat message (text, audio, image, video, or file), the system automatically:

1. **Saves the message** to the database
2. **Sends a WebSocket notification** (if recipient is online)
3. **Creates a Firebase push notification** (always, if device token is registered)

The notification is created automatically by the backend when any chat message is sent. No additional API calls are needed.

## Backend Configuration

The backend supports multiple authentication methods for Firebase Cloud Messaging:

### Option 1: Service Account JSON (Recommended)

This is the most secure and modern method. The backend will automatically generate OAuth tokens from your service account.

1. Download your Firebase service account JSON file:
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Select your project
   - Navigate to **Project Settings** → **Service Accounts**
   - Click **Generate New Private Key** and download the JSON file
   - Save it in your project root (e.g., `oncall-27575-firebase-adminsdk-ob2nd-cdf20a0a4d.json`)

2. Set the environment variable:

```bash
FIREBASE_SERVICE_ACCOUNT_PATH=oncall-27575-firebase-adminsdk-ob2nd-cdf20a0a4d.json
```

The backend will automatically:
- Load the service account JSON file
- Extract the project ID from the file
- Generate OAuth access tokens using JWT signing
- Cache and automatically refresh tokens when they expire

**Note:** The service account JSON file is automatically added to `.gitignore` to prevent committing sensitive credentials.

### Option 2: Legacy Server Key (Simpler, but may be deprecated)

```bash
FIREBASE_SERVER_KEY=your_firebase_server_key
FIREBASE_PROJECT_ID=your_firebase_project_id
```

To get these credentials:
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project (or create a new one)
3. Navigate to **Project Settings** → **Cloud Messaging**
4. Copy the **Server key** (this is your `FIREBASE_SERVER_KEY`)
5. Copy the **Project ID** (this is your `FIREBASE_PROJECT_ID`)

### Option 3: Manual OAuth Access Token

If you have an OAuth access token (e.g., from a service account script):

```bash
FIREBASE_ACCESS_TOKEN=ya29.c.b0Aaek...
FIREBASE_PROJECT_ID=your_firebase_project_id
```

**Note:** Access tokens expire (typically after 1 hour), so you'll need to refresh them manually.

### Automatic Detection

If you place a Firebase service account JSON file (with pattern `*-firebase-adminsdk-*.json`) in your project root, the backend will automatically detect and use it, even without setting `FIREBASE_SERVICE_ACCOUNT_PATH`.

**Note:** If Firebase credentials are not configured, the backend will log warnings but continue to function. Notifications will be saved to the database but not sent as push notifications.

## Device Token Registration

Before users can receive push notifications, their device token must be registered with the backend.

### Endpoint: Update Device Token

**POST** `/v1/users/device-token` (backwards compatible)

**Authentication:** Required (Bearer token)

**Request Body:**

```json
{
  "device_token": "fcm_device_token_here"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Device token updated successfully",
  "data": null
}
```

**Error Responses:**

- `400 Bad Request`: Device token cannot be empty
- `401 Unauthorized`: Authentication required

**Note:** Both endpoints are available for backwards compatibility. Use `PUT /v1/user/device-token` for new implementations.

### When to Register Device Token

The frontend should register the device token:

1. **On app launch** (after user authentication)
2. **After user login**
3. **When the token is refreshed** (FCM tokens can be refreshed periodically)
4. **When the app is reinstalled** (new token is generated)

### Example: Registering Device Token

```javascript
// React Native example
import messaging from "@react-native-firebase/messaging";

async function registerDeviceToken(userToken) {
  try {
    // Request permission (iOS)
    const authStatus = await messaging().requestPermission();
    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;

    if (enabled) {
      // Get FCM token
      const fcmToken = await messaging().getToken();

      // Register with backend
      const response = await fetch(
        "https://api.example.com/v1/user/device-token",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${userToken}`,
          },
          body: JSON.stringify({
            device_token: fcmToken,
          }),
        }
      );

      const result = await response.json();
      console.log("Device token registered:", result);
    }
  } catch (error) {
    console.error("Error registering device token:", error);
  }
}
```

## Notification Types

The backend supports the following notification types:

| Type                       | Description                             |
| -------------------------- | --------------------------------------- |
| `TEAM_INVITE`              | User is invited to join a team          |
| `ROLE_CHANGE`              | User's role has been changed            |
| `PERMISSION_CHANGE`        | User's permissions have been updated    |
| `STORE_CLONED`             | A store has been cloned                 |
| `MEMBER_REMOVED`           | User has been removed from a team/store |
| `STORE_UPDATE`             | Store information has been updated      |
| `SYSTEM_ALERT`             | System-wide alert or announcement       |
| `WALLET_DEPOSIT`           | Money has been deposited to wallet      |
| `WALLET_WITHDRAWAL`        | Money has been withdrawn from wallet    |
| `WALLET_TRANSFER_SENT`     | User sent money to another user         |
| `WALLET_TRANSFER_RECEIVED` | User received money from another user   |
| `WALLET_LOW_BALANCE`       | Wallet balance is below threshold       |
| `CHAT_MESSAGE`             | User received a new chat message        |
| `INCOMING_CALL`            | User received an incoming call          |

## API Endpoints

### Get Notifications

**GET** `/v1/notifications`

**Authentication:** Required (Bearer token)

**Query Parameters:**

| Parameter           | Type               | Description                 | Default    |
| ------------------- | ------------------ | --------------------------- | ---------- |
| `store_id`          | UUID (optional)    | Filter by store ID          | All stores |
| `notification_type` | String (optional)  | Filter by notification type | All types  |
| `is_read`           | Boolean (optional) | Filter by read status       | All        |
| `page`              | Integer (optional) | Page number                 | 1          |
| `limit`             | Integer (optional) | Items per page (max 100)    | 50         |

**Example Request:**

```
GET /v1/notifications?page=1&limit=20&is_read=false
```

**Response:**

```json
{
  "success": true,
  "message": "Notifications retrieved successfully",
  "data": {
    "notifications": [
      {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "user_id": "550e8400-e29b-41d4-a716-446655440001",
        "store_id": "550e8400-e29b-41d4-a716-446655440002",
        "store_name": "My Store",
        "notification_type": "WALLET_DEPOSIT",
        "title": "Deposit Received",
        "message": "You received ₦1,000.00",
        "metadata": {
          "amount": 100000,
          "transaction_id": "txn_123"
        },
        "is_read": false,
        "read_at": null,
        "created_at": "2024-01-15T10:30:00Z"
      }
    ],
    "total_count": 25,
    "unread_count": 5
  }
}
```

### Mark Notification as Read

**PATCH** `/v1/notifications/{notification_id}/read`

**Authentication:** Required (Bearer token)

**Response:**

```json
{
  "success": true,
  "message": "Notification marked as read",
  "data": null
}
```

## Notification Payload Structure

When a push notification is sent via FCM, it includes both a notification payload (for display) and a data payload (for app logic).

### FCM Notification Payload

```json
{
  "notification": {
    "title": "Deposit Received",
    "body": "You received ₦1,000.00",
    "sound": "default"
  },
  "data": {
    "notification_id": "550e8400-e29b-41d4-a716-446655440000",
    "type": "WALLET_DEPOSIT",
    "store_id": "550e8400-e29b-41d4-a716-446655440002",
    "title": "Deposit Received",
    "message": "You received ₦1,000.00"
  },
  "priority": "high"
}
```

### Data Payload Fields

| Field             | Type                    | Description                                                |
| ----------------- | ----------------------- | ---------------------------------------------------------- |
| `notification_id` | String (UUID)           | Unique notification ID                                     |
| `type`            | String                  | Notification type (e.g., "WALLET_DEPOSIT", "CHAT_MESSAGE") |
| `store_id`        | String (UUID, optional) | Associated store ID                                        |
| `title`           | String                  | Notification title                                         |
| `message`         | String                  | Notification message                                       |

### Chat Message Notification Payload

When a chat message is received, the notification includes additional metadata in the database record (accessible via the notifications API):

```json
{
  "notification": {
    "title": "John Doe",
    "body": "Hello, how are you?",
    "sound": "default"
  },
  "data": {
    "notification_id": "550e8400-e29b-41d4-a716-446655440000",
    "type": "CHAT_MESSAGE",
    "title": "John Doe",
    "message": "Hello, how are you?"
  }
}
```

**Chat Message Metadata** (retrieved from notifications API):

```json
{
  "metadata": {
    "conversation_id": "550e8400-e29b-41d4-a716-446655440001",
    "message_id": "550e8400-e29b-41d4-a716-446655440002",
    "message_type": "text",
    "sender_name": "John",
    "sender_full_name": "John Doe",
    "message_preview": "Hello, how are you?"
  }
}
```

**Message Type Values:**

- `"text"` - Text message (shows message preview)
- `"audio"` - Audio message (shows "sent an audio message")
- `"image"` - Image message (shows "sent an image")
- `"video"` - Video message (shows "sent a video")
- `"file"` or `"document"` - File message (shows "sent a file")

## Frontend Integration Steps

### 1. Install Firebase SDK

**React Native:**

```bash
npm install @react-native-firebase/app @react-native-firebase/messaging
```

**Web (JavaScript):**

```bash
npm install firebase
```

### 2. Initialize Firebase

**React Native:**

```javascript
import messaging from "@react-native-firebase/messaging";

// Request permission (iOS)
async function requestUserPermission() {
  const authStatus = await messaging().requestPermission();
  const enabled =
    authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
    authStatus === messaging.AuthorizationStatus.PROVISIONAL;

  if (enabled) {
    console.log("Authorization status:", authStatus);
  }
}
```

**Web:**

```javascript
import { initializeApp } from "firebase/app";
import { getMessaging, getToken } from "firebase/messaging";

const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-auth-domain",
  projectId: "your-project-id",
  // ... other config
};

const app = initializeApp(firebaseConfig);
const messaging = getMessaging(app);
```

### 3. Register Device Token

Register the device token with the backend after user authentication:

```javascript
async function registerToken(userAuthToken) {
  try {
    // Get FCM token
    const fcmToken = await messaging().getToken();

    // Register with backend
    await fetch("https://api.example.com/v1/user/device-token", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${userAuthToken}`,
      },
      body: JSON.stringify({ device_token: fcmToken }),
    });
  } catch (error) {
    console.error("Token registration failed:", error);
  }
}
```

### 4. Handle Foreground Notifications

**React Native:**

```javascript
import messaging from "@react-native-firebase/messaging";

// Handle notifications when app is in foreground
messaging().onMessage(async (remoteMessage) => {
  console.log("Foreground notification:", remoteMessage);

  // Show local notification or update UI
  // You can use a library like react-native-push-notification
  // or show an in-app notification
});
```

**Web:**

```javascript
import { onMessage } from "firebase/messaging";

onMessage(messaging, (payload) => {
  console.log("Foreground notification:", payload);
  // Show notification using browser Notification API
  if (Notification.permission === "granted") {
    new Notification(payload.notification.title, {
      body: payload.notification.body,
      icon: "/icon.png",
    });
  }
});
```

### 5. Handle Background Notifications

**React Native:**

Create a background message handler:

```javascript
// index.js or App.js
import messaging from "@react-native-firebase/messaging";

messaging().setBackgroundMessageHandler(async (remoteMessage) => {
  console.log("Background notification:", remoteMessage);
  // Handle background notification
  // Note: You cannot show UI here, but you can update local storage
});
```

Handle notification tap when app is opened from background:

```javascript
import messaging from "@react-native-firebase/messaging";

// Check if app was opened from a notification
messaging()
  .getInitialNotification()
  .then((remoteMessage) => {
    if (remoteMessage) {
      console.log("App opened from notification:", remoteMessage);
      // Navigate to relevant screen based on notification data
      handleNotificationNavigation(remoteMessage.data);
    }
  });

// Handle notification tap when app is in background
messaging().onNotificationOpenedApp((remoteMessage) => {
  console.log("Notification opened app:", remoteMessage);
  handleNotificationNavigation(remoteMessage.data);
});
```

**Web:**

Service Worker registration (for background notifications):

```javascript
// firebase-messaging-sw.js
importScripts("https://www.gstatic.com/firebasejs/9.0.0/firebase-app.js");
importScripts("https://www.gstatic.com/firebasejs/9.0.0/firebase-messaging.js");

firebase.initializeApp({
  // Your Firebase config
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log("Background notification:", payload);
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: "/icon.png",
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
```

### 6. Handle Token Refresh

FCM tokens can be refreshed periodically. Listen for token refresh events:

```javascript
// React Native
messaging().onTokenRefresh(async (token) => {
  console.log("FCM token refreshed:", token);
  // Re-register with backend
  await registerToken(userAuthToken);
});

// Web
onTokenRefresh(messaging, async () => {
  const token = await getToken(messaging);
  console.log("FCM token refreshed:", token);
  await registerToken(userAuthToken);
});
```

## Handling Notifications

### Navigation Based on Notification Type

```javascript
function handleNotificationNavigation(data) {
  const { type, notification_id, store_id } = data;

  switch (type) {
    case "WALLET_DEPOSIT":
    case "WALLET_WITHDRAWAL":
    case "WALLET_TRANSFER_SENT":
    case "WALLET_TRANSFER_RECEIVED":
      // Navigate to wallet/transactions screen
      navigation.navigate("Wallet", { transactionId: data.transaction_id });
      break;

    case "TEAM_INVITE":
      // Navigate to team invitations screen
      navigation.navigate("TeamInvitations");
      break;

    case "STORE_UPDATE":
      // Navigate to store details
      if (store_id) {
        navigation.navigate("StoreDetails", { storeId: store_id });
      }
      break;

    case "CHAT_MESSAGE":
      // Navigate to chat conversation
      // The conversation_id is in the notification metadata
      // You'll need to fetch the full notification to get metadata
      navigation.navigate("Chat", {
        conversationId: data.conversation_id || data.metadata?.conversation_id,
      });
      break;

    default:
      // Navigate to notifications list
      navigation.navigate("Notifications");
  }
}
```

### Marking Notifications as Read

When a user taps on a notification, mark it as read:

```javascript
async function markNotificationAsRead(notificationId, userToken) {
  try {
    const response = await fetch(
      `https://api.example.com/v1/notifications/${notificationId}/read`,
      {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${userToken}`,
        },
      }
    );

    const result = await response.json();
    console.log("Notification marked as read:", result);
  } catch (error) {
    console.error("Error marking notification as read:", error);
  }
}
```

## Error Handling

### Common FCM Errors

The backend handles the following FCM errors gracefully:

- **InvalidRegistration**: Device token is invalid (token will be logged but notification creation won't fail)
- **NotRegistered**: Device is no longer registered (token will be logged but notification creation won't fail)
- **MissingRegistration**: Device token is missing (notification will be saved but not sent)

### Frontend Error Handling

```javascript
async function registerDeviceToken(userToken) {
  try {
    const fcmToken = await messaging().getToken();

    if (!fcmToken) {
      console.warn("FCM token not available");
      return;
    }

    const response = await fetch(
      "https://api.example.com/v1/user/device-token",
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${userToken}`,
        },
        body: JSON.stringify({ device_token: fcmToken }),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Failed to register device token");
    }

    const result = await response.json();
    console.log("Device token registered successfully");
  } catch (error) {
    console.error("Error registering device token:", error);
    // Retry logic can be implemented here
  }
}
```

## Best Practices

### 1. Token Management

- **Always register the token after user authentication**
- **Listen for token refresh events** and update the backend
- **Handle token registration failures gracefully** with retry logic
- **Clear the token when user logs out** (optional, but recommended)

### 2. Permission Handling

- **Request notification permission at appropriate times** (not immediately on app launch)
- **Explain why notifications are needed** before requesting permission
- **Handle permission denial gracefully** (don't break the app)

### 3. Notification Display

- **Show notifications even when app is in foreground** (for consistency)
- **Use local notifications for foreground messages** (FCM doesn't show notifications when app is active)
- **Group related notifications** to avoid notification spam
- **Clear notifications when user reads them** in the app

### 4. Data Handling

- **Always validate notification data** before using it
- **Handle missing or invalid data gracefully**
- **Navigate to appropriate screens** based on notification type
- **Update local state** when notifications are received

### 5. Performance

- **Don't fetch all notifications on every notification received**
- **Use pagination** when fetching notification lists
- **Cache notifications locally** for offline access
- **Implement pull-to-refresh** for notification lists

### 6. Security

- **Never expose Firebase credentials** in frontend code
- **Validate notification data** before taking actions
- **Use HTTPS** for all API calls
- **Store device tokens securely** (backend handles this)

## Example: Complete Integration

Here's a complete example for React Native:

```javascript
import React, { useEffect } from "react";
import messaging from "@react-native-firebase/messaging";
import { NavigationContainer } from "@react-navigation/native";

function App() {
  useEffect(() => {
    // Request permission
    requestPermission();

    // Register device token
    registerDeviceToken();

    // Handle foreground notifications
    const unsubscribe = messaging().onMessage(async (remoteMessage) => {
      console.log("Foreground notification:", remoteMessage);
      // Show local notification or update UI
    });

    // Handle notification tap (background)
    messaging().onNotificationOpenedApp((remoteMessage) => {
      console.log("Notification opened app:", remoteMessage);
      handleNotificationNavigation(remoteMessage.data);
    });

    // Handle notification tap (quit state)
    messaging()
      .getInitialNotification()
      .then((remoteMessage) => {
        if (remoteMessage) {
          handleNotificationNavigation(remoteMessage.data);
        }
      });

    // Handle token refresh
    messaging().onTokenRefresh(async (token) => {
      await registerDeviceToken();
    });

    return unsubscribe;
  }, []);

  async function requestPermission() {
    const authStatus = await messaging().requestPermission();
    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;

    if (!enabled) {
      console.log("Notification permission denied");
    }
  }

  async function registerDeviceToken() {
    try {
      const userToken = await getAuthToken(); // Your auth token retrieval
      const fcmToken = await messaging().getToken();

      await fetch("https://api.example.com/v1/user/device-token", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${userToken}`,
        },
        body: JSON.stringify({ device_token: fcmToken }),
      });
    } catch (error) {
      console.error("Error registering device token:", error);
    }
  }

  function handleNotificationNavigation(data) {
    // Navigate based on notification type
    // Implementation depends on your navigation setup
  }

  return <NavigationContainer>{/* Your app components */}</NavigationContainer>;
}

export default App;
```

## Chat Message Notifications

### How Chat Notifications Work

When a chat message is sent:

1. **Message is saved** to the `messages` table
2. **WebSocket notification** is sent (if recipient is online via WebSocket)
3. **Firebase notification** is automatically created and sent (if recipient has a device token)

The notification includes:

- **Title**: Sender's name (or "New Message" if name unavailable)
- **Body**:
  - For text messages: Message preview (truncated to 100 characters)
  - For other types: "sent an audio message", "sent an image", etc.
- **Metadata**: Contains `conversation_id`, `message_id`, `message_type`, sender info, and message preview

### Handling Chat Message Notifications

```javascript
// When notification is received
messaging().onMessage(async (remoteMessage) => {
  if (remoteMessage.data.type === "CHAT_MESSAGE") {
    // Option 1: Navigate directly to conversation
    // You'll need to fetch the full notification to get conversation_id from metadata
    const notificationId = remoteMessage.data.notification_id;
    const fullNotification = await fetchNotification(notificationId);
    navigation.navigate("Chat", {
      conversationId: fullNotification.metadata.conversation_id,
    });

    // Option 2: Refresh chat list and show badge
    refreshChatList();
    updateUnreadBadge();
  }
});

// When notification is tapped (app in background/closed)
messaging().onNotificationOpenedApp((remoteMessage) => {
  if (remoteMessage.data.type === "CHAT_MESSAGE") {
    // Fetch full notification to get conversation_id
    handleChatNotificationNavigation(remoteMessage.data);
  }
});
```

### Chat Notification Metadata

When you fetch the full notification via the notifications API, the `metadata` field contains:

```json
{
  "conversation_id": "uuid",
  "message_id": "uuid",
  "message_type": "text|audio|image|video|file",
  "sender_name": "John",
  "sender_full_name": "John Doe",
  "message_preview": "Message text preview"
}
```

Use `conversation_id` to navigate to the specific chat conversation.

## Incoming Call Notifications

### How Call Notifications Work

When an incoming call is received:

1. **WebSocket notification** is sent (if recipient is connected)
2. **Firebase push notification** is automatically created and sent (always, if recipient has a device token)
3. **Deep links** are included in the notification for routing

The notification includes:
- **Title**: Caller's name (or "Incoming Call" if name unavailable)
- **Body**: "Incoming call" or "Incoming video call"
- **Action Buttons**: "Accept" and "End" buttons
- **Deep Links**: URLs for routing based on user action

### Call Notification Metadata

The notification metadata contains:

```json
{
  "caller_id": "uuid",
  "call_type": "audio|video",
  "channel_id": "uuid",
  "caller_name": "John",
  "caller_full_name": "John Doe",
  "caller_profile_image_url": "https://...",
  "call_request": "Optional request message",
  "store_id": "uuid (optional)",
  "accept_deep_link": "kudicall://call/accept/{channel_id}",
  "end_deep_link": "kudicall://call/end/{channel_id}",
  "default_deep_link": "kudicall://call/{channel_id}"
}
```

### Deep Link URLs

The notification includes three deep link URLs:

1. **Accept Deep Link**: `kudicall://call/accept/{channel_id}`
   - Used when user taps "Accept" button
   - Opens app → Routes to call screen → Auto-accepts call

2. **End Deep Link**: `kudicall://call/end/{channel_id}`
   - Used when user taps "End" button
   - Opens app → Ends/declines the call

3. **Default Deep Link**: `kudicall://call/{channel_id}`
   - Used when user taps the notification body (not the buttons)
   - Opens app → Routes to call screen → Shows incoming call UI (user can manually accept/end)

### Notification Data Payload

The FCM notification data payload includes:

```json
{
  "notification_id": "uuid",
  "type": "INCOMING_CALL",
  "title": "John Doe",
  "message": "Incoming call",
  "accept_deep_link": "kudicall://call/accept/{channel_id}",
  "end_deep_link": "kudicall://call/end/{channel_id}",
  "default_deep_link": "kudicall://call/{channel_id}",
  "channel_id": "uuid"
}
```

### Handling Call Notifications in Frontend

#### 1. Handle Notification Click (Default Action)

```javascript
// When notification body is tapped
messaging().onNotificationOpenedApp((remoteMessage) => {
  if (remoteMessage.data.type === "INCOMING_CALL") {
    const channelId = remoteMessage.data.channel_id;
    const defaultLink = remoteMessage.data.default_deep_link;
    
    // Navigate to call screen
    // Format: kudicall://call/{channel_id}
    navigation.navigate("Call", { channelId, autoAccept: false });
  }
});

// When app is opened from notification (app was closed)
messaging().getInitialNotification().then((remoteMessage) => {
  if (remoteMessage?.data.type === "INCOMING_CALL") {
    const channelId = remoteMessage.data.channel_id;
    navigation.navigate("Call", { channelId, autoAccept: false });
  }
});
```

#### 2. Handle Deep Link Routing

Configure deep link handling in your app:

**React Native (Expo Router):**

```javascript
// app/call/[channelId].tsx
import { useLocalSearchParams, router } from 'expo-router';

export default function CallScreen() {
  const { channelId, action } = useLocalSearchParams();
  
  useEffect(() => {
    if (action === 'accept') {
      // Auto-accept the call
      acceptCall(channelId);
    } else if (action === 'end') {
      // End the call
      endCall(channelId);
    } else {
      // Show incoming call UI (user can accept/end)
      showIncomingCallUI(channelId);
    }
  }, [channelId, action]);
  
  // ... rest of your call screen component
}
```

**Handle Deep Link URLs:**

```javascript
// In your app entry point or navigation setup
import * as Linking from 'expo-linking';

useEffect(() => {
  // Handle deep links when app is running
  const subscription = Linking.addEventListener('url', handleDeepLink);
  
  // Check if app was opened via deep link
  Linking.getInitialURL().then((url) => {
    if (url) {
      handleDeepLink({ url });
    }
  });
  
  return () => subscription.remove();
}, []);

function handleDeepLink({ url }) {
  // Parse deep link URL
  // kudicall://call/{channelId}
  // kudicall://call/accept/{channelId}
  // kudicall://call/end/{channelId}
  
  const parsedUrl = Linking.parse(url);
  const { hostname, path } = parsedUrl;
  
  if (hostname === 'call') {
    const [action, channelId] = path?.split('/') || [];
    
    if (action === 'accept' && channelId) {
      navigation.navigate('Call', { channelId, autoAccept: true });
    } else if (action === 'end' && channelId) {
      endCall(channelId);
    } else if (channelId) {
      // Default: show incoming call UI
      navigation.navigate('Call', { channelId, autoAccept: false });
    }
  }
}
```

#### 3. Handle Notification Action Buttons

**Android:**

Action buttons are automatically shown if the notification includes action data. The frontend needs to:

1. Configure notification action handlers in `AndroidManifest.xml`:

```xml
<meta-data
    android:name="com.google.firebase.messaging.default_notification_channel_id"
    android:value="call_notifications" />
```

2. Handle action button clicks:

```javascript
// React Native Firebase
import messaging from '@react-native-firebase/messaging';

// Handle notification actions (when app is in background/quit)
messaging().setBackgroundMessageHandler(async (remoteMessage) => {
  if (remoteMessage.data.type === 'INCOMING_CALL') {
    // Handle based on action
    const action = remoteMessage.data.action;
    const channelId = remoteMessage.data.channel_id;
    
    if (action === 'accept') {
      // Note: Background handler can't navigate, so you'll handle this when app opens
      // Store the action in AsyncStorage or similar
      await AsyncStorage.setItem('pendingCallAction', JSON.stringify({
        action: 'accept',
        channelId
      }));
    } else if (action === 'end') {
      // End the call via API
      await fetch(`https://api.example.com/v1/calls/${channelId}/end`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${userToken}` }
      });
    }
  }
});
```

**iOS:**

Action buttons are configured via notification categories. The deep links in the data payload will work, but you may need to configure categories in your iOS app for action buttons to appear.

#### 4. Complete Example: Call Notification Handler

```javascript
import messaging from '@react-native-firebase/messaging';
import { Linking } from 'react-native';
import { useNavigation } from '@react-navigation/native';

function useCallNotificationHandler() {
  const navigation = useNavigation();
  
  useEffect(() => {
    // Handle notification when app is opened from background
    const unsubscribeOpened = messaging().onNotificationOpenedApp((remoteMessage) => {
      handleCallNotification(remoteMessage.data);
    });
    
    // Handle notification when app is opened from quit state
    messaging()
      .getInitialNotification()
      .then((remoteMessage) => {
        if (remoteMessage) {
          handleCallNotification(remoteMessage.data);
        }
      });
    
    // Handle deep links
    const linkingSubscription = Linking.addEventListener('url', ({ url }) => {
      handleDeepLink(url);
    });
    
    // Check initial deep link
    Linking.getInitialURL().then((url) => {
      if (url) {
        handleDeepLink(url);
      }
    });
    
    return () => {
      unsubscribeOpened();
      linkingSubscription.remove();
    };
  }, []);
  
  function handleCallNotification(data) {
    if (data.type === 'INCOMING_CALL') {
      const channelId = data.channel_id;
      
      // Navigate to call screen (user can accept/end manually)
      navigation.navigate('Call', {
        channelId,
        autoAccept: false,
      });
    }
  }
  
  function handleDeepLink(url) {
    const parsed = Linking.parse(url);
    
    if (parsed.hostname === 'call') {
      const parts = parsed.path?.split('/').filter(Boolean) || [];
      
      if (parts.length === 1) {
        // kudicall://call/{channelId}
        const channelId = parts[0];
        navigation.navigate('Call', {
          channelId,
          autoAccept: false,
        });
      } else if (parts.length === 2) {
        // kudicall://call/{action}/{channelId}
        const [action, channelId] = parts;
        
        if (action === 'accept') {
          navigation.navigate('Call', {
            channelId,
            autoAccept: true, // Auto-accept when opened from Accept button
          });
        } else if (action === 'end') {
          // End the call
          endCall(channelId);
        }
      }
    }
  }
}
```

### Notes

- **Action buttons** are included in the notification payload for Android/iOS to display
- **Deep links** are in the data payload for frontend routing
- **Notification body click** routes to the call screen where user can manually accept/end
- **Accept button** should auto-accept the call when the app opens
- **End button** should immediately end/decline the call

## Troubleshooting

### Notifications Not Received

1. **Check Firebase configuration**: Ensure `FIREBASE_SERVER_KEY` and `FIREBASE_PROJECT_ID` are set correctly
2. **Verify device token**: Check if the token is registered in the database
3. **Check FCM logs**: Backend logs will show FCM errors
4. **Test with Firebase Console**: Send a test notification from Firebase Console to verify device token
5. **For chat messages**: Ensure the recipient has a valid device token registered. Chat notifications are sent automatically when messages are created.

### Token Registration Fails

1. **Check authentication**: Ensure user is authenticated
2. **Validate token format**: FCM tokens are long strings
3. **Check network**: Ensure device has internet connection
4. **Review error messages**: Backend returns specific error messages

### Notifications Not Showing in Foreground

- FCM doesn't automatically show notifications when app is in foreground
- Implement local notifications or in-app notification UI
- Use `onMessage` handler to show notifications manually

## Support

For issues or questions:

1. Check backend logs for FCM errors
2. Verify Firebase configuration
3. Test device token with Firebase Console
4. Review this documentation

## Additional Resources

- [Firebase Cloud Messaging Documentation](https://firebase.google.com/docs/cloud-messaging)
- [React Native Firebase Messaging](https://rnfirebase.io/messaging/usage)
- [Firebase Web Messaging](https://firebase.google.com/docs/cloud-messaging/js/client)
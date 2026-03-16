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

The notification system supports multiple notification types including wallet transactions, team invitations, store updates, and more.

## Backend Configuration

The backend requires the following environment variables to be set:

```bash
FIREBASE_SERVER_KEY=your_firebase_server_key
FIREBASE_PROJECT_ID=your_firebase_project_id
```

### Getting Firebase Credentials

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project (or create a new one)
3. Navigate to **Project Settings** → **Cloud Messaging**
4. Copy the **Server key** (this is your `FIREBASE_SERVER_KEY`)
5. Copy the **Project ID** (this is your `FIREBASE_PROJECT_ID`)

**Note:** If Firebase credentials are not configured, the backend will log warnings but continue to function. Notifications will be saved to the database but not sent as push notifications.

## Device Token Registration

Before users can receive push notifications, their device token must be registered with the backend.

### Endpoint: Update Device Token

**POST** `/api/users/device-token`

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
        "https://api.example.com/api/users/device-token",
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

## API Endpoints

### Get Notifications

**GET** `/api/notifications`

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
GET /api/notifications?page=1&limit=20&is_read=false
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

**PATCH** `/api/notifications/{notification_id}/read`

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

| Field             | Type                    | Description                                |
| ----------------- | ----------------------- | ------------------------------------------ |
| `notification_id` | String (UUID)           | Unique notification ID                     |
| `type`            | String                  | Notification type (e.g., "WALLET_DEPOSIT") |
| `store_id`        | String (UUID, optional) | Associated store ID                        |
| `title`           | String                  | Notification title                         |
| `message`         | String                  | Notification message                       |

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
    await fetch("https://api.example.com/api/users/device-token", {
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
      `https://api.example.com/api/notifications/${notificationId}/read`,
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
      "https://api.example.com/api/users/device-token",
      {
        method: "POST",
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

      await fetch("https://api.example.com/api/users/device-token", {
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

## Troubleshooting

### Notifications Not Received

1. **Check Firebase configuration**: Ensure `FIREBASE_SERVER_KEY` and `FIREBASE_PROJECT_ID` are set correctly
2. **Verify device token**: Check if the token is registered in the database
3. **Check FCM logs**: Backend logs will show FCM errors
4. **Test with Firebase Console**: Send a test notification from Firebase Console to verify device token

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
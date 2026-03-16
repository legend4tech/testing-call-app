# 🏗️ KudiCall MVP - Complete Codebase Guide

> **Last Updated:** January 2026  
> **Purpose:** Developer reference guide for understanding and navigating the KudiCall codebase

---

## 📑 Table of Contents

1. [What is KudiCall?](#-what-is-kudicall)
2. [High-Level Architecture](#-high-level-architecture)
3. [Complete Folder Structure](#-complete-folder-structure)
4. [Core Features Breakdown](#-core-features-breakdown)
   - [Authentication System](#1️⃣-authentication-system)
   - [Voice/Video Calling](#2️⃣-voicevideo-calling-livekit)
   - [Chat System](#3️⃣-chat-system)
   - [Wallet & Payments](#4️⃣-wallet--payments)
   - [Store & Products](#5️⃣-store--products)
5. [Technology Stack](#-technology-stack)
6. [Implementation Status](#-implementation-status-overview)
7. [Getting Started Guide](#-getting-started---recommended-approach)
8. [Quick Reference](#-quick-reference)

---

## 📱 What is KudiCall?

KudiCall is a **React Native (Expo)** mobile application that combines:

| Feature                       | Description                  |
| ----------------------------- | ---------------------------- |
| 📞 **Voice/Video Calling**    | Real-time calls via LiveKit  |
| 💬 **Chat Messaging**         | WhatsApp-like messaging      |
| 💰 **Digital Wallet**         | Payments, transfers, balance |
| 🛒 **E-commerce/Marketplace** | Products, stores, orders     |
| 👤 **User/Vendor Management** | Profiles, stores, teams      |

---

## 🗺️ High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                            KUDICALL ARCHITECTURE                                 │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                  │
│   ┌─────────────────────────────────────────────────────────────────────────┐   │
│   │                         MOBILE APP (Expo/React Native)                   │   │
│   │                                                                          │   │
│   │   ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐               │   │
│   │   │  Home    │  │  Chat    │  │ Account  │  │  Wallet  │               │   │
│   │   │  Tab     │  │  Tab     │  │  Tab     │  │  Screens │               │   │
│   │   └──────────┘  └──────────┘  └──────────┘  └──────────┘               │   │
│   │                                                                          │   │
│   │   ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐               │   │
│   │   │ Products │  │  Calls   │  │  Store   │  │   Auth   │               │   │
│   │   │ Screens  │  │ Screens  │  │ Screens  │  │ Screens  │               │   │
│   │   └──────────┘  └──────────┘  └──────────┘  └──────────┘               │   │
│   │                                                                          │   │
│   └─────────────────────────────────────────────────────────────────────────┘   │
│                                      │                                           │
│                    ┌─────────────────┼─────────────────┐                        │
│                    │                 │                 │                        │
│                    ▼                 ▼                 ▼                        │
│           ┌──────────────┐  ┌──────────────┐  ┌──────────────┐                  │
│           │   REST API   │  │  WebSocket   │  │   LiveKit    │                  │
│           │   (HTTP)     │  │  (Real-time) │  │   (Calls)    │                  │
│           └──────┬───────┘  └──────┬───────┘  └──────┬───────┘                  │
│                  │                 │                 │                          │
│                  └─────────────────┼─────────────────┘                          │
│                                    ▼                                             │
│                           ┌──────────────────┐                                   │
│                           │   Rust Backend   │                                   │
│                           │  api.kudicall.com│                                   │
│                           └────────┬─────────┘                                   │
│                                    │                                             │
│                    ┌───────────────┼───────────────┐                            │
│                    ▼               ▼               ▼                            │
│           ┌──────────────┐ ┌──────────────┐ ┌──────────────┐                    │
│           │  PostgreSQL  │ │  Cloudflare  │ │   Firebase   │                    │
│           │  (Database)  │ │  (Files/CDN) │ │  (Push/FCM)  │                    │
│           └──────────────┘ └──────────────┘ └──────────────┘                    │
│                                                                                  │
└─────────────────────────────────────────────────────────────────────────────────┘
```

### Communication Layers

| Layer         | Protocol   | Purpose                          |
| ------------- | ---------- | -------------------------------- |
| **REST API**  | HTTP/HTTPS | CRUD operations, persistence     |
| **WebSocket** | WSS        | Real-time events, notifications  |
| **LiveKit**   | WebRTC     | Voice/video calls, data channels |

---

## 📁 Complete Folder Structure

```
kudical_mvp/
│
├── 📱 app/                          ← SCREENS & NAVIGATION (Expo Router)
│   ├── _layout.tsx                  ← Root layout (providers, init)
│   ├── index.tsx                    ← Entry point
│   │
│   ├── (tabs)/                      ← BOTTOM TAB NAVIGATION (3 tabs)
│   │   ├── Home.tsx                 ← 🏠 Home feed (1332 lines)
│   │   ├── Chat.tsx                 ← 💬 Conversations list (965 lines)
│   │   └── Account.tsx              ← 👤 User account (746 lines)
│   │
│   ├── (auth)/                      ← AUTHENTICATION (18 screens)
│   │   ├── Onboarding.tsx           ← Welcome screens
│   │   ├── phoneNumber/[action].tsx ← Phone input
│   │   ├── ConfirmPhone.tsx         ← OTP verification
│   │   ├── FullName.tsx             ← Name setup
│   │   ├── SetProfilePicture.tsx    ← Avatar upload
│   │   └── ...                      ← More auth screens
│   │
│   ├── (call)/                      ← CALLING FEATURES (39 screens)
│   │   ├── ActiveCall.tsx           ← In-call UI
│   │   ├── IncomingCall.tsx         ← Incoming call screen
│   │   ├── CallLogScreen.tsx        ← Call history
│   │   ├── CallSettings.tsx         ← Call preferences
│   │   ├── CallSummary.tsx          ← Post-call summary
│   │   ├── AddContact.tsx           ← Add contacts
│   │   ├── UsersProfile.tsx         ← Contact profile
│   │   ├── TopVendors.tsx           ← Vendor directory
│   │   ├── PopularKeywords.tsx      ← Search keywords
│   │   └── ...                      ← More call screens
│   │
│   ├── (chats)/                     ← CHAT FEATURES (18 screens)
│   │   ├── ChatBoard.tsx            ← 🔥 Main chat UI (8749 lines!)
│   │   ├── ChatSearch.tsx           ← Search messages
│   │   ├── ChatStatus.tsx           ← Status updates
│   │   ├── CreateGroupChat.tsx      ← Group creation
│   │   ├── ForwardNumbers.tsx       ← Forward messages
│   │   ├── LiveLocation.tsx         ← Location sharing
│   │   ├── SharedFiles.tsx          ← Media gallery
│   │   └── ...                      ← More chat screens
│   │
│   ├── (wallet)/                    ← WALLET FEATURES (18 screens)
│   │   ├── Wallet.tsx               ← Wallet dashboard
│   │   ├── CreateWallet.tsx         ← Wallet setup
│   │   ├── Fund.tsx                 ← Add money
│   │   ├── WithDraw.tsx             ← Cash out
│   │   ├── SendMoney.tsx            ← Transfer money
│   │   ├── TransactionHistory.tsx   ← Transaction list
│   │   ├── TransactionDetails.tsx   ← Transaction info
│   │   └── ...                      ← More wallet screens
│   │
│   ├── (product)/                   ← PRODUCT/STORE (21 screens)
│   │   ├── AddProduct.tsx           ← Create product
│   │   ├── Categories.tsx           ← Category browser
│   │   ├── Items.tsx                ← Product list
│   │   ├── AboutItem.tsx            ← Product detail
│   │   ├── EditItem.tsx             ← Edit product
│   │   └── ...                      ← More product screens
│   │
│   ├── (account)/                   ← ACCOUNT SETTINGS (33 screens)
│   │   ├── CreateStore.tsx          ← Store setup
│   │   ├── VendorsProfile.tsx       ← Vendor profile
│   │   ├── DeliveryAddress.tsx      ← Addresses
│   │   ├── Kyc.tsx                  ← KYC verification
│   │   ├── MyOrders.tsx             ← Order history
│   │   └── ...                      ← More account screens
│   │
│   ├── (user)/                      ← USER PROFILE (13 screens)
│   │   ├── UserProfile.tsx          ← Profile editor
│   │   ├── Security.tsx             ← Security settings
│   │   ├── PinSetup.tsx             ← PIN security
│   │   ├── BiometricSetup.tsx       ← Biometric auth
│   │   ├── MyQrCode.tsx             ← Personal QR
│   │   └── ...                      ← More user screens
│   │
│   ├── (buy)/                       ← PURCHASING (5 screens)
│   │   └── CallInProgress.tsx       ← Active call with purchase
│   │
│   ├── (support)/                   ← SUPPORT (3 screens)
│   │   └── ...                      ← Help & support
│   │
│   └── (participant)/               ← CALL PARTICIPANTS (4 screens)
│       └── ...                      ← Multi-party call UI
│
├── 🪝 hooks/                        ← CUSTOM REACT HOOKS (60+ files)
│   ├── chat/                        ← Chat hooks (10)
│   │   ├── useChatWebSocket.ts      ← WebSocket events
│   │   ├── useGetConversations.ts   ← Load conversations
│   │   ├── useGetMessages.ts        ← Load messages
│   │   ├── useSendMessage.ts        ← Send messages
│   │   ├── useLiveKitChat.ts        ← LiveKit real-time
│   │   ├── useTypingIndicator.ts    ← Typing status
│   │   └── ...                      ← More chat hooks
│   │
│   ├── wallet/                      ← Wallet hooks (4)
│   │   ├── useGetWallet.ts          ← Wallet balance
│   │   ├── useTransferMoney.ts      ← Send money
│   │   └── ...                      ← More wallet hooks
│   │
│   ├── products/                    ← Product hooks (7)
│   │   ├── useGetProducts.ts        ← Fetch products
│   │   ├── useLikeProduct.ts        ← Like/unlike
│   │   └── ...                      ← More product hooks
│   │
│   ├── store/                       ← Store hooks (8)
│   │   ├── useGetUserStore.ts       ← User's stores
│   │   ├── useStoreCategories.ts    ← Categories
│   │   └── ...                      ← More store hooks
│   │
│   ├── callHook/                    ← Call-related (2)
│   │   ├── useFoodDetection.ts      ← AI food detection
│   │   └── useVoiceToText.ts        ← Speech-to-text
│   │
│   ├── useAuth.tsx                  ← Authentication
│   ├── useCallLogs.ts               ← Call history
│   ├── useLocation.ts               ← GPS location
│   ├── usePushNotifications.ts      ← FCM notifications
│   ├── useVoIPPushNotifications.ts  ← VoIP push (iOS)
│   ├── useSessionHandler.ts         ← Session management
│   ├── useSendCallRequest.ts        ← Initiate calls
│   ├── useProductSearch.ts          ← Search products
│   ├── useTypesenseSearch.ts        ← Full-text search
│   └── ...                          ← 40+ more hooks
│
├── 🧩 components/                   ← UI COMPONENTS (300+ files)
│   ├── ui/                          ← General UI (97 files)
│   │   ├── Wrapper.tsx              ← Screen wrapper
│   │   ├── AppInput.tsx             ← Text inputs
│   │   ├── CustomBottomSheet.tsx    ← Bottom sheets
│   │   ├── SwipeableTabs.tsx        ← Tab navigation
│   │   ├── MainSearchBar.tsx        ← Search bar
│   │   ├── ChatCard.tsx             ← Conversation card
│   │   ├── CallEventHandler.tsx     ← Call event handling
│   │   ├── PersistentCallBar.tsx    ← In-call bar
│   │   ├── LiveKitAudioDebugger.tsx ← Audio debugging
│   │   └── ...                      ← More UI components
│   │
│   ├── chats/                       ← Chat components (16)
│   │   ├── ChatBubble.tsx           ← Message bubble
│   │   ├── AudioPlayer.tsx          ← Audio playback
│   │   ├── MessageStatusIndicator.tsx← Read receipts
│   │   ├── ReplyMessageBar.tsx      ← Reply UI
│   │   ├── DateSeparator.tsx        ← Date headers
│   │   └── ...                      ← More chat components
│   │
│   ├── modals/                      ← Modal dialogs (24)
│   │   ├── AttachModal.tsx          ← File attachments
│   │   ├── BlockUserModal.tsx       ← Block users
│   │   └── ...                      ← More modals
│   │
│   ├── bottomsheet/                 ← Bottom sheets (14)
│   │   ├── AccountBottomSheet.tsx   ← Account switcher
│   │   ├── WalletSheet.tsx          ← Wallet options
│   │   └── ...                      ← More sheets
│   │
│   ├── buttons/                     ← Button components (9)
│   ├── icons/                       ← SVG icons (140)
│   ├── formatting/                  ← Typography, etc. (4)
│   ├── HomeSearchAnything/          ← Search UI (10)
│   └── shared/                      ← Shared components (13)
│
├── 🔧 services/                     ← SERVICES & MANAGERS
│   ├── websocketManager.ts          ← 🔌 WebSocket singleton (475 lines)
│   ├── tokenService.ts              ← 🔐 JWT management (485 lines)
│   ├── authServices.ts              ← Auth API calls
│   ├── storeServices.ts             ← Store API calls
│   └── database/                    ← LOCAL DATABASES (SQLite)
│       ├── chatDatabase.ts          ← Chat storage (1215 lines)
│       ├── callLogsDatabase.ts      ← Call logs storage (487 lines)
│       └── cartDatabase.ts          ← Cart storage
│
├── 🗄️ redux/                        ← STATE MANAGEMENT
│   ├── store.ts                     ← Redux store config
│   ├── provider.tsx                 ← Provider wrapper
│   └── reducers/
│       ├── userSlice.tsx            ← User state
│       ├── callSlice.ts             ← Call state
│       ├── cartSlice.ts             ← Cart state
│       └── storeSlice.ts            ← Store state
│
├── 🌐 contexts/                     ← REACT CONTEXTS
│   └── CallContext.tsx              ← LiveKit call provider (297 lines)
│
├── 📝 helpers/                      ← UTILITIES & TYPES
│   ├── types/                       ← TypeScript interfaces
│   │   ├── chats/chat.type.ts       ← Chat DTOs
│   │   ├── auth/auth.types.ts       ← Auth types
│   │   ├── wallet.type.ts           ← Wallet types
│   │   ├── product.types.ts         ← Product types
│   │   └── ...                      ← More types
│   │
│   └── utils/                       ← Utility functions
│       ├── request.ts               ← API call wrapper
│       ├── eventBus.ts              ← Event emitter
│       ├── chatApi.ts               ← Chat API helpers
│       ├── storage.ts               ← AsyncStorage
│       ├── mmkvStorage.ts           ← MMKV storage
│       └── ...                      ← More utilities
│
├── ⚙️ config/                       ← CONFIGURATION
│   ├── axiosInstance.ts             ← HTTP client setup
│   ├── livekit.ts                   ← LiveKit config
│   └── toast.tsx                    ← Toast notifications
│
├── 📚 constants/                    ← CONSTANTS
│   ├── Colors.ts                    ← Color palette
│   ├── Icons.ts                     ← Icon exports
│   └── images.ts                    ← Image assets
│
├── 📖 data/                         ← STATIC DATA
│   ├── dummyData.tsx                ← Mock data
│   ├── country_data.json            ← Country list
│   └── map_style.json               ← Map styling
│
├── 🎨 assets/                       ← STATIC ASSETS
│   ├── fonts/                       ← Nunito fonts (18)
│   ├── icons/                       ← PNG icons (182)
│   ├── images/                      ← Images (95)
│   ├── svgs/                        ← SVG assets (169)
│   └── lottie/                      ← Animations (3)
│
├── 📄 Documentation
│   ├── chat.md                      ← Chat architecture (2230 lines)
│   ├── chatsystem.md                ← Chat integration guide
│   ├── firebase.md                  ← Firebase setup
│   ├── payment.md                   ← Payment docs
│   └── README.md                    ← Project readme
│
└── 🔨 Platform-specific
    ├── android/                     ← Android native
    ├── ios/                         ← iOS native
    ├── package.json                 ← Dependencies
    ├── app.json                     ← Expo config
    └── eas.json                     ← EAS Build config
```

---

## 🎯 Core Features Breakdown

### 1️⃣ Authentication System

```
┌─────────────────────────────────────────────────────────────────────┐
│                        AUTHENTICATION FLOW                          │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│   ┌─────────────┐    ┌─────────────┐    ┌─────────────┐            │
│   │ Onboarding  │───►│Phone Number │───►│  OTP Code   │            │
│   │  Screens    │    │   Input     │    │ Verification│            │
│   └─────────────┘    └─────────────┘    └──────┬──────┘            │
│                                                 │                    │
│                      ┌──────────────────────────┤                    │
│                      │                          │                    │
│                      ▼                          ▼                    │
│            ┌─────────────────┐        ┌─────────────────┐           │
│            │  New User Flow  │        │Returning User   │           │
│            │                 │        │                 │           │
│            │ • Full Name     │        │ • PIN Entry     │           │
│            │ • Profile Pic   │        │ • Biometric     │           │
│            │ • Location      │        │                 │           │
│            │ • PIN Setup     │        │                 │           │
│            └────────┬────────┘        └────────┬────────┘           │
│                     │                          │                    │
│                     └──────────────┬───────────┘                    │
│                                    ▼                                 │
│                           ┌─────────────┐                           │
│                           │    Home     │                           │
│                           │   Screen    │                           │
│                           └─────────────┘                           │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

#### Key Files

| File                           | Purpose                |
| ------------------------------ | ---------------------- |
| `hooks/useAuth.tsx`            | Login/logout logic     |
| `services/tokenService.ts`     | JWT refresh/management |
| `redux/reducers/userSlice.tsx` | User state             |
| `app/(auth)/*`                 | Auth screens           |

---

### 2️⃣ Voice/Video Calling (LiveKit)

```
┌─────────────────────────────────────────────────────────────────────┐
│                         CALLING SYSTEM                               │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│   OUTGOING CALL                          INCOMING CALL              │
│   ────────────                           ─────────────              │
│                                                                      │
│   ┌─────────────┐                       ┌─────────────┐            │
│   │  Tap Call   │                       │  WebSocket  │            │
│   │   Button    │                       │   Event     │            │
│   └──────┬──────┘                       └──────┬──────┘            │
│          │                                     │                    │
│          ▼                                     ▼                    │
│   ┌─────────────┐                       ┌─────────────┐            │
│   │useSendCall  │                       │CallEvent    │            │
│   │ Request()   │                       │Handler.tsx  │            │
│   └──────┬──────┘                       └──────┬──────┘            │
│          │                                     │                    │
│          ▼                                     ▼                    │
│   ┌─────────────┐                       ┌─────────────┐            │
│   │ POST /call  │                       │IncomingCall │            │
│   │  /request   │                       │  Screen     │            │
│   └──────┬──────┘                       └──────┬──────┘            │
│          │                                     │                    │
│          │         ┌─────────────┐             │                    │
│          └────────►│ LiveKit     │◄────────────┘                    │
│                    │ Room Token  │                                  │
│                    └──────┬──────┘                                  │
│                           │                                         │
│                           ▼                                         │
│                    ┌─────────────────────────────────┐              │
│                    │         CallContext             │              │
│                    │  (contexts/CallContext.tsx)     │              │
│                    │                                 │              │
│                    │  • LiveKitRoom component        │              │
│                    │  • Audio session management     │              │
│                    │  • Microphone control           │              │
│                    │  • Call duration tracking       │              │
│                    └─────────────────────────────────┘              │
│                           │                                         │
│                           ▼                                         │
│                    ┌─────────────────────────────────┐              │
│                    │       ActiveCall Screen         │              │
│                    │  (app/(call)/ActiveCall.tsx)    │              │
│                    └─────────────────────────────────┘              │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

#### Key Files

| File                                  | Purpose                 |
| ------------------------------------- | ----------------------- |
| `contexts/CallContext.tsx`            | LiveKit provider        |
| `hooks/useSendCallRequest.ts`         | Initiate calls          |
| `components/ui/CallEventHandler.tsx`  | Handle WebSocket events |
| `components/ui/PersistentCallBar.tsx` | In-call bar             |
| `redux/reducers/callSlice.ts`         | Call state              |

---

### 3️⃣ Chat System

```
┌─────────────────────────────────────────────────────────────────────┐
│                           CHAT SYSTEM                                │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│   ┌───────────────────────────────────────────────────────────────┐ │
│   │                    THREE-LAYER DELIVERY                        │ │
│   │                                                                │ │
│   │  1️⃣ HTTP (REST)     ─ Persistence (DB writes)                 │ │
│   │  2️⃣ WebSocket       ─ Real-time notifications                 │ │
│   │  3️⃣ LiveKit         ─ Low-latency (active conversation)       │ │
│   │                                                                │ │
│   └───────────────────────────────────────────────────────────────┘ │
│                                                                      │
│   SENDING A MESSAGE:                                                 │
│   ─────────────────                                                 │
│                                                                      │
│   ChatBoard.tsx                                                      │
│        │                                                             │
│        ▼                                                             │
│   useSendMessage()  ──► POST /chat/messages ──► Backend             │
│        │                                            │                │
│        │ (optimistic)                               │                │
│        ▼                                            ▼                │
│   Update local state                        1. Save to PostgreSQL    │
│   + SQLite cache                            2. WebSocket to recipient│
│                                             3. Firebase push         │
│                                                                      │
│   RECEIVING A MESSAGE:                                               │
│   ───────────────────                                                │
│                                                                      │
│   WebSocket ──► websocketManager.ts ──► EventBus                     │
│                                            │                         │
│                                            ▼                         │
│                                    useChatWebSocket hook             │
│                                            │                         │
│                                            ▼                         │
│                                    ChatBoard.tsx (update UI)         │
│                                            │                         │
│                                            ▼                         │
│                                    chatDatabase.ts (save to SQLite)  │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

#### Message Delivery Flow

```
┌──────────────────────────────────────────────────────────────────────┐
│                    MESSAGE DELIVERY PRIORITY                          │
├──────────────────────────────────────────────────────────────────────┤
│                                                                       │
│   1️⃣ LIVEKIT (Fastest - if recipient in room)                        │
│      └─► Data channel, peer-to-peer-like                              │
│                                                                       │
│   2️⃣ WEBSOCKET (Always sent - instant for online users)              │
│      └─► Backend pushes to connected users                            │
│                                                                       │
│   3️⃣ FIREBASE PUSH (Always sent - for offline users)                 │
│      └─► Mobile notification                                          │
│                                                                       │
└──────────────────────────────────────────────────────────────────────┘
```

#### Key Files

| File                                | Purpose                   |
| ----------------------------------- | ------------------------- |
| `app/(chats)/ChatBoard.tsx`         | Main chat UI (8749 lines) |
| `hooks/chat/*`                      | All chat hooks (10 files) |
| `services/database/chatDatabase.ts` | SQLite storage            |
| `services/websocketManager.ts`      | WebSocket handling        |

#### Chat API Endpoints

| Method | Endpoint                            | Purpose                |
| ------ | ----------------------------------- | ---------------------- |
| `GET`  | `/chat/conversations`               | List all conversations |
| `GET`  | `/chat/conversations/{id}/messages` | Get messages           |
| `POST` | `/chat/messages`                    | Send text message      |
| `POST` | `/chat/messages/audio`              | Send audio message     |
| `POST` | `/chat/messages/file`               | Send file message      |
| `POST` | `/chat/upload/file`                 | Upload file first      |
| `POST` | `/chat/upload/audio`                | Upload audio first     |
| `POST` | `/chat/conversations/{id}/read`     | Mark as read           |
| `POST` | `/chat/conversations/{id}/typing`   | Typing indicator       |

---

### 4️⃣ Wallet & Payments

```
┌─────────────────────────────────────────────────────────────────────┐
│                         WALLET SYSTEM                                │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│   ┌─────────────┐  ┌─────────────┐  ┌─────────────┐                │
│   │    Fund     │  │  Transfer   │  │  Withdraw   │                │
│   │   Wallet    │  │   Money     │  │   Cash      │                │
│   └──────┬──────┘  └──────┬──────┘  └──────┬──────┘                │
│          │                │                │                        │
│          ▼                ▼                ▼                        │
│   ┌─────────────────────────────────────────────────────────┐      │
│   │                    Wallet Dashboard                      │      │
│   │                 (app/(wallet)/Wallet.tsx)                │      │
│   │                                                          │      │
│   │   • Balance display                                      │      │
│   │   • Transaction history                                  │      │
│   │   • Quick actions                                        │      │
│   └─────────────────────────────────────────────────────────┘      │
│                                                                      │
│   Real-time Balance Updates:                                         │
│   ─────────────────────────                                         │
│                                                                      │
│   WebSocket ──► 'wallet_balance_updated' event                      │
│                      │                                               │
│                      ▼                                               │
│              Update Redux state (userSlice.Wallet)                   │
│                      │                                               │
│                      ▼                                               │
│              UI automatically reflects new balance                   │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

#### Key Files

| File                           | Purpose             |
| ------------------------------ | ------------------- |
| `app/(wallet)/*`               | Wallet screens (18) |
| `hooks/wallet/*`               | Wallet hooks (4)    |
| `helpers/types/wallet.type.ts` | Type definitions    |

---

### 5️⃣ Store & Products

```
┌─────────────────────────────────────────────────────────────────────┐
│                      STORE & PRODUCTS SYSTEM                         │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│   USER TYPES:                                                        │
│   ──────────                                                        │
│   • Customer  ─ Browse, buy, order                                  │
│   • Vendor    ─ Sell products, manage store                         │
│                                                                      │
│   CUSTOMER FLOW:                                                     │
│   ─────────────                                                     │
│                                                                      │
│   Home Screen                                                        │
│        │                                                             │
│        ├──► Browse Categories ──► Products ──► Add to Cart          │
│        │                                             │               │
│        ├──► Search Products ──────────────────────────►              │
│        │                                             │               │
│        └──► Top Vendors ──► Vendor Profile ──────────►              │
│                                                      │               │
│                                                      ▼               │
│                                                ┌──────────┐         │
│                                                │  Cart    │         │
│                                                │ Checkout │         │
│                                                └────┬─────┘         │
│                                                     │               │
│                                                     ▼               │
│                                                ┌──────────┐         │
│                                                │  Order   │         │
│                                                │  Created │         │
│                                                └──────────┘         │
│                                                                      │
│   VENDOR FLOW:                                                       │
│   ────────────                                                      │
│                                                                      │
│   Account Tab ──► Store ──► Add Product ──► Categories ──► Items    │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

#### Key Files

| File                                | Purpose              |
| ----------------------------------- | -------------------- |
| `app/(product)/*`                   | Product screens (21) |
| `app/(account)/CreateStore.tsx`     | Store creation       |
| `hooks/products/*`                  | Product hooks (7)    |
| `hooks/store/*`                     | Store hooks (8)      |
| `services/database/cartDatabase.ts` | Cart storage         |

---

## 🔧 Technology Stack

| Layer                  | Technology                     |
| ---------------------- | ------------------------------ |
| **Framework**          | React Native (Expo SDK 52+)    |
| **Router**             | Expo Router (file-based)       |
| **State**              | Redux Toolkit + Redux Persist  |
| **Storage**            | SQLite (expo-sqlite) + MMKV    |
| **Networking**         | Axios + WebSocket              |
| **Real-time Calls**    | LiveKit SDK                    |
| **Styling**            | NativeWind (Tailwind CSS)      |
| **UI Components**      | Custom + @gorhom/bottom-sheet  |
| **Data Fetching**      | TanStack Query (React Query)   |
| **Forms**              | Custom components              |
| **Animations**         | Reanimated + Lottie            |
| **Push Notifications** | Firebase (FCM) + VoIP (iOS)    |
| **Backend**            | Rust server (api.kudicall.com) |
| **Files/CDN**          | Cloudflare (Images, R2)        |

---

## 📊 Implementation Status Overview

### ✅ FULLY IMPLEMENTED

| Feature                 | Status      | Key Files                             |
| ----------------------- | ----------- | ------------------------------------- |
| **Authentication**      | ✅ Complete | `hooks/useAuth.tsx`, `app/(auth)/*`   |
| **Phone Login/OTP**     | ✅ Complete | `app/(auth)/phoneNumber/*`            |
| **PIN Security**        | ✅ Complete | `app/(user)/PinSetup.tsx`             |
| **Biometrics**          | ✅ Complete | `app/(user)/BiometricSetup.tsx`       |
| **Voice Calls**         | ✅ Complete | `contexts/CallContext.tsx`            |
| **Call Logs**           | ✅ Complete | `hooks/useCallLogs.ts`                |
| **Text Chat**           | ✅ Complete | `app/(chats)/ChatBoard.tsx`           |
| **Audio Messages**      | ✅ Complete | `hooks/chat/useAudioRecorder.ts`      |
| **Image/File Sharing**  | ✅ Complete | `ChatBoard.tsx`                       |
| **Typing Indicators**   | ✅ Complete | `hooks/chat/useTypingIndicator.ts`    |
| **Read Receipts**       | ✅ Complete | `hooks/chat/useMarkMessagesAsRead.ts` |
| **Reply/Edit/Delete**   | ✅ Complete | `ChatBoard.tsx`                       |
| **Live Location**       | ✅ Complete | `app/(chats)/LiveLocation.tsx`        |
| **Wallet Balance**      | ✅ Complete | `hooks/wallet/useGetWallet.ts`        |
| **Send Money**          | ✅ Complete | `app/(wallet)/SendMoney.tsx`          |
| **Transaction History** | ✅ Complete | `app/(wallet)/TransactionHistory.tsx` |
| **Store Creation**      | ✅ Complete | `app/(account)/CreateStore.tsx`       |
| **Product Management**  | ✅ Complete | `app/(product)/*`                     |
| **Push Notifications**  | ✅ Complete | `hooks/usePushNotifications.ts`       |
| **VoIP Push (iOS)**     | ✅ Complete | `hooks/useVoIPPushNotifications.ts`   |
| **WebSocket**           | ✅ Complete | `services/websocketManager.ts`        |
| **SQLite Offline**      | ✅ Complete | `services/database/*`                 |

### 🟡 PARTIAL/IN-PROGRESS

| Feature               | Status           | Notes                         |
| --------------------- | ---------------- | ----------------------------- |
| **Group Chat**        | 🟡 UI Started    | Backend support unclear       |
| **Message Reactions** | 🟡 Backend Ready | Frontend needs implementation |
| **Video Calls**       | 🟡 LiveKit Ready | UI incomplete                 |
| **Chat Search**       | 🟡 UI Only       | Search logic needed           |
| **Teams Tab**         | 🟡 Placeholder   | Empty state                   |
| **Favorites Tab**     | 🟡 Placeholder   | Empty state                   |

### 🔴 LIKELY PENDING

| Feature                  | Notes                            |
| ------------------------ | -------------------------------- |
| **Message Reactions UI** | Backend supports, needs frontend |
| **Group Chat Backend**   | Architecture unclear             |
| **Advanced Search**      | Full-text search across messages |
| **Order Tracking**       | Real-time delivery tracking      |
| **Analytics Dashboard**  | Vendor analytics                 |

---

## 🚀 Getting Started - Recommended Approach

### Step 1: Understand the Entry Point

The most important file is `app/_layout.tsx`. This initializes everything:

- Redux store & persist
- CallProvider (LiveKit)
- QueryProvider (React Query)
- WebSocket connection
- Database initialization
- Push notifications

### Step 2: Understand State Management

```
┌─────────────────────────────────────────────────────────────────────┐
│                        STATE LAYERS                                  │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  1. REDUX (Global, Persisted)                                        │
│     └─ userSlice: User info, auth, wallet                           │
│     └─ callSlice: Active call state                                 │
│     └─ cartSlice: Shopping cart                                     │
│     └─ storeSlice: Vendor store info                                │
│                                                                      │
│  2. REACT QUERY (Server State, Cached)                               │
│     └─ conversations, messages, products, etc.                      │
│                                                                      │
│  3. SQLITE (Local Persistence)                                       │
│     └─ Chat messages & conversations                                │
│     └─ Call logs                                                    │
│     └─ Cart items                                                   │
│                                                                      │
│  4. CONTEXT (Component Tree)                                         │
│     └─ CallContext: LiveKit room state                              │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### Step 3: Key Files to Study by Feature

| If working on... | Study these files first                                     |
| ---------------- | ----------------------------------------------------------- |
| **Auth**         | `hooks/useAuth.tsx`, `services/tokenService.ts`             |
| **Calls**        | `contexts/CallContext.tsx`, `hooks/useSendCallRequest.ts`   |
| **Chat**         | `hooks/chat/*`, `services/database/chatDatabase.ts`         |
| **Wallet**       | `hooks/wallet/*`, `app/(wallet)/*`                          |
| **Products**     | `hooks/products/*`, `app/(product)/*`                       |
| **Real-time**    | `services/websocketManager.ts`, `helpers/utils/eventBus.ts` |

---

## 📖 Quick Reference

### WebSocket Events

| Event                             | Description       |
| --------------------------------- | ----------------- |
| `incoming_call`                   | New incoming call |
| `call_started`                    | Call connected    |
| `call_ended`                      | Call terminated   |
| `chat_message_received`           | New chat message  |
| `messages_read`                   | Read receipt      |
| `typing_indicator`                | User typing       |
| `wallet_balance_updated`          | Balance changed   |
| `wallet_transaction_notification` | Transaction alert |

### Redux Slices

| Slice        | Key State                                              |
| ------------ | ------------------------------------------------------ |
| `userSlice`  | `userInfo`, `Wallet`, `storeInfo`, `userAccounts`      |
| `callSlice`  | `channel_id`, `token`, `call_type`, `otherParticipant` |
| `cartSlice`  | `cart`, `cartTotal`                                    |
| `storeSlice` | `userStores`, `activeStore`                            |

### Important Hooks Summary

| Hook                   | Purpose                  |
| ---------------------- | ------------------------ |
| `useAuth`              | Login, logout, session   |
| `useCallLogs`          | Call history from SQLite |
| `useSendCallRequest`   | Initiate a call          |
| `useChatWebSocket`     | Listen for chat events   |
| `useGetConversations`  | Load chat list           |
| `useGetMessages`       | Load messages            |
| `useSendMessage`       | Send a message           |
| `useTypingIndicator`   | Typing status            |
| `useGetWallet`         | Wallet balance           |
| `usePushNotifications` | FCM setup                |

---

## 📚 Additional Documentation

For more detailed information, see:

- `chat.md` - Complete chat architecture (2230 lines)
- `chatsystem.md` - Chat integration guide (575 lines)
- `firebase.md` - Firebase/FCM setup
- `payment.md` - Payment integration

---

_This guide was generated to help developers quickly understand and navigate the KudiCall codebase._

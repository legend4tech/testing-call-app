/**
 * FCM background message handler - MUST be first import.
 * Registers handler for push notifications when app is closed/background.
 * Required because expo-router/entry is main, so index.js is never loaded.
 */
import "../registerBackgroundHandler";

import { useFonts } from "expo-font";
import { Stack, usePathname } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";
import "../global.css";

import WelcomBackScreen from "@/components/shared/WelcomBackScreen";
import CallEventHandler from "@/components/ui/CallEventHandler";
import CustomSplashScreen from "@/components/ui/CustomSplashScreen";
import PersistentCallBar from "@/components/ui/PersistentCallBar";
import { toastConfig } from "@/config/toast";
import { CallProvider, useCall } from "@/contexts/CallContext";
import { apiCall } from "@/helpers/utils/request";
import { useRegions, useStates } from "@/hooks/location/useLocationData";
import useStoreCategories from "@/hooks/store/useStoreCategories";
import useAppState from "@/hooks/useAppState";
import { useDeepLinking } from "@/hooks/useDeepLinking";
import useGetKeywords from "@/hooks/useGetKeywords";
import useLocationData from "@/hooks/useLocation";
import { useOnlineManager } from "@/hooks/useOnlineManager";
import {usePushNotifications} from "@/hooks/usePushNotifications";
import useSessionHandler from "@/hooks/useSessionHandler";
import { useVoIPPushNotifications } from "@/hooks/useVoIPPushNotifications";
import { QueryProvider } from "@/providers/QueryProvider";
import { ReduxProvider } from "@/redux/provider";
import { setState } from "@/redux/reducers/userSlice";
import { persistor, RootState, store } from "@/redux/store";
import { callLogsDB } from "@/services/database/callLogsDatabase";
import { cartDB } from "@/services/database/cartDatabase";
import { chatDB } from "@/services/database/chatDatabase";
import { TokenService } from "@/services/tokenService";
import wsManager from "@/services/websocketManager";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { registerGlobals } from "@livekit/react-native";
import React, { useEffect, useState } from "react";
import { AppState, Platform } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { KeyboardProvider } from "react-native-keyboard-controller";
import {
  SafeAreaProvider,
} from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import { Colors } from "@/constants/Colors";
import { useDispatch, useSelector } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { getData } from "@/helpers/utils/storage";


registerGlobals();

// Firebase auto-initializes from GoogleService-Info.plist (iOS) and google-services.json (Android)
// Make sure to rebuild the native app after adding/updating config files

SplashScreen.preventAutoHideAsync();

// Suppress useInsertionEffect warning from third-party libraries (e.g., NativeWind)

const AppContent = () => {
  const tokenService = TokenService.getInstance();
  const { userInfo, isUserLockedOut } = useSelector(
    (state: RootState) => state.user,
  );
  const { callActive } = useCall();
  const pathname = usePathname();
  const dispatch = useDispatch();

//   useEffect(() => {
//     if (__DEV__) {
//         getData<string>('userToken').then((token: string | null) => {
//             console.log('🔑 [Postman] Copy this token:', token ?? '(no token)');
//         });
//     } else {
//         console.log('🔑 [Postman] Copy this token:', '(no token)');
//     }
// }, []);
  useEffect(() => {
    if (userInfo && userInfo?.has_pin_set && !isUserLockedOut) {
      dispatch(setState({ key: "isUserLockedOut", value: true }));
    }
  }, [dispatch, userInfo]);

  // Single WebSocket connection handler with user ID
  useEffect(() => {
    if (userInfo?.id) {
      wsManager.connect(userInfo?.id);
      tokenService.startTokenRefresh();
    } else {
      wsManager.disconnect();
      tokenService.stopTokenRefresh();
    }

    return () => {
      if (!userInfo?.id) {
        wsManager.disconnect();
      }
    };
  }, [userInfo?.id, tokenService]);

  useEffect(() => {
    return () => {
      tokenService.stopTokenRefresh();
    };
  }, [tokenService]);

  useOnlineManager();
  useSessionHandler();
  useAppState();

  // Initialize databases
  useEffect(() => {
    const initDatabases = async () => {
      try {
        await callLogsDB.initialize();
        await cartDB.initialize();
        await chatDB.initialize();
      } catch (error) {
        console.error("Failed to initialize databases:", error);
      }
    };

    initDatabases();
  }, []);

  // Initialize push notifications (FCM - existing)
  const { fcmToken } = usePushNotifications();

  // Initialize VoIP push notifications (NEW - works alongside FCM)
  useVoIPPushNotifications();

  // Initialize deep linking handler
  useDeepLinking();

  // Prefetch location data at app startup
  useRegions();
  useStates();
  useGetKeywords();
  useStoreCategories();
  useLocationData();

  // Register device tokens with backend - REQUIRED for incoming calls when app is closed
  // Backend expects user_devices: user_id, platform, fcm_token (always), voip_token (iOS)
  // PUT /user/device-token: fcm_token + platform → user_devices
  // POST /user/voip-token: voip_token + platform → user_devices (iOS only, from useVoIPPushNotifications)
  const registerDeviceToken = React.useCallback(async () => {
    if (fcmToken && userInfo?.id) {
      try {
        console.log("📱 Registering FCM token with backend (PUT /user/device-token)...");
        const response = await apiCall("/user/device-token", "PUT", {
          device_token: fcmToken,
          platform: Platform.OS, // Required so backend writes to user_devices with fcm_token
        });
        if (response?.success) {
          console.log("✅ Device token registered (user_devices.fcm_token)");
        }
      } catch (error) {
        console.error("❌ Error registering device token:", error);
      }
    }
  }, [fcmToken, userInfo?.id]);

  useEffect(() => {
    registerDeviceToken();
  }, [registerDeviceToken]);

  // Re-register when app comes to foreground (ensures token is fresh for incoming calls when app was closed)
  useEffect(() => {
    const sub = AppState.addEventListener("change", (nextState: string) => {
      if (nextState === "active") {
        registerDeviceToken();
      }
    });
    return () => sub.remove();
  }, [registerDeviceToken]);
  // Ensure current user is added to userAccounts on app startup/login
  useEffect(() => {
    if (userInfo?.id) {
      const state = store.getState();
      const currentAccounts = Array.isArray(state.user.userAccounts)
        ? state.user.userAccounts
        : [];
      const accountExists = currentAccounts.some(
        (acc: any) => acc?.id === userInfo.id,
      );

      if (!accountExists) {
        console.log("➕ Adding current user to userAccounts");
        dispatch(
          setState({
            key: "userAccounts",
            value: [...currentAccounts, userInfo],
          }),
        );
      }
    }
  }, [userInfo?.id, dispatch, userInfo]);

  // Calculate call bar height (only when call is active and not on CallInProgress screen)
  // Reduced height: safe area + 40px for the bar content (was 60px)
  // Check for both pathname formats: /CallInProgress or /(buy)/CallInProgress
  const isOnCallScreen = pathname.includes("CallInProgress");
  const callBarHeight = callActive && !isOnCallScreen ? 0 : 0;

  return (
    <KeyboardProvider>
      <Stack
        screenOptions={{
          contentStyle: {
            backgroundColor: Colors.primary.main,
            paddingTop: callBarHeight, // Push content down when call bar is visible
          },
        }}
      >
        <Stack.Screen options={{ headerShown: false }} name="index" />
        <Stack.Screen options={{ headerShown: false }} name="(auth)" />
        <Stack.Screen options={{ headerShown: false }} name="Pin/[action]" />
        <Stack.Screen options={{ headerShown: false }} name="(tabs)" />
        {/* <Stack.Screen options={{ headerShown: false }} name="(post)" /> */}
        <Stack.Screen options={{ headerShown: false }} name="(account)" />
        {/* <Stack.Screen options={{ headerShown: false }} name="(contacts)" /> */}
        <Stack.Screen options={{ headerShown: false }} name="(chats)" />
        <Stack.Screen options={{ headerShown: false }} name="(product)" />
        <Stack.Screen options={{ headerShown: false }} name="(user)" />
        <Stack.Screen options={{ headerShown: false }} name="(support)" />
        {/* <Stack.Screen options={{ headerShown: false }} name="(orders)" /> */}
        <Stack.Screen options={{ headerShown: false }} name="(wallet)" />
        <Stack.Screen options={{ headerShown: false }} name="(call)" />
        <Stack.Screen options={{ headerShown: false }} name="(buy)" />
        <Stack.Screen options={{ headerShown: false }} name="(participant)" />
        <Stack.Screen
          name="DefaultCall"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="MakeCallFromChat"
          options={{
            presentation: "modal",
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="FilterLocation"
          options={{
            presentation: "modal",
            headerShown: false,
          }}
        />
        {/* Deep link routes for call notifications */}
        <Stack.Screen
          options={{ headerShown: false }}
          name="call/[channelId]"
        />
        <Stack.Screen
          options={{ headerShown: false }}
          name="call/accept/[channelId]"
        />
        <Stack.Screen
          options={{ headerShown: false }}
          name="call/end/[channelId]"
        />
      </Stack>
      {isUserLockedOut && userInfo && userInfo?.has_pin_set && <WelcomBackScreen />}
    </KeyboardProvider>
  );
};

export default function RootLayout() {
  const [loaded, error] = useFonts({
    "Nunito-Bold": require("../assets/fonts/Nunito-Bold.ttf"),
    "Nunito-Black": require("../assets/fonts/Nunito-Black.ttf"),
    "Nunito-ExtraBold": require("../assets/fonts/Nunito-ExtraBold.ttf"),
    "Nunito-ExtraLight": require("../assets/fonts/Nunito-ExtraLight.ttf"),
    "Nunito-Light": require("../assets/fonts/Nunito-Light.ttf"),
    "Nunito-Medium": require("../assets/fonts/Nunito-Medium.ttf"),
    "Nunito-Regular": require("../assets/fonts/Nunito-Regular.ttf"),
    "Nunito-SemiBold": require("../assets/fonts/Nunito-SemiBold.ttf"),
  });
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const init = async () => {
      // Wait for fonts to load first
      if (loaded || error) {
        // Wait a bit to ensure React has rendered the custom splash
        await new Promise((resolve) => setTimeout(resolve, 200));

        // Now hide the native splash screen (custom splash is already showing)
        await SplashScreen.hideAsync();

        // Show custom splash for the desired duration
        await new Promise((resolve) => setTimeout(resolve, 1500));

        setShowSplash(false);
      }
    };

    init();
  }, [loaded, error]);

  if (showSplash) {
    return <CustomSplashScreen />;
  }

  if (!loaded && !error) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: "#000" }}>
      <ReduxProvider>
        <CallProvider>
          <CallEventHandler />
          <QueryProvider>
            <PersistGate loading={null} persistor={persistor}>
              <BottomSheetModalProvider>
                <SafeAreaProvider>
                  {/* <HoldMenuProviderWrapper> */}
                  {/* Persistent Call Bar - shows at top when call is active, pushes content down */}
                  <PersistentCallBar />
                  <AppContent />
                  {/* </HoldMenuProviderWrapper> */}
                </SafeAreaProvider>
              </BottomSheetModalProvider>
            </PersistGate>
          </QueryProvider>
        </CallProvider>
      </ReduxProvider>
      <Toast config={toastConfig} />
      <StatusBar style="light" />
    </GestureHandlerRootView>
  );
}

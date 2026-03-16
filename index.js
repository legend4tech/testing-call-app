/**
 * App Entry Point
 *
 * CRITICAL: FCM background handler MUST be registered before any other app code.
 * When the app is killed and a push arrives, Firebase spawns a headless JS task
 * that loads this bundle. The handler registration must run for incoming calls
 * to work when the app is closed.
 *
 * Order of execution:
 * 1. Register FCM background handler (runs when app is killed/background)
 * 2. Load expo-router (normal app startup)
 */
import "./registerBackgroundHandler";

// Expo Router entry - loads the app
import "expo-router/entry";

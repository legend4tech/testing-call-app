const {
  withInfoPlist,
  withAppDelegate,
  withDangerousMod,
} = require('@expo/config-plugins');
const path = require('path');
const fs = require('fs');
const glob = require('glob');

/**
 * Add PKPushRegistryDelegate to AppDelegate for VoIP push (PushKit).
 * Required so PushKit can deliver credentials and incoming pushes to the app.
 */
function withVoIPAppDelegate(config) {
  return withAppDelegate(config, (config) => {
    const { contents, path: filePath } = config.modResults;
    const language = filePath.endsWith('.swift') ? 'swift' : 'objc';

    if (language === 'swift') {
      let newContents = contents;

      // 1. Add PushKit import after existing imports
      if (!newContents.includes('import PushKit')) {
        newContents = newContents.replace(
          /import Expo\n/,
          'import Expo\nimport PushKit\n'
        );
      }

      // 2. Add PKPushRegistryDelegate to class declaration
      if (!newContents.includes('PKPushRegistryDelegate')) {
        newContents = newContents.replace(
          /public class AppDelegate: ExpoAppDelegate/,
          'public class AppDelegate: ExpoAppDelegate, PKPushRegistryDelegate'
        );
      }

      // 3. Add CallKeep setup + voipRegistration in didFinishLaunchingWithOptions
      // CallKeep MUST be setup before React Native loads so we can report incoming calls from native when app is killed
      if (!newContents.includes('RNCallKeep.setup')) {
        newContents = newContents.replace(
          /FirebaseApp\.configure\(\)/,
          `FirebaseApp.configure()
    // CallKit - setup early so we can report incoming calls when app is killed (required by Apple)
    RNCallKeep.setup([
      "appName": "KudiCall",
      "maximumCallGroups": 3,
      "maximumCallsPerCallGroup": 1,
      "supportsVideo": false
    ])
    // VoIP Push - register PushKit delegate for incoming call notifications
    RNVoipPushNotificationManager.voipRegistration()`
        );
      } else if (!newContents.includes('voipRegistration')) {
        newContents = newContents.replace(
          /FirebaseApp\.configure\(\)/,
          `FirebaseApp.configure()
    // VoIP Push - register PushKit delegate for incoming call notifications
    RNVoipPushNotificationManager.voipRegistration()`
        );
      }

      // 4. Add PKPushRegistryDelegate methods - MUST report to CallKit before completion (Apple requirement for killed app)
      const delegateMethods = `
  // MARK: - PKPushRegistryDelegate (VoIP Push)

  public func pushRegistry(_ registry: PKPushRegistry, didUpdate pushCredentials: PKPushCredentials, for type: PKPushType) {
    // Use perform to avoid Swift rename warning: didUpdatePushCredentials was renamed to didUpdate in PKPushRegistryDelegate
    let sel = NSSelectorFromString("didUpdatePushCredentials:forType:")
    RNVoipPushNotificationManager.perform(sel, with: pushCredentials, with: type.rawValue)
  }

  public func pushRegistry(_ registry: PKPushRegistry, didInvalidatePushTokenFor type: PKPushType) {
    // Token invalidated - no action needed per Apple docs
  }

  public func pushRegistry(_ registry: PKPushRegistry, didReceiveIncomingPushWith payload: PKPushPayload, for type: PKPushType, completion completionHandler: @escaping () -> Void) {
    let dict = payload.dictionaryPayload
    let uuid = dict["uuid"] as? String ?? dict["channel_id"] as? String ?? UUID().uuidString
    let handle = dict["caller_id"] as? String ?? "unknown"
    let callerName = dict["caller_full_name"] as? String ?? dict["caller_name"] as? String ?? "Incoming Call"
    let hasVideo = (dict["call_type"] as? String) == "video"
    RNVoipPushNotificationManager.addCompletionHandler(uuid) { completionHandler() }
    // CRITICAL: Report to CallKit FIRST - Apple kills app if we don't report before completion (killed-app scenario)
    RNCallKeep.reportNewIncomingCall(uuid, handle: handle, handleType: "generic", hasVideo: hasVideo, localizedCallerName: callerName, supportsHolding: true, supportsDTMF: true, supportsGrouping: true, supportsUngrouping: true, fromPushKit: true, payload: dict, withCompletionHandler: nil)
    RNVoipPushNotificationManager.didReceiveIncomingPush(with: payload, forType: type.rawValue)
    completionHandler()
  }
`;

      // Insert before the closing brace of the AppDelegate class (before "class ReactNativeDelegate")
      if (!newContents.includes('didUpdatePushCredentials')) {
        newContents = newContents.replace(
          /\n}\n\nclass ReactNativeDelegate:/,
          `${delegateMethods}\n}\n\nclass ReactNativeDelegate:`
        );
      }

      config.modResults.contents = newContents;
    }

    return config;
  });
}

/**
 * Add RNVoipPushNotificationManager to bridging header so Swift can call it.
 */
function withVoIPBridgingHeader(config) {
  return withDangerousMod(config, [
    'ios',
    async (config) => {
      const projectRoot = config.modRequest.projectRoot;
      const platformRoot = config.modRequest.platformProjectRoot || path.join(projectRoot, 'ios');
      // Find bridging header (e.g. ios/KudiCall/KudiCall-Bridging-Header.h)
      const headers = glob.sync('**/*-Bridging-Header.h', {
        cwd: platformRoot,
        absolute: true,
      });
      const bridgingHeaderPath = headers[0];

      if (!bridgingHeaderPath || !fs.existsSync(bridgingHeaderPath)) {
        console.warn('[withVoIPPushNotifications] Bridging header not found in', platformRoot);
        return config;
      }

      let contents = fs.readFileSync(bridgingHeaderPath, 'utf8');

      const toAdd = [];
      if (!contents.includes('RNVoipPushNotificationManager')) {
        toAdd.push('#import <RNVoipPushNotification/RNVoipPushNotificationManager.h>');
      }
      if (!contents.includes('RNCallKeep')) {
        toAdd.push('#import <RNCallKeep/RNCallKeep.h>');
      }
      if (toAdd.length > 0) {
        const importBlock = '\n\n// VoIP Push + CallKit for incoming calls\n' + toAdd.join('\n') + '\n';
        contents = contents.trimEnd() + importBlock;
        fs.writeFileSync(bridgingHeaderPath, contents);
      }

      return config;
    },
  ]);
}

/**
 * Expo config plugin for VoIP Push Notifications.
 * 1. Ensures UIBackgroundModes includes 'voip'
 * 2. Adds PKPushRegistryDelegate to AppDelegate
 * 3. Adds RNVoipPushNotificationManager to bridging header
 */
const withVoIPPushNotifications = (config) => {
  config = withInfoPlist(config, (config) => {
    const infoPlist = config.modResults;
    if (!infoPlist.UIBackgroundModes) {
      infoPlist.UIBackgroundModes = [];
    }
    if (Array.isArray(infoPlist.UIBackgroundModes) && !infoPlist.UIBackgroundModes.includes('voip')) {
      infoPlist.UIBackgroundModes.push('voip');
    }
    return config;
  });

  config = withVoIPAppDelegate(config);
  config = withVoIPBridgingHeader(config);

  return config;
};

module.exports = withVoIPPushNotifications;

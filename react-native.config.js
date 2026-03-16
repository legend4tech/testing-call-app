module.exports = {
  dependencies: {
    // Exclude iOS-only VoIP library from Android autolinking
    'react-native-voip-push-notification': {
      platforms: {
        android: null, // Disable Android platform, so it won't be autolinked on Android
      },
    },
  },
};





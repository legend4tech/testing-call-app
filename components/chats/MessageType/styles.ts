import { StyleSheet, Dimensions } from "react-native";

const SCREEN_WIDTH = Dimensions.get("window").width;

/**
 * Shared styles for all message type components
 */
export const messageStyles = StyleSheet.create({
  // Container styles
  container: {
    marginBottom: 18,
    overflow: "visible",
  },
  containerCompact: {
    marginBottom: 11,
    overflow: "visible",
    flexShrink: 0,
  },

  // Date separator
  dateSeparatorContainer: {
    alignItems: "center",
    marginVertical: 8,
  },

  // Time row variants
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    marginTop: 4,
  },
  timeRowPadded: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    padding: 8,
  },
  timeRowSpaced: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 8,
  },

  // Message bubble base
  messageBubble: {
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 10,
    borderBottomRightRadius: 0,
    overflow: "visible",
  },

  // Location container (for map messages)
  locationContainer: {
    borderRadius: 16,
    overflow: "hidden",
    borderBottomRightRadius: 0,
    width: SCREEN_WIDTH * 0.8,
    maxWidth: SCREEN_WIDTH * 0.8,
  },
  locationContainerFull: {
    borderRadius: 16,
    overflow: "hidden",
    borderBottomRightRadius: 0,
    width: "100%",
  },

  // Map container
  mapContainer: {
    width: "100%",
  },
  mapContainerSmall: {
    height: 112,
    width: "100%",
  },
  mapContainerLarge: {
    height: 200,
    width: "100%",
  },

  // File/Document styles
  fileContainer: {
    borderRadius: 12,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minWidth: 200,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },

  // Audio container
  audioContainer: {
    borderRadius: 16,
    paddingLeft: 12,
    paddingRight: 0,
    paddingVertical: 10,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 0,
    overflow: "visible",
    width: SCREEN_WIDTH * 0.8,
    maxWidth: SCREEN_WIDTH * 0.8,
  },

  // Reply container
  replyContainer: {
    borderRadius: 8,
    padding: 8,
    marginBottom: 8,
    borderLeftWidth: 3,
  },

  // Forwarded indicator row
  forwardedRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },

  // Image styles
  image: {
    width: SCREEN_WIDTH * 0.65,
    height: SCREEN_WIDTH * 0.65 * 0.6,
    borderRadius: 10,
    resizeMode: "cover",
  },

  // Contact styles
  contactRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  avatarPlaceholder: {
    justifyContent: "center",
    alignItems: "center",
  },
  actionButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },

  // End time row (for live location)
  endTimeRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
});

/**
 * Common color values used across message components
 */
export const messageColors = {
  // Background colors
  currentUserBg: "#0D5FB0",
  otherUserBg: "#141414",
  otherUserBgAlt: "#1E1E1E",

  // Text colors
  currentUserText: "#fff",
  currentUserTextSecondary: "#A0CFFE",
  otherUserText: "#F7F7F7",
  otherUserTextSecondary: "#8F8F8F",

  // Status colors
  activeStatus: "#DC6803",

  // Overlay colors
  currentUserOverlay: "rgba(255,255,255,0.15)",
  otherUserOverlay: "rgba(255,255,255,0.1)",
};

/**
 * Common dimension values
 */
export const messageDimensions = {
  screenWidth: SCREEN_WIDTH,
  maxMessageWidth: SCREEN_WIDTH * 0.8,
  imageWidth: SCREEN_WIDTH * 0.65,
};

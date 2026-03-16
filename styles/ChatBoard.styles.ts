import { Platform, StyleSheet, TextStyle, ViewStyle } from "react-native";

import { Colors } from "@/constants/Colors";

export interface ChatBoardStyles {
  container: ViewStyle;
  chatContainer: ViewStyle;
  customInputToolbarContainer: ViewStyle;
  customInputToolbarContainerRecording: ViewStyle;
  customInputWrapper: ViewStyle;
  customInputWrapperRecording: ViewStyle;
  hiddenToolbar: ViewStyle;
  sendContainer: ViewStyle;
  iconsContainer: ViewStyle;
  sendBtn: ViewStyle;
  sendBtnDisabled: ViewStyle;
  sendIconWrapper: ViewStyle;
  attachBtn: ViewStyle;
  actionsBtn: ViewStyle;
  accessoryContainer: ViewStyle;
  customViewContainer: ViewStyle;
  customKeyboard: ViewStyle;
  attachmentView: ViewStyle;
  optionsGrid: ViewStyle;
  emojiButton: ViewStyle;
  attachmentButton: ViewStyle;
  closeButton: ViewStyle;
  messageContainerLeft: ViewStyle;
  messageContainerRight: ViewStyle;
  bubbleLeft: ViewStyle;
  bubbleRight: ViewStyle;
  dateSeparatorContainer: ViewStyle;
  systemNotificationContainer: ViewStyle;
  messageWrapper: ViewStyle;
  scrollToBottomContainer: ViewStyle;
  scrollToBottomButton: ViewStyle;
  recordingOverlay: ViewStyle;
  recordingContainer: ViewStyle;
  recordingDuration: TextStyle;
  recordingDurationInline: TextStyle;
  pauseButton: ViewStyle;
  deleteButton: ViewStyle;
  recordingGradientOverlay: ViewStyle;
  recordingContentRow: ViewStyle;
  recordingTimer: TextStyle;
  recordingWaveContainer: ViewStyle;
  recordingBottomSection: ViewStyle;
  recordingControlButton: ViewStyle;
  recordingDeleteButton: ViewStyle;
  cancelButton: ViewStyle;
  cancelButtonText: TextStyle;
  textInput: TextStyle;
  customTitle: TextStyle;
  attachmentIcon: TextStyle;
  attachmentLabel: TextStyle;
  emoji: TextStyle;
  closeText: TextStyle;
  bubbleTextLeft: TextStyle;
  bubbleTextRight: TextStyle;
}

export const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#141414" },
  chatContainer: {
    flex: 1,
    backgroundColor: "#0A0A0A", // Darker background for chat area, different from wrapper
  },
  customInputToolbarContainer: {
    paddingBottom: Platform.OS === "ios" ? 8 : 0,
    paddingTop: 8,
    backgroundColor: "#141414",
    borderTopColor: "#333",
    borderRadius: 55,
    alignItems: "center",
    marginHorizontal: 8,
    marginBottom: 8,
  },
  customInputToolbarContainerRecording: {
    opacity: 0.3, // Reduce opacity of the entire container while keeping it functional
  },
  customInputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    position: "relative", // Allow absolute positioning of gradient overlay
  },
  customInputWrapperRecording: {
    // Additional styles when recording if needed
  },
  textInput: {
    backgroundColor: "transparent",
    borderRadius: 18,
    paddingHorizontal: 10,
    paddingTop: 12,
    paddingBottom: 12,
    fontSize: 16,
    color: "#fff",
    marginVertical: 4,
    textAlignVertical: "center",
    includeFontPadding: false,
  },
  hiddenToolbar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 0,
    opacity: 0,
  },
  sendContainer: { flexDirection: "row", alignItems: "center" },
  iconsContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  sendBtn: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#141414",
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    minHeight: 44,
    minWidth: 44,
  },
  sendIconWrapper: {
    width: 24,
    height: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  sendBtnDisabled: { opacity: 0.5 },
  attachBtn: {
    paddingHorizontal: 6,
    paddingVertical: 5,
    backgroundColor: "#141414",
    borderRadius: 20,
    marginLeft: 4,
    width: 36,
    height: 36,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  actionsBtn: {
    paddingHorizontal: 6,
    paddingVertical: 5,
    backgroundColor: "#141414",
    borderRadius: 20,
    marginRight: 4,
    minWidth: 36,
    minHeight: 36,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    zIndex: 10,
    elevation: Platform.OS === "android" ? 5 : 0,
  },
  accessoryContainer: {
    backgroundColor: "#141414",
    paddingTop: 30,
    overflow: "hidden",
    ...(Platform.OS === "android" && {
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
      elevation: 10,
      zIndex: 1000,
    }),
  },
  customViewContainer: {
    overflow: "hidden",
    backgroundColor: "#fff",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  customKeyboard: { backgroundColor: "#fff", padding: 16 },
  attachmentView: {
    backgroundColor: "#fff",
    padding: 16,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  customTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 16,
    color: "#333",
  },
  optionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    justifyContent: "space-between",
    marginBottom: 16,
  },
  emojiButton: {
    width: 60,
    height: 60,
    backgroundColor: "#f0f0f0",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  attachmentButton: {
    width: "30%",
    aspectRatio: 1,
    backgroundColor: "#f0f0f0",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  attachmentIcon: { fontSize: 32 },
  attachmentLabel: { fontSize: 14, color: "#333", marginTop: 4 },
  emoji: { fontSize: 32 },
  closeButton: {
    marginTop: "auto",
    backgroundColor: "#007AFF",
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  closeText: { color: "#fff", fontWeight: "600", fontSize: 16 },
  messageContainerLeft: {
    alignItems: "flex-start",
    marginLeft: 8,
    marginRight: 16,
  },
  messageContainerRight: {
    alignItems: "flex-end",
    marginLeft: 16,
    marginRight: 8,
  },
  bubbleLeft: {
    backgroundColor: "#333",
    borderRadius: 10,
    padding: 10,
    marginLeft: 8,
    marginRight: 16,
  },
  bubbleRight: {
    backgroundColor: Colors.primary.main,
    borderRadius: 10,
    padding: 10,
    marginLeft: 16,
    marginRight: 8,
  },
  bubbleTextLeft: {
    color: "#fff",
    fontSize: 16,
  },
  bubbleTextRight: {
    color: Colors.white.dark || "#F5F5F5",
    fontSize: 16,
  },
  dateSeparatorContainer: {
    alignItems: "center",
    marginVertical: 8,
  },
  systemNotificationContainer: {
    alignItems: "center",
    marginVertical: 4,
    marginHorizontal: 8,
  },
  scrollToBottomContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary.main || "#141414",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 10, // Increased elevation for Android
  },
  scrollToBottomButton: {
    position: "absolute",
    right: 16,
    bottom: 100,
    zIndex: 9999, // Very high z-index to appear above everything
    elevation: 10, // For Android
  },
  messageWrapper: {
    marginVertical: 4,
  },
  recordingOverlay: {
    position: "absolute",
    bottom: 100,
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 1000,
  },
  recordingContainer: {
    backgroundColor: Colors.primary.main || "#141414",
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 15,
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  recordingDuration: {
    color: Colors.white.light || "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    minWidth: 50,
  },
  recordingDurationInline: {
    color: Colors.white.light || "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    minWidth: 50,
  },
  pauseButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  deleteButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255, 59, 48, 0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  recordingGradientOverlay: {
    // marginHorizontal: 8,
    marginTop: 4,
    height: 160, // Increased height to extend beyond input and show buttons
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12, // Border radius of 12px
    justifyContent: "center",
  },
  recordingContentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginBottom: 12,
  },
  recordingTimer: {
    color: Colors.white.light,
    fontSize: 16,
    fontWeight: "600",
    minWidth: 50,
  },
  recordingWaveContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    height: 40,
  },
  recordingBottomSection: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 24,
  },
  recordingControlButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  recordingDeleteButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255, 59, 48, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  cancelButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 15,
    backgroundColor: "#FF3B30",
  },
  cancelButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
}) as ChatBoardStyles;

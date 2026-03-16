import React, { useCallback, useState, useEffect } from "react";
import {
  Modal,
  View,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  ActivityIndicator,
  StatusBar,
} from "react-native";
import Pdf from "react-native-pdf";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withSpring,
  runOnJS,
  Easing,
} from "react-native-reanimated";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import { Colors } from "@/constants/Colors";
import Typography from "../formatting/Typography";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

interface PDFViewerProps {
  visible: boolean;
  source: string;
  fileName?: string;
  onClose: () => void;
}

const PDFViewer: React.FC<PDFViewerProps> = ({
  visible,
  source,
  fileName = "Document",
  onClose,
}) => {
  const insets = useSafeAreaInsets();
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Animated values for swipe-to-close
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(1);
  const isClosing = useSharedValue(0);

  // Reset state when modal opens
  useEffect(() => {
    if (visible) {
      translateY.value = withTiming(0, { duration: 0 });
      opacity.value = withTiming(1, { duration: 0 });
      isClosing.value = 0;
      setCurrentPage(1);
      setTotalPages(0);
      setLoading(true);
      setError(null);
    }
  }, [visible, translateY, opacity, isClosing]);

  const resetPosition = useCallback(() => {
    "worklet";
    translateY.value = withSpring(0, { damping: 20, stiffness: 300 });
    opacity.value = withSpring(1);
  }, [translateY, opacity]);

  const closeViewer = useCallback(() => {
    onClose();
  }, [onClose]);

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      "worklet";
      if (isClosing.value === 1) return;
      // Only allow downward swipe
      if (event.translationY > 0) {
        translateY.value = event.translationY;
        // Fade out as user swipes down
        opacity.value = Math.max(0, 1 - event.translationY / 400);
      }
    })
    .onEnd((event) => {
      "worklet";
      if (isClosing.value === 1) return;
      // If swiped down more than 150px or velocity is high, close
      if (event.translationY > 150 || event.velocityY > 500) {
        isClosing.value = 1;
        // Use timing for smoother exit without bounce
        translateY.value = withTiming(SCREEN_HEIGHT, {
          duration: 200,
          easing: Easing.out(Easing.ease),
        });
        opacity.value = withTiming(0, { duration: 200 }, () => {
          runOnJS(closeViewer)();
        });
      } else {
        // Snap back
        resetPosition();
      }
    });

  const animatedContainerStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const animatedBackgroundStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={closeViewer}
    >
      <GestureHandlerRootView style={styles.rootView}>
        <StatusBar
          barStyle="light-content"
          backgroundColor="transparent"
          translucent
        />

        {/* Background overlay */}
        <Animated.View style={[styles.background, animatedBackgroundStyle]} />

        <GestureDetector gesture={panGesture}>
          <Animated.View style={[styles.container, animatedContainerStyle]}>
            {/* Header */}
            <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => {
                  if (isClosing.value === 1) return;
                  isClosing.value = 1;
                  opacity.value = withTiming(0, { duration: 200 }, () => {
                    runOnJS(onClose)();
                  });
                }}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons name="close" size={28} color={Colors.white.main} />
              </TouchableOpacity>

              <View style={styles.titleContainer}>
                <Typography
                  size={16}
                  weight="600"
                  color={Colors.white.main}
                  numberOfLines={1}
                  style={styles.title}
                >
                  {fileName}
                </Typography>
                {totalPages > 0 && (
                  <Typography size={13} color={Colors.gray.medium}>
                    Page {currentPage} of {totalPages}
                  </Typography>
                )}
              </View>

              {/* Placeholder for symmetry */}
              <View style={styles.closeButton} />
            </View>

            {/* Swipe indicator */}
            <View style={styles.swipeIndicator}>
              <View style={styles.swipeBar} />
            </View>

            {/* PDF Content */}
            <View style={styles.pdfContainer}>
              {loading && (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color={Colors.primary.blue} />
                  <Typography
                    size={14}
                    color={Colors.gray.medium}
                    style={{ marginTop: 16 }}
                  >
                    Loading PDF...
                  </Typography>
                </View>
              )}

              {error && (
                <View style={styles.errorContainer}>
                  <Ionicons
                    name="alert-circle-outline"
                    size={48}
                    color={Colors.error}
                  />
                  <Typography
                    size={14}
                    color={Colors.gray.medium}
                    style={{ marginTop: 16, textAlign: "center" }}
                  >
                    {error}
                  </Typography>
                  <TouchableOpacity
                    style={styles.retryButton}
                    onPress={() => {
                      setError(null);
                      setLoading(true);
                    }}
                  >
                    <Typography size={14} color={Colors.primary.blue}>
                      Retry
                    </Typography>
                  </TouchableOpacity>
                </View>
              )}

              <Pdf
                source={{ uri: source, cache: true }}
                style={styles.pdf}
                trustAllCerts={false}
                onLoadComplete={(numberOfPages) => {
                  setTotalPages(numberOfPages);
                  setLoading(false);
                  setError(null);
                }}
                onPageChanged={(page) => {
                  setCurrentPage(page);
                }}
                onError={(err) => {
                  console.error("PDF Error:", err);
                  setLoading(false);
                  setError("Failed to load PDF. Please try again.");
                }}
                enablePaging={true}
                horizontal={false}
                enableAntialiasing={true}
                fitPolicy={0}
                spacing={0}
                renderActivityIndicator={() => <></>}
              />
            </View>

            {/* Bottom safe area */}
            <View
              style={{ height: insets.bottom + 20, backgroundColor: "#000" }}
            />
          </Animated.View>
        </GestureDetector>
      </GestureHandlerRootView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  rootView: {
    flex: 1,
  },
  background: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 1)",
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: "rgba(0, 0, 0, 0.8)",
    zIndex: 10,
  },
  closeButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  titleContainer: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 8,
  },
  title: {
    maxWidth: SCREEN_WIDTH - 140,
  },
  swipeIndicator: {
    alignItems: "center",
    paddingVertical: 8,
    backgroundColor: "rgba(0, 0, 0, 0.8)",
  },
  swipeBar: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
  },
  pdfContainer: {
    flex: 1,
    backgroundColor: "#1a1a1a",
  },
  pdf: {
    flex: 1,
    width: SCREEN_WIDTH,
    backgroundColor: "#1a1a1a",
  },
  loadingContainer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#1a1a1a",
    zIndex: 5,
  },
  errorContainer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#1a1a1a",
    paddingHorizontal: 32,
    zIndex: 5,
  },
  retryButton: {
    marginTop: 16,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: "rgba(13, 95, 176, 0.2)",
  },
});

export default PDFViewer;

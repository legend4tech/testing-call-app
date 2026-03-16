/**
 * ScrollableBottomSheet Component
 * 
 * A simple bottom sheet that allows FlatList to scroll properly
 * Uses react-native-modal for better scroll handling
 */
import { Colors } from '@/constants/Colors';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Modal, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Typography from '@/components/formatting/Typography';

interface ScrollableBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  snapPoints?: string; // e.g., "60%"
  backdropOpacity?: number;
}

export const ScrollableBottomSheet: React.FC<ScrollableBottomSheetProps> = ({
  visible,
  onClose,
  header,
  footer,
  children,
  snapPoints = "60%",
  backdropOpacity = 0.6,
}) => {
  const insets = useSafeAreaInsets();
  const heightPercentage = parseFloat(snapPoints.replace('%', ''));
  const screenHeight = Dimensions.get('window').height;
  const slideAnim = useRef(new Animated.Value(screenHeight)).current;
  const [modalVisible, setModalVisible] = useState(visible);

  useEffect(() => {
    if (visible) {
      // Show modal first, then slide up
      setModalVisible(true);
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 65,
        friction: 11,
      }).start();
    } else {
      // Slide down first, then hide modal
      Animated.timing(slideAnim, {
        toValue: screenHeight,
        duration: 250,
        useNativeDriver: true,
      }).start(() => {
        // Hide modal after animation completes
        setModalVisible(false);
      });
    }
  }, [visible, slideAnim, screenHeight]);

  return (
    <Modal
      visible={modalVisible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={[styles.backdrop, { backgroundColor: `rgba(0, 0, 0, ${backdropOpacity})` }]}
        activeOpacity={1}
        onPress={onClose}
      >
        <Animated.View
          style={[
            styles.container,
            {
              height: `${heightPercentage}%`,
              paddingBottom: insets.bottom,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          {/* Handle indicator */}
          <View style={styles.handleIndicator} />

          {/* Header */}
          {header && (
            <View style={styles.header}>
              {header}
            </View>
          )}

          {/* Content - children should be FlatList or ScrollView */}
          <View style={styles.content}>
            {children}
          </View>

          {/* Footer */}
          {footer && (
            <View style={[styles.footer, { paddingBottom: insets.bottom }]}>
              {footer}
            </View>
          )}
        </Animated.View>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: Colors.primary.main,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  handleIndicator: {
    width: 60,
    height: 5,
    backgroundColor: Colors.gray.medium,
    borderRadius: 3,
    alignSelf: 'center',
    marginBottom: 12,
  },
  header: {
    paddingBottom: 10,
    marginBottom: 8,
  },
  content: {
    flex: 1,
  },
  footer: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.gray.light,
  },
});


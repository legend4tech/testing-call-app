import { Colors } from '@/constants/Colors';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, View } from 'react-native';

export type MessageStatus = 'pending' | 'sent' | 'read';

interface MessageStatusIndicatorProps {
  status: MessageStatus;
  size?: number;
}

/**
 * WhatsApp-style message status indicator
 * - pending: Empty box (no checkmark) - message is being sent
 * - sent: Single checkmark (gray) - message sent to server
 * - read: Double checkmark (blue) - message delivered/read by recipient
 */
const MessageStatusIndicator: React.FC<MessageStatusIndicatorProps> = ({
  status,
  size = 14
}) => {
  if (status === 'pending') {
    // Empty box - message is still being sent (smaller box like WhatsApp)
    return (
      <View style={[styles.container, { width: size, height: size }]}>
        <View style={[styles.emptyBox, {
          width: size - 2,
          height: size - 2,
          borderWidth: 1,
          borderRadius: 2,
        }]} />
      </View>
    );
  }

  if (status === 'sent') {
    // Single checkmark - gray
    return (
      <Ionicons
        name="checkmark"
        size={size}
        color={Colors.gray.medium}
        style={styles.checkmark}
      />
    );
  }

  // Double checkmark - blue (read)
  return (
    <Ionicons
      name="checkmark-done"
      size={size}
      color="#34B7F1" // WhatsApp blue for read status
      style={styles.checkmark}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyBox: {
    borderColor: Colors.gray.medium,
    backgroundColor: 'transparent',
  },
  checkmark: {
    marginLeft: 0, // Will be controlled by parent
  },
});

export default MessageStatusIndicator;


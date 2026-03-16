import React, { useEffect } from 'react';
import { Pressable, StyleSheet, View, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import Typography from '@/components/formatting/Typography';
import { Colors } from '@/constants/Colors';
import { Ionicons } from '@expo/vector-icons';
import Modal from 'react-native-modal';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface MessageOption {
  id: string;
  label: string;
  icon: string;
  onPress: () => void;
  color?: string;
}

interface MessageOptionsModalProps {
  visible: boolean;
  onClose: () => void;
  options: MessageOption[];
  messagePosition?: { x: number; y: number };
  isCurrentUser?: boolean;
}

const MessageOptionsModal: React.FC<MessageOptionsModalProps> = ({
  visible,
  onClose,
  options,
  messagePosition,
  isCurrentUser = false,
}) => {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(20);

  useEffect(() => {
    if (visible) {
      // Animate in
      scale.value = withSpring(1, {
        damping: 15,
        stiffness: 200,
      });
      opacity.value = withTiming(1, {
        duration: 200,
        easing: Easing.out(Easing.ease),
      });
      translateY.value = withSpring(0, {
        damping: 15,
        stiffness: 200,
      });
    } else {
      // Animate out
      scale.value = withTiming(0, {
        duration: 150,
        easing: Easing.in(Easing.ease),
      });
      opacity.value = withTiming(0, {
        duration: 150,
      });
      translateY.value = withTiming(20, {
        duration: 150,
      });
    }
  }, [visible]);

  const animatedContainerStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: scale.value },
        { translateY: translateY.value },
      ],
      opacity: opacity.value,
    };
  });

  // Calculate position - show on left for received messages, right for sent
  const modalStyle: any = {};
  if (messagePosition) {
    // Position modal near the message
    // For sent messages (right side), show menu on the right
    // For received messages (left side), show menu on the left
    const horizontalOffset = isCurrentUser ? -120 : 0; // Adjust based on message side
    modalStyle.position = 'absolute';
    modalStyle.top = messagePosition.y - 100; // Adjust vertical position
    modalStyle.left = isCurrentUser ? undefined : messagePosition.x + horizontalOffset;
    modalStyle.right = isCurrentUser ? SCREEN_WIDTH - messagePosition.x + 20 : undefined;
  }

  return (
    <Modal
      isVisible={visible}
      onBackdropPress={onClose}
      onBackButtonPress={onClose}
      backdropOpacity={0.3}
      backdropTransitionOutTiming={0}
      animationIn="fadeIn"
      animationOut="fadeOut"
      style={styles.modal}
      useNativeDriverForBackdrop
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <Animated.View
          style={[
            styles.modalContainer,
            modalStyle,
            animatedContainerStyle,
          ]}
        >
          {options.map((option, index) => (
            <Pressable
              key={option.id}
              style={[
                styles.optionItem,
                index === options.length - 1 && styles.lastOptionItem,
              ]}
              onPress={() => {
                option.onPress();
                onClose();
              }}
            >
              <Ionicons
                name={option.icon as any}
                size={20}
                color={option.color || Colors.white.light}
                style={styles.icon}
              />
              <Typography
                size={16}
                weight="400"
                color={option.color || Colors.white.light}
              >
                {option.label}
              </Typography>
            </Pressable>
          ))}
        </Animated.View>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modal: {
    margin: 0,
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
  },
  overlay: {
    flex: 1,
    width: '100%',
  },
  modalContainer: {
    backgroundColor: Colors.primary.main,
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 4,
    minWidth: 160,
    borderWidth: 0.5,
    borderColor: Colors.gray.dark,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.gray.dark,
  },
  lastOptionItem: {
    borderBottomWidth: 0,
  },
  icon: {
    marginRight: 12,
  },
});

export default MessageOptionsModal;



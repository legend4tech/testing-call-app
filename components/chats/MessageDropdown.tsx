import Typography from '@/components/formatting/Typography';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import React, { useEffect } from 'react';
import { Dimensions, Modal, Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');


interface MessageDropdownOption {
  text: string;
  icon?: string;
  iconComponent?: React.ComponentType<any>; // Custom icon component
  onPress: () => void;
  isDestructive?: boolean;
  withSeparator?: boolean;
  isStatus?: boolean; // Special styling for Status option
  statusText?: string; // Additional text for Status (e.g., "47 Hug × 19 Hug")
}

interface MessageDropdownProps {
  visible: boolean;
  onClose: () => void;
  options: MessageDropdownOption[];
  isCurrentUser: boolean;
  messageLayout?: { x: number; y: number; width: number; height: number };
  audioPlayerContent?: React.ReactNode; // Audio player content to render above blur
  messageContent?: React.ReactNode; // Text message content to render above blur
  scrollOffset?: number; // Optional scroll offset to animate message up
}

const MessageDropdown: React.FC<MessageDropdownProps> = ({
  visible,
  onClose,
  options,
  isCurrentUser,
  messageLayout,
  audioPlayerContent,
  messageContent,
  scrollOffset = 0,
}) => {
  const insets = useSafeAreaInsets();
  
  // Animation starts from the audio player position (translateY: -20) and slides down to visible (translateY: 0)
  // This creates the effect of sliding from the component
  // Also animate up if scrollOffset is provided (message was scrolled up)
  const translateY = useSharedValue(-20);
  const messageTranslateY = useSharedValue(0); // For animating message up when scrolled
  const dropdownTranslateY = useSharedValue(0); // For animating dropdown up together with message
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.9);

  useEffect(() => {
    if (visible) {
      // If scrollOffset is provided, animate message and dropdown up together
      // Since audio player is positioned relative to dropdown, we only need to animate dropdown
      // The audio player will follow because its position is calculated from dropdown's top
      if (scrollOffset > 0) {
        // Animate dropdown up by scroll offset - use withTiming to prevent bounce
        dropdownTranslateY.value = withTiming(-scrollOffset, {
          duration: 150,
          easing: Easing.out(Easing.ease),
        });
        // Also animate message up to keep them together
        messageTranslateY.value = withTiming(-scrollOffset, {
          duration: 150,
          easing: Easing.out(Easing.ease),
        });
      } else {
        // Reset animations if no scroll offset
        dropdownTranslateY.value = 0;
        messageTranslateY.value = 0;
      }
      
      // Slide down from slightly above (where audio player is) to visible position
      translateY.value = withTiming(0, {
        duration: 150,
        easing: Easing.out(Easing.ease),
      });
      opacity.value = withTiming(1, {
        duration: 150,
        easing: Easing.out(Easing.ease),
      });
      scale.value = withTiming(1, {
        duration: 150,
        easing: Easing.out(Easing.ease),
      });
    } else {
      // Reset message and dropdown positions
      messageTranslateY.value = withTiming(0, {
        duration: 200,
      });
      dropdownTranslateY.value = withTiming(0, {
        duration: 200,
      });
      
      // Slide back up slightly (towards audio player)
      translateY.value = withTiming(-20, {
        duration: 200,
        easing: Easing.in(Easing.ease),
      });
      opacity.value = withTiming(0, {
        duration: 200,
      });
      scale.value = withTiming(0.9, {
        duration: 200,
      });
    }
  }, [visible, scrollOffset]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateY: translateY.value + dropdownTranslateY.value }, // Combine slide-down animation with scroll-up animation
        { scale: scale.value },
      ],
      opacity: opacity.value,
    };
  });

  // Animated style for message content (audio player or text message)
  const messageAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateY: messageTranslateY.value },
      ],
    };
  });

  // Always show blur view when visible, even if options are empty (for debugging)
  // But don't show dropdown menu if no options
  if (!visible) {
    return null;
  }
  
  // If no options, still show blur but no menu (for debugging)
  if (options.length === 0) {
    console.log('⚠️ MessageDropdown: visible is true but options.length is 0!');
  }

  // Debug logs
  console.log('🎯 MessageDropdown render:', {
    visible,
    optionsLength: options.length,
    hasMessageLayout: !!messageLayout,
    hasAudioPlayerContent: !!audioPlayerContent,
    hasMessageContent: !!messageContent,
    messageLayout,
  });

  // Calculate position using window coordinates from measureInWindow
  // This ensures the dropdown renders on top of everything, not clipped by parent containers
  const { height: SCREEN_HEIGHT } = Dimensions.get('window');
  const menuWidth = 180;
  const menuHeight = options.length * 48 + 16; // Approximate height: 48px per item + padding
  const spacing = 8; // Space between message and menu (increased for better visibility)
  const messageHorizontalMargin = 16; // Messages have marginHorizontal: 16, match this for dropdown
  
  // Minimum safe top position - accounts for safe area + padding to prevent entering status bar
  const minSafeTop = insets.top + 20; // Safe area top + 20px padding
  
  let left: number | undefined;
  let right: number | undefined;
  let top: number = Math.max(100, minSafeTop); // Default fallback, ensure it's below safe area
  let messageContentTop: number = minSafeTop; // Initialize message content top position
  
  if (messageLayout) {
    // Calculate message content height (audio player or text message)
    const messageContentHeight = audioPlayerContent 
      ? messageLayout.height + 20 // Audio player has extra 20px height (10px top offset + 10px bottom padding)
      : messageLayout.height; // Text message uses original height
    
    // Calculate message top position (before scroll offset)
    const messageTop = audioPlayerContent 
      ? messageLayout.y - 10 // Audio player has 10px top offset
      : messageLayout.y; // Text message uses original y
    
    // Calculate message bottom position (before scroll offset)
    const messageBottom = audioPlayerContent 
      ? messageLayout.y + messageLayout.height + 10 // Audio player has extra 20px height (10px top offset + 10px bottom padding)
      : messageLayout.y + messageLayout.height; // Text message uses original height
    
    // Check if message is near the bottom BEFORE applying scroll offset
    // If message is in the bottom 40% of screen, use 50% positioning to avoid status bar
    const messageBottomThreshold = SCREEN_HEIGHT * 0.6; // Bottom 40% of screen
    const isNearBottom = messageBottom > messageBottomThreshold;
    
    let calculatedTop: number;
    let calculatedMessageTop: number;
    
    // If message is near bottom, always use 50% positioning (ignore scrollOffset)
    if (isNearBottom) {
      // Position dropdown at 50% of screen height
      const screenCenter = SCREEN_HEIGHT / 2;
      calculatedTop = screenCenter;
      // Position message content above dropdown
      calculatedMessageTop = calculatedTop - messageContentHeight - spacing;
      
      // Ensure message content doesn't go above safe area even at 50%
      if (calculatedMessageTop < minSafeTop) {
        calculatedMessageTop = minSafeTop;
        calculatedTop = calculatedMessageTop + messageContentHeight + spacing;
      }
    } else {
      // Normal positioning: position dropdown below message
      calculatedTop = messageBottom + spacing;
      
      // Adjust top position based on scroll offset (message moved up, so dropdown should move up too)
      if (scrollOffset > 0) {
        calculatedTop = calculatedTop - scrollOffset; // Move dropdown up by the same amount as the message
      }
      
      // Calculate where message content would be positioned (above dropdown)
      calculatedMessageTop = calculatedTop - messageContentHeight - spacing;
      
      // Check if content would go into status bar after scroll offset
      if (calculatedMessageTop < minSafeTop) {
        // Use 50% positioning instead
        const screenCenter = SCREEN_HEIGHT / 2;
        calculatedTop = screenCenter;
        calculatedMessageTop = calculatedTop - messageContentHeight - spacing;
        if (calculatedMessageTop < minSafeTop) {
          calculatedMessageTop = minSafeTop;
          calculatedTop = calculatedMessageTop + messageContentHeight + spacing;
        }
      } else {
        // Normal positioning: ensure dropdown doesn't go off screen at the bottom
        if (calculatedTop + menuHeight > SCREEN_HEIGHT - insets.bottom - 100) {
          // Position above message instead
          const adjustedMessageTop = messageTop - (scrollOffset > 0 ? scrollOffset : 0);
          calculatedTop = adjustedMessageTop - menuHeight - spacing;
          
          // Recalculate message content position
          calculatedMessageTop = calculatedTop - messageContentHeight - spacing;
          
          // If this would also enter status bar, use 50% positioning
          if (calculatedMessageTop < minSafeTop) {
            const screenCenter = SCREEN_HEIGHT / 2;
            calculatedTop = screenCenter;
            calculatedMessageTop = calculatedTop - messageContentHeight - spacing;
            if (calculatedMessageTop < minSafeTop) {
              calculatedMessageTop = minSafeTop;
              calculatedTop = calculatedMessageTop + messageContentHeight + spacing;
            }
          }
        }
      }
    }
    
    // Final safety checks: ensure BOTH are never above safe area
    top = Math.max(calculatedTop, minSafeTop);
    messageContentTop = Math.max(calculatedMessageTop, minSafeTop);
    
    // Always ensure spacing is maintained between message and dropdown
    // This handles both clamped and non-clamped cases
    const minDropdownTop = messageContentTop + messageContentHeight + spacing;
    if (top < minDropdownTop) {
      top = minDropdownTop;
    }
    
    if (isCurrentUser) {
      // For sent messages (right side), align menu to match message's right margin (16px from right edge)
      // Messages have marginHorizontal: 16, so dropdown should also have 16px from right edge
      right = messageHorizontalMargin;
    } else {
      // For received messages (left side), align menu to match message's left margin (16px from left edge)
      // Messages have marginHorizontal: 16, so dropdown should also have 16px from left edge
      left = messageHorizontalMargin;
      // Ensure menu doesn't go off screen
      if (left + menuWidth > SCREEN_WIDTH - messageHorizontalMargin) {
        left = SCREEN_WIDTH - menuWidth - messageHorizontalMargin;
      }
    }
  } else {
    // Default positioning if no layout - match message margin
    if (isCurrentUser) {
      right = messageHorizontalMargin;
    } else {
      left = messageHorizontalMargin;
    }
  }

  console.log('🎯 MessageDropdown returning Modal with visible:', visible);
  
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent={true}
    >
      <View style={[StyleSheet.absoluteFill, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        {/* Blur overlay covering entire screen - creates spotlight effect */}
        {/* This should ALWAYS be visible when Modal is visible */}
        <BlurView
          intensity={Platform.OS === 'ios' ? 80 : 50}
          tint="dark"
          style={StyleSheet.absoluteFill}
        >
          {/* Dark overlay for better contrast and spotlight effect */}
          <View 
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: 'rgba(0, 0, 0, 0.5)' }
            ]} 
          />
        </BlurView>

        {/* Backdrop to close dropdown when tapping outside */}
        {/* This must be after blur but message content and dropdown will be on top and block it */}
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          activeOpacity={1}
          onPress={() => {
            console.log('🎯 Backdrop pressed, closing dropdown');
            onClose();
          }}
        />

      {/* Render audio player content above blur at its original position */}
      {/* Position it on top of the dropdown with spacing */}
      {audioPlayerContent && messageLayout && (() => {
        // Use the pre-calculated messageContentTop to ensure it never goes into status bar
        const audioPlayerTop = messageContentTop;
        const audioPlayerHeight = messageLayout.height + 20; // paddingVertical: 10 top + 10 bottom = 20
        
        return (
          <Animated.View
            style={[
              {
                position: 'absolute',
                top: audioPlayerTop, // Position above dropdown
                // For current user (right-aligned), use right positioning to match dropdown
                // For other user (left-aligned), use left positioning
                ...(isCurrentUser 
                  ? { 
                      right: messageHorizontalMargin, // Match message's right margin (16px)
                    }
                  : { 
                      left: messageHorizontalMargin, // Match message's left margin (16px)
                    }
                ),
                // Add padding to dimensions since the wrapper in ChatBoard has padding
                // paddingVertical: 10 top + 10 bottom = 20, paddingHorizontal: 16 left + 16 right = 32
                width: messageLayout.width + 32, // paddingHorizontal: 16 left + 16 right = 32
                height: audioPlayerHeight,
                zIndex: 10001, // Higher z-index than dropdown to ensure it's on top
                elevation: 10001,
                backgroundColor: isCurrentUser ? '#0D5FB0' : '#141414',
                // borderRadius: 16,
                borderBottomLeftRadius: 16,
                borderTopRightRadius: 16,
                paddingHorizontal: 16,
                borderTopLeftRadius: 16,
                paddingVertical: 10,
                // Ensure it matches the original container exactly
                justifyContent: 'flex-start',
                overflow: 'hidden',
              },
              messageAnimatedStyle,
            ]}
            pointerEvents="box-none" // Allow touches to pass through to backdrop, but keep children interactive
          >
            {/* Wrap content to ensure it fills the exact height */}
            <View style={{ width: '100%', flex: 1 }}>
              {audioPlayerContent}
            </View>
          </Animated.View>
        );
      })()}

      {/* Dropdown positioned absolutely on screen - slides down from message position */}
      {/* This appears below the message (audio player or text message) */}
      {/* Render dropdown FIRST so message content can be rendered on top */}
      <Animated.View 
        style={[
          styles.container,
          {
            position: 'absolute',
            top: top,
            left: left !== undefined ? left : undefined,
            right: right !== undefined ? right : undefined,
            width: menuWidth,
            zIndex: 10000, // Lower z-index than message content so message appears on top
            elevation: 10000, // For Android
          },
          animatedStyle,
        ]}
        pointerEvents="box-none"
        collapsable={false}
      >
        {options.length > 0 && (
          <View style={styles.menuContainer} pointerEvents="auto">
            {options.map((option, index) => (
              <React.Fragment key={index}>
                {index > 0 && (
                  <View style={styles.separator} />
                )}
                <TouchableOpacity
                  style={[
                    styles.optionItem,
                    index === options.length - 1 && styles.lastOptionItem,
                  ]}
                  onPress={() => {
                    option.onPress();
                    onClose();
                  }}
                  activeOpacity={0.7}
                >
                  {option.iconComponent ? (
                    <View style={styles.icon}>
                      <option.iconComponent width={18} height={18} stroke="#F7F7F7" />
                    </View>
                  ) : option.icon ? (
                    <Ionicons
                      name={option.icon as any}
                      size={18}
                      color="#FFFFFF"
                      style={styles.icon}
                    />
                  ) : null}
                  <Typography
                    size={15}
                    weight="400"
                    color="#FFFFFF"
                  >
                    {option.text}
                  </Typography>
                </TouchableOpacity>
              </React.Fragment>
            ))}
          </View>
        )}
      </Animated.View>

      {/* Render text message content above blur */}
      {/* Position it on top of the dropdown with spacing - they animate together */}
      {messageContent && messageLayout && !audioPlayerContent && (() => {
        // Use the pre-calculated messageContentTop to ensure it never goes into status bar
        const messageTop = messageContentTop;
        const messageHeight = messageLayout.height;
        
        return (
          <Animated.View
            style={[
              {
                position: 'absolute',
                top: messageTop, // Position above dropdown
                ...(isCurrentUser 
                  ? { 
                      right: messageHorizontalMargin, // Match message's right margin (16px)
                    }
                  : { 
                      left: messageHorizontalMargin, // Match message's left margin (16px)
                    }
                ),
                width: messageLayout.width,
                maxWidth: '80%',
                minHeight: messageHeight,
                zIndex: 10002, // Higher z-index than dropdown to ensure it's on top
                elevation: 10002,
                overflow: 'visible',
                justifyContent: 'flex-start',
                alignItems: 'flex-start',
                paddingBottom: spacing, // Add padding at bottom to ensure spacing is always visible
              },
              messageAnimatedStyle,
            ]}
            pointerEvents="auto" // Block backdrop touches on message area
          >
            <View style={{ width: '100%', minHeight: '100%', flexShrink: 0, marginBottom: spacing }}>
              {messageContent}
            </View>
          </Animated.View>
        );
      })()}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
  },
  container: {
    // Position will be set dynamically based on audio player position
    overflow: 'visible',
  },
  menuContainer: {
    backgroundColor: '#141414', // Dark gray background
    borderRadius: 12,
    paddingVertical: 8,
    minWidth: 180,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 10,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  lastOptionItem: {
    borderBottomWidth: 0,
  },
  separator: {
    height: 1,
    // backgroundColor: '#A855F7', 
    marginVertical: 0,
    marginHorizontal: 16,
    opacity: 0.3, // Make it appear more like a dotted line
  },
  icon: {
    marginRight: 12,
  },
  statusContainer: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'flex-start',
    width: '100%',
  },
  statusTextContainer: {
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginTop: 4,
    alignSelf: 'stretch',
  },
});

export default MessageDropdown;


import React, { useState } from 'react';
import {
  Modal,
  View,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';
import Typography from '@/components/formatting/Typography';
import AppButton from '@/components/buttons/AppButton';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface ImagePreviewModalProps {
  visible: boolean;
  imageUri: string | null;
  onSend: () => void;
  onCancel: () => void;
}

const ImagePreviewModal: React.FC<ImagePreviewModalProps> = ({
  visible,
  imageUri,
  onSend,
  onCancel,
}) => {
  const insets = useSafeAreaInsets();
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 });

  React.useEffect(() => {
    if (visible && imageUri) {
      Image.getSize(
        imageUri,
        (width, height) => {
          const screenAspect = SCREEN_WIDTH / SCREEN_HEIGHT;
          const imageAspect = width / height;
          
          let displayWidth = SCREEN_WIDTH;
          let displayHeight = SCREEN_HEIGHT * 0.6; // Leave space for buttons
          
          if (imageAspect > screenAspect) {
            // Image is wider than screen
            displayHeight = SCREEN_WIDTH / imageAspect;
          } else {
            // Image is taller than screen
            displayWidth = displayHeight * imageAspect;
          }
          
          // Ensure it fits within screen bounds
          if (displayWidth > SCREEN_WIDTH) {
            displayWidth = SCREEN_WIDTH;
            displayHeight = SCREEN_WIDTH / imageAspect;
          }
          
          setImageSize({ width: displayWidth, height: displayHeight });
        },
        (error) => {
          console.error('Error getting image size:', error);
          setImageSize({ width: SCREEN_WIDTH, height: SCREEN_HEIGHT * 0.5 });
        }
      );
    }
  }, [visible, imageUri]);

  if (!visible || !imageUri) return null;

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onCancel}
      statusBarTranslucent
    >
      <View style={styles.container}>
        {/* Header with close button */}
        <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
          <TouchableOpacity
            onPress={onCancel}
            style={styles.closeButton}
          >
            <Ionicons name="close" size={28} color={Colors.white.main} />
          </TouchableOpacity>
        </View>

        {/* Image preview */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: imageUri }}
            style={[
              styles.image,
              {
                width: imageSize.width || SCREEN_WIDTH,
                height: imageSize.height || SCREEN_HEIGHT * 0.5,
              },
            ]}
            resizeMode="contain"
          />
        </View>

        {/* Action buttons */}
        <View style={[styles.footer, { paddingBottom: insets.bottom + 20 }]}>
          <AppButton
            variant="secondary"
            title="Cancel"
            handlePress={onCancel}
            style={styles.cancelButton}
          />
          <AppButton
            variant="primary"
            title="Send"
            handlePress={onSend}
            style={styles.sendButton}
          />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  closeButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 20,
    padding: 8,
  },
  imageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  image: {
    borderRadius: 8,
  },
  footer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 12,
  },
  cancelButton: {
    flex: 1,
  },
  sendButton: {
    flex: 1,
  },
});

export default ImagePreviewModal;


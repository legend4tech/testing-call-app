import * as ImagePicker from 'expo-image-picker';
import { ImagePickerResult } from 'expo-image-picker';
import { Alert, Linking, Platform } from 'react-native';


interface PickImageProps {
  mode: 'gallery' | 'camera';
  aspect?: [number, number];
  quality: number;
  mediaTypes?: ImagePicker.MediaType[];
  allowsEditing: boolean;
  cameraType?: ImagePicker.CameraType;
}
const handleNotGranted = (mode: 'gallery' | 'camera') => {
  Alert.alert(
    'Permission Required',
    `${mode === 'camera' ? 'Camera' : 'Gallery'} permission is required to ${mode === 'camera' ? 'take photos' : 'select images'}. Please enable it in your device settings.`,
    [
      { text: 'Cancel', style: 'cancel' },
      { 
        text: 'Open Settings', 
        onPress: () => {
          if (Platform.OS === 'android') {
            Linking.openSettings();
          }
        }
      }
    ]
  );
}
/**
 * Pick an image from gallery or camera with optional editing/cropping
 * @param {PickImageProps} params - Configuration options
 * @param {'gallery' | 'camera'} params.mode - Source of the image
 * @param {[number, number]} [params.aspect] - An array with two entries [x, y] specifying the aspect ratio to maintain if the user is allowed to edit the image
 * @param {number} params.quality - Image quality (0-1)
 * @param {ImagePicker.MediaType[]} [params.mediaTypes] - Allowed media types
 * @param {boolean} params.allowsEditing - Whether to show crop/edit UI after selection
 * @param {ImagePicker.CameraType} [params.cameraType] - Front or back camera (defaults to front)
 * @returns {Promise<ImagePickerResult | null>} The picked image result or null if cancelled/error
 */
export const pickImage = async (params: PickImageProps) => {
  let result: ImagePickerResult;
  try{
    if(params.mode === 'gallery'){
      const { status: currentStatus } = await ImagePicker.getMediaLibraryPermissionsAsync();
      let finalStatus = currentStatus;
      if(currentStatus !== 'granted'){
        const { status: requestedStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        finalStatus = requestedStatus;
      }
      if(finalStatus !== 'granted'){
        handleNotGranted('gallery');
        return null;
      }
      result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: params.mediaTypes,
        allowsEditing: params.allowsEditing,
        aspect: params.aspect,
        quality: params.quality,
      });
      return result;
    }else{
      const { status: currentStatus } = await ImagePicker.getCameraPermissionsAsync();
      
      let finalStatus = currentStatus;
      
      // Only request if not already granted
      if (currentStatus !== 'granted') {
        const { status: requestedStatus } = await ImagePicker.requestCameraPermissionsAsync();
        finalStatus = requestedStatus;
      }
      if(finalStatus !== 'granted'){
        handleNotGranted('camera');
        return null;
      }
      result = await ImagePicker.launchCameraAsync({
        cameraType: params.cameraType ?? ImagePicker.CameraType.front,
        allowsEditing: params.allowsEditing,
        aspect: params.aspect ?? undefined,
        quality: params.quality,
      });
      return result;
    }
  }catch(error){
    console.error("Error in pickImage:", error);
    return null;
  }
}

export const globalProfileImage = async (mode: 'gallery' | 'camera') => {
  return await pickImage({
    mode,
    aspect: [1, 1],
    quality: 0.7,
    allowsEditing: true,
  })
}
export const bannerImage = async () => {
  return await pickImage({
    mode: 'gallery',
    aspect: [16, 9],
    quality: 0.7,
    allowsEditing: true,
    mediaTypes: ["images"],
  })
}
export const pickBannerImage = async () => {
  return await pickImage({
    mode: 'gallery',
    aspect: [16, 9],
    quality: 0.7,
    allowsEditing: false,
    mediaTypes: ["images"],
  })
}
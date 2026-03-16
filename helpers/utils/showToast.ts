import Toast from "react-native-toast-message";

type ToastType = 'success' | 'error';
/** Default 3000ms. Use longer duration (e.g. 6000) for error messages that need time to read. */
const showToast = (type: ToastType, message: string, title?: string, visibilityTime?: number) => {
  const duration = visibilityTime ?? (type === 'error' ? 6000 : 3000);
  Toast.show({
    type: type,
    position: 'top',
    visibilityTime: duration,
    autoHide: true,
    topOffset: 50,
    // Use the actual message as text1, or title if provided
    text1: title || message,
    // If title is provided, use message as text2, otherwise don't show text2
    text2: title ? message : undefined,
  });
};

export default showToast;

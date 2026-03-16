import { Colors } from '@/constants/Colors'
import { router } from 'expo-router'
import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { Alert, Animated, Dimensions, Linking, StyleSheet, TouchableOpacity, View } from 'react-native'
import { Camera, useCameraDevices, useCodeScanner } from 'react-native-vision-camera'
import Typography from '@/components/formatting/Typography'
import { Flashcon } from '../icons/FlashIcon'
import { ImageUpload } from '../icons/ImageUpload'
import ScanResult from '../modals/ScanResult'

const { height } = Dimensions.get('window')

type CameraPermissionStatus = 'granted' | 'not-determined' | 'denied' | 'restricted'

export interface UserQrCodeScannerRef {
  startScanning: () => void;
  stopScanning: () => void;
  isScanning: boolean;
}

interface UserQrCodeScannerProps {
  onCodeScanned?: (value: string | undefined) => void;
  onImageUpload: () => void;
}

const UserQrCodeScanner = forwardRef<UserQrCodeScannerRef, UserQrCodeScannerProps>(({ onCodeScanned, onImageUpload }, ref) => {
  const scanLineAnimation = useRef(new Animated.Value(0)).current;
  const [isScanning, setIsScanning] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState<CameraPermissionStatus>('not-determined');
  const devices = useCameraDevices();
  const device = devices.find((d) => d.position === 'back');
  const [userFound, setUserFound] = useState(false);
  const [showScanResult, setShowScanResult] = useState(false);
  const [scannedValue, setScannedValue] = useState<string>('');
  const [lastScannedTime, setLastScannedTime] = useState<number>(0);

  // Expose methods to parent component
  useImperativeHandle(ref, () => ({
    startScanning: () => {
      setIsScanning(true);
    },
    stopScanning: () => {
      setIsScanning(false);
      scanLineAnimation.stopAnimation();
    },
    isScanning,
  }));

  useEffect(() => {
    checkCameraPermission();
  });

  const checkCameraPermission = async () => {
    const permission = await Camera.getCameraPermissionStatus();
    setPermissionStatus(permission);
    
    if (permission === 'not-determined') {
      requestCameraPermission();
    }
  };

  const requestCameraPermission = async () => {
    const permission = await Camera.requestCameraPermission();
    setPermissionStatus(permission === 'granted' ? 'granted' : 'denied');
    
    if (permission === 'denied') {
      showPermissionDeniedAlert();
    }
  };

  const showPermissionDeniedAlert = () => {
    Alert.alert(
      'Camera Permission Required',
      'This app needs camera access to scan QR codes. Please enable camera permission in your device settings.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Open Settings',
          onPress: () => Linking.openSettings(),
        },
        {
          text: 'Try Again',
          onPress: () => requestCameraPermission(),
        }
      ]
    );
  };

  const showPermissionRestrictedAlert = () => {
    Alert.alert(
      'Camera Access Restricted',
      'Camera access is restricted on this device. Please check your device restrictions or parental controls.',
      [
        {
          text: 'OK',
          style: 'default',
        }
      ]
    );
  };

  useEffect(() => {
    const startAnimation = () => {
      if (isScanning) {
        Animated.loop(
          Animated.sequence([
            Animated.timing(scanLineAnimation, {
              toValue: 1,
              duration: 2000,
              useNativeDriver: true,
            }),
            Animated.timing(scanLineAnimation, {
              toValue: 0,
              duration: 2000,
              useNativeDriver: true,
            }),
          ])
        ).start();
      } else {
        scanLineAnimation.stopAnimation();
      }
    };

    startAnimation();
  }, [scanLineAnimation, isScanning]);

  const codeScanner = useCodeScanner({
    codeTypes: ['qr', 'ean-13'],
    onCodeScanned: (codes) => {
      if (codes.length > 0 && isScanning) {
        const currentTime = Date.now();
        const qrValue = codes[0].value;
        
        // Prevent duplicate scans within 2 seconds
        if (currentTime - lastScannedTime < 2000 && scannedValue === qrValue) {
          return;
        }
        
        setLastScannedTime(currentTime);
        setScannedValue(qrValue ?? '');
        setIsScanning(false);
        
        // Show scan result
        setShowScanResult(true);
        setUserFound(true)
        
        if (onCodeScanned) {
          onCodeScanned(qrValue);
        }
      }
    }
  });

  const scanLineTranslateY = scanLineAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, height * 0.35 - 10], 
  });

  // Handle different permission states
  if (permissionStatus === 'denied') {
    return (
      <View style={styles.permissionContainer}>
        <Typography size={18} weight='600' color={Colors.white.dark} style={{ textAlign: 'center', marginBottom: 16 }}>
          Camera Permission Denied
        </Typography>
        <Typography size={14} weight='400' color={Colors.gray.medium} style={{ textAlign: 'center', marginBottom: 24 }}>
          To scan QR codes, please allow camera access in your device settings.
        </Typography>
        <TouchableOpacity style={styles.permissionButton} onPress={() => requestCameraPermission()}>
          <Typography size={16} weight='600' color={Colors.white.mediumLight}>
            Request Permission
          </Typography>
        </TouchableOpacity>
        <TouchableOpacity style={styles.settingsButton} onPress={() => Linking.openSettings()}>
          <Typography size={16} weight='600' color={Colors.primary.blue}>
            Open Settings
          </Typography>
        </TouchableOpacity>
      </View>
    );
  }

  if (permissionStatus === 'restricted') {
    return (
      <View style={styles.permissionContainer}>
        <Typography size={18} weight='600' color={Colors.white.dark} style={{ textAlign: 'center', marginBottom: 16 }}>
          Camera Access Restricted
        </Typography>
        <Typography size={14} weight='400' color={Colors.gray.medium} style={{ textAlign: 'center' }}>
          Camera access is restricted on this device. Please check your device restrictions or parental controls.
        </Typography>
        <TouchableOpacity style={styles.settingsButton} onPress={() => showPermissionRestrictedAlert()}>
          <Typography size={16} weight='600' color={Colors.primary.blue}>
            Learn More
          </Typography>
        </TouchableOpacity>
      </View>
    );
  }

  if (permissionStatus === 'not-determined') {
    return (
      <View style={styles.permissionContainer}>
        <Typography size={16} weight='400' color={Colors.white.dark}>
          Requesting camera permission...
        </Typography>
      </View>
    );
  }

  if (!device) {
    return (
      <View style={styles.permissionContainer}>
        <Typography size={16} weight='400' color={Colors.white.dark}>
          No camera device found
        </Typography>
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      <Typography size={16} weight='400' color={Colors.white.dark}>
        {isScanning ? "Scanning QR code..." : showScanResult ? "QR Code Found!" : "Ready to scan QR code"}
      </Typography>

      <View style={styles.scannerContainer}>
        <Camera
          style={StyleSheet.absoluteFill}
          device={device}
          isActive={permissionStatus === 'granted'}
          codeScanner={isScanning ? codeScanner : undefined}
        />
        
        <View style={styles.topLeftCornerBorder} />
        <View style={styles.topRightCornerBorder} />

        {isScanning && (
          <Animated.View 
            style={[
              styles.centerBorder,
              {
                transform: [{ translateY: scanLineTranslateY }]
              }
            ]} 
          />
        )}

        <View style={styles.bottomLeftCornerBorder} />
        <View style={styles.bottomRightCornerBorder} />
      </View>

      <View style={styles.actionButtons}>
        <TouchableOpacity onPress={() => setIsScanning(!isScanning)}>
          <Flashcon/>
        </TouchableOpacity>
        <TouchableOpacity onPress={onImageUpload}>
          <ImageUpload/>
        </TouchableOpacity>
      </View>

      <ScanResult 
        visible={showScanResult} 
        title={userFound ? 'Save Contact' : 'Okay'}
        onClose={() => setShowScanResult(false)} 
        onSaveContact={() => {
          setShowScanResult(false);
          router.push('/(call)/DefaultCall');
        }} 
        userFound={userFound}
      />
    </View>
  )
});

UserQrCodeScanner.displayName = 'UserQrCodeScanner';

export default UserQrCodeScanner

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
    flex: 1,
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  permissionButton: {
    backgroundColor: Colors.primary.blue,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  settingsButton: {
    borderWidth: 1,
    borderColor: Colors.primary.blue,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  scannerContainer: {
    marginTop: 24,
    position: 'relative',
    height: height * 0.35,
    width: '100%',
    overflow: 'hidden',
    borderRadius: 30,
  },
  inactiveOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 5,
  },
  centerBorder: {
    position: 'absolute',
    height: 10,
    width: '80%',
    backgroundColor: '#1288FC',
    shadowColor: '#1288FC',
    alignSelf: 'center',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 5,
    zIndex: 10,
  },
  actionButtons: {
    position: 'absolute',
    top: '60%',
    flexDirection: 'column',
    gap: 40,
  },
  topLeftCornerBorder: {
    position: 'absolute',
    borderTopWidth: 10,
    borderLeftWidth: 10,
    borderColor: '#1288FC',
    width: '10%',
    height: height * 0.04,
    borderTopLeftRadius: 30,
    left: 0,
    top: 0,
    zIndex: 10,
  },
  topRightCornerBorder: {
    position: 'absolute',
    borderTopWidth: 10,
    borderRightWidth: 10,
    borderColor: '#1288FC',
    width: '10%',
    height: height * 0.04,
    borderTopRightRadius: 30,
    right: 0,
    top: 0,
    zIndex: 10,
  },
  bottomLeftCornerBorder: {
    position: 'absolute',
    borderBottomWidth: 10,
    borderLeftWidth: 10,
    borderColor: '#1288FC',
    width: '10%',
    height: height * 0.04,
    borderBottomLeftRadius: 30,
    left: 0,
    bottom: 0,
    zIndex: 10,
  },
  bottomRightCornerBorder: {
    position: 'absolute',
    borderBottomWidth: 10,
    borderRightWidth: 10,
    borderColor: '#1288FC',
    width: '10%',
    height: height * 0.04,
    borderBottomRightRadius: 30,
    right: 0,
    bottom: 0,
    zIndex: 10,
  },
  successOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 15,
    borderRadius: 30,
  },
});
import BackButton from '@/components/buttons/BackButton'
import Typography from '@/components/formatting/Typography'
import { Flashcon } from '@/components/icons/FlashIcon'
import { ImageUpload } from '@/components/icons/ImageUpload'
import ScanNotificationModal from '@/components/modals/ScanNotificationModal'
import ScanResult from '@/components/modals/ScanResult'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import { router } from 'expo-router'
import React, { useEffect, useRef, useState } from 'react'
import { Alert, Dimensions, Linking, StyleSheet, TouchableOpacity, View } from 'react-native'
import { Camera, CameraPermissionStatus, useCameraDevices, useCodeScanner } from 'react-native-vision-camera'

const { height } = Dimensions.get('window')

const NewChatCodeScane = () => {
  const goBack = () => router.back()
  const [permissionStatus, setPermissionStatus] = useState<CameraPermissionStatus>('not-determined');
  const [showNotificationModal, setShowNotificationModal] = useState(true);
  const [isScanning, setIsScanning] = useState(false);
  const [showScanResult, setShowScanResult] = useState(false);
  const [userFound, setUserFound] = useState(false);
  const [scannedValue, setScannedValue] = useState<string>('');
  
  const devices = useCameraDevices();
  const device = devices.find((d) => d.position === 'back');
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    checkCameraPermission();
  }, []);

  // Auto-stop camera after 5 minutes of inactivity
  useEffect(() => {
    if (isScanning) {
      timeoutRef.current = setTimeout(() => {
        setIsScanning(false);
        Alert.alert('Scanner Timeout', 'Camera stopped after 5 minutes of inactivity');
      }, 5 * 60 * 1000); // 5 minutes
    } else {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [isScanning]);

  const checkCameraPermission = async () => {
    const permission = await Camera.getCameraPermissionStatus();
    setPermissionStatus(permission);
    
    if (permission === 'not-determined') {
      const newPermission = await Camera.requestCameraPermission();
      setPermissionStatus(newPermission === 'granted' ? 'granted' : 'denied');
    }
  };

  const startScanning = () => {
    if (permissionStatus === 'granted') {
      setShowNotificationModal(false);
      setIsScanning(true);
    } else {
      Alert.alert(
        'Camera Permission Required',
        'Please enable camera permission to scan QR codes.',
        [{ text: 'Open Settings', onPress: () => Linking.openSettings() }]
      );
    }
  };

  const codeScanner = useCodeScanner({
    codeTypes: ['qr'],
    onCodeScanned: (codes) => {
      if (codes.length > 0 && isScanning) {
        const qrValue = codes[0].value;
        
        // Prevent multiple scans of the same code
        if (scannedValue === qrValue) return;
        
        setScannedValue(qrValue || '');
        setIsScanning(false);
        setShowScanResult(true);
        setUserFound(true);
        
      }
    }
  });

  if (permissionStatus === 'denied') {
    return (
      <Wrapper>
        <View style={styles.permissionContainer}>
          <Typography size={18} weight='600' color={Colors.white.dark} style={{ textAlign: 'center', marginBottom: 16 }}>
            Camera Permission Required
          </Typography>
          <Typography size={14} weight='400' color={Colors.gray.medium} style={{ textAlign: 'center', marginBottom: 24 }}>
            Please allow camera access in your device settings to scan QR codes.
          </Typography>
        </View>
      </Wrapper>
    );
  }

  const selectChatAndNavigate = (chatId: string|number, chatType: string) => {
    setShowScanResult(false);
    router.push({
        pathname: "/(chats)/ChatBoard",
        params: { chatId: chatId, chatType: chatType }
    })
 }

  return (
    <Wrapper>
      <View className="h-full w-full py-[10px] flex-1 bg-primary">
        <View className="flex-row items-center mb-4">
          <BackButton handlePress={goBack} otherStyles="width: 10%" />
          <Typography size={20} weight="700" style={{ marginLeft: 10, color: Colors.white.dark }}>
            QR Code Scanner
          </Typography>
        </View>

        <Typography size={16} weight='400' color={Colors.white.dark} style={{ marginBottom: 24 }}>
          Scan user`s KudiCall QR code
        </Typography>

        {isScanning && (
          <View style={styles.scannerContainer}>
            {device && (
              <Camera
                style={styles.camera}
                device={device}
                isActive={true}
                codeScanner={codeScanner}
              />
            )}
          </View>
        )}
      </View>

      <ScanNotificationModal 
        visible={showNotificationModal} 
        onClose={() => setShowNotificationModal(false)} 
        startScanning={startScanning} 
      />

      <ScanResult 
        visible={showScanResult} 
        title={userFound ? 'Chat' : 'Okay'}
        onClose={() => {
          setShowScanResult(false);
          setScannedValue('');
        }} 
        onSaveContact={() => selectChatAndNavigate(78, 'user')} 
        userFound={userFound}
      />

      <View style={styles.actionButtons}>
            <TouchableOpacity onPress={() => setIsScanning(!isScanning)}>
            <Flashcon/>
            </TouchableOpacity>
            <TouchableOpacity onPress={()=>{}}>
            <ImageUpload/>
            </TouchableOpacity>
        </View>
    </Wrapper>
  )
}

export default NewChatCodeScane

const styles = StyleSheet.create({
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  scannerContainer: {
    position: 'relative',
    height: 350,
    width: '100%',
    overflow: 'hidden',
    borderRadius: 8,
  },
  camera: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  actionButtons: {
    flexDirection: 'column',
    gap: 40,
    marginBottom: height * 0.1,
  },
});
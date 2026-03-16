import showToast from '@/helpers/utils/showToast';
import * as LocalAuthentication from 'expo-local-authentication';
import { useEffect, useState } from 'react';

const useBiometric = () => {
  const [isBiometricSupported, setIsBiometricSupported] = useState(false);
  const [biometricType, setBiometricType] = useState<string>('')
  const [isEnrolled, setIsEnrolled] = useState(false);

  useEffect(() => {
    (async () => {
      try{
        // check if the device supports biometrics
        const compatible = await LocalAuthentication.hasHardwareAsync();
        setIsBiometricSupported(compatible);
  
        // if biometric is supported , check the type
        if(compatible){
          const supported = await LocalAuthentication.supportedAuthenticationTypesAsync()
          if(supported.length > 0){
            if(supported.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)){
              setBiometricType('face')
            }else if(supported.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)){
              setBiometricType('fingerprint')
            } else if (supported.includes(LocalAuthentication.AuthenticationType.IRIS)) {
              setBiometricType('iris');
            }
          }
  
          // check if there are saved biometric on the device 
          const savedBiometric = await LocalAuthentication.isEnrolledAsync();
          setIsEnrolled(savedBiometric)
        }
      }catch(err){
        console.log(err)
      }
    })();
  }, []);
  const handleBiometricAuth = async () => {
    if(!isBiometricSupported) {
      showToast('error', 'Biometric authentication is not supported on your device')
      return false
    }
    
    if(!isEnrolled) {
      showToast('error', 'No biometric record found!!')
      return false
    }
    
    // perform authentication
    try{
      const biometricAuth = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Login to BetaCrypto',
        disableDeviceFallback: true,
        cancelLabel: 'Login with passcode'
      })
      return biometricAuth.success
    }catch(err){
      console.log(err)
      return false
    }
  }
  return {
    handleBiometricAuth,
    isBiometricSupported,
    biometricType,
    isEnrolled,
  }
}

export default useBiometric

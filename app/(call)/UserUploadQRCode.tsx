import BackButton from '@/components/buttons/BackButton'
import Typography from '@/components/formatting/Typography'
import ScanResult from '@/components/modals/ScanResult'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import images from '@/constants/images'
import { router } from 'expo-router'
import React, { useEffect, useState } from 'react'
import { Dimensions, Image, StyleSheet, View } from 'react-native'

const {width} = Dimensions.get('window');

const UserUploadQRCode = () => {
  const goBack = () => router.back()
  const [showScanResult, setShowScanResult] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowScanResult(true);
    }, 3000);

  return () => clearTimeout(timer);
  }, []);

  return (
    <Wrapper paddingH={12}>
      <View className="h-full py-[10px] flex-1 bg-primary">
        <View className="flex-row items-center">
            <BackButton handlePress={goBack} otherStyles="width: 10%" />
            <Typography size={20} weight="700" style={{ marginLeft: 10, color: Colors.white.dark }}>QR code</Typography>
        </View>

       <View className='flex-1 justify-center items-center'>
         <View className='bg-white h-[340px] justify-center items-center p-5' style={{width: width*0.85}}>
          <View style={styles.qrContainer}>
            <Image
              source={images.qrCode}
              style={styles.qrImage}
            />
            <View style={styles.centerBlackBox} >
              <Typography size={24} weight='800' color={Colors.white.mediumLight}>Hold on</Typography>
              <Typography size={16} weight='500' color={Colors.white.dark}>We`re processing your image.</Typography>
            </View>
          </View>
        </View>
       </View>
      </View>

      <ScanResult 
        visible={showScanResult} 
        onClose={() => setShowScanResult(false)} 
        onSaveContact={() => {
          setShowScanResult(false);
          router.push('/(call)/DefaultCall');
        }} 
        userFound={true}
      />
    </Wrapper>
  )
}

const styles = StyleSheet.create({
  qrContainer: {
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    aspectRatio: 1, 
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 5,
    position: 'relative', 
  },
  qrImage: {
    width: '100%',
    height: '100%',
  },
  centerBlackBox: {
    position: 'absolute',
    width: '100%', 
    paddingVertical: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
    borderRadius: 20,
  },
});

export default UserUploadQRCode
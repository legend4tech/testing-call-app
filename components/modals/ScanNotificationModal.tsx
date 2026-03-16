import { Colors } from '@/constants/Colors';
import images from '@/constants/images';
import React from 'react';
import { Image, View } from 'react-native';
import Modal from 'react-native-modal';
import AppButton from '../buttons/AppButton';
import Typography from '@/components/formatting/Typography';
import { ScanIcon } from '../icons/ScanIcon';

interface ScanNotificationModalProps {
  visible: boolean;
  onClose: () => void;
  startScanning: () => void;
  otherStyles?: any;
}

const ScanNotificationModal:React.FC<ScanNotificationModalProps> = ({ visible, onClose, startScanning }) => {
  return (
    <Modal useNativeDriver isVisible={visible} animationIn={'slideInUp'} animationOut={'slideOutDown'} backdropOpacity={0.6} animationOutTiming={800}>
      <View className="bg-gray-100 w-[97%] px-5 py-6 rounded-[40px] shadow-2xl">
        <View className='flex-row items-center mb-6'>
            <ScanIcon/>
            <Typography size={20} weight='500' style={{color:Colors.white.light, marginLeft: 2}}>Scan KudiCall  QR code</Typography>
        </View>
        <Typography size={16} weight='400' color={Colors.white.dark}>Place your phone over the user’s QR code to scan</Typography>

        <View className='h-[140px] w-[140px] p-5 bg-white rounded-xl self-center my-7 opacity-[0.1]'>
            <Image
                source={images.qrCode}
                className="w-full h-full"
                resizeMode="cover"
            />
        </View>
        <View className='flex-row justify-end'>
            <AppButton title='Okay !' handlePress={startScanning} style={{width: '40%'}}/>
        </View>
      </View>
    </Modal>
  )
}

export default ScanNotificationModal
import { Colors } from '@/constants/Colors';
import images from '@/constants/images';
import { FontAwesome } from '@expo/vector-icons';
import React from 'react';
import { Image, View } from 'react-native';
import Modal from 'react-native-modal';
import AppButton from '../buttons/AppButton';
import Typography from '@/components/formatting/Typography';

interface ScanResultProps {
  visible: boolean;
  onClose: () => void;
  onSaveContact: () => void;
  userFound: boolean;
  title?: string;
}

const ScanResult:React.FC<ScanResultProps> = ({ visible, onSaveContact, userFound, title }) => {
  return (
    <Modal useNativeDriver isVisible={visible} animationIn={'slideInUp'} animationOut={'slideOutDown'} backdropOpacity={0.6} animationOutTiming={800}>
      <View className="bg-gray-100 w-[97%] px-5 py-6 rounded-[40px] shadow-2xl">
        <View className='flex-row items-center mb-6'>
            <FontAwesome name="user" size={24} color={Colors.white.light} />
            <Typography size={20} weight='500' style={{color:Colors.white.light, marginLeft: 2}}>{userFound ?'User found':'User not found'}</Typography>
        </View>
        
        {userFound ? <View className='flex-row items-center gap-3 mt-4 mb-7'>
          <Image source={images.avatar2} className='w-10 h-10 rounded-full'/>
          <View>
            <Typography size={16} weight='600' color={Colors.white.mediumLight}>Omar`s kitchen</Typography>
            <Typography size={14} weight='500' color={Colors.white.dark}>Agriculture +3 others</Typography>
          </View>
        </View> : <View className='flex-row items-center gap-3 mt-4 mb-7'>
          <Typography size={16} weight='600' color={Colors.white.mediumLight}>No valid QR code detected</Typography>
          </View>}

        <View className='flex-row justify-end'>
            <AppButton title={title} handlePress={onSaveContact} style={{width: '50%'}}/>
        </View>
      </View>
    </Modal>
  )
}

export default ScanResult
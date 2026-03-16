import { Colors } from '@/constants/Colors';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, TouchableOpacity, View } from 'react-native';
import Modal from 'react-native-modal';
import Typography from '@/components/formatting/Typography';

interface StoreBottomModalProps {
  storename: string;
  url: any;
  visible: boolean;
  onClose: () => void;
  otherStyles?: any;
}

const StoreBottomModal: React.FC<StoreBottomModalProps> = ({ storename, url, visible, onClose, otherStyles }) => {
  const handleOptionPress = (url: string) => {
    onClose();
    router.push({ pathname: url as any, params: { source: "onCall" } });
  };


  const instantProductCreate = () => {
    onClose();
    router.push({ pathname: "/(product)/InstantProduct", params: { source: 'onCall' } })
  };

  return (
    <Modal useNativeDriver isVisible={visible} onBackdropPress={onClose} onBackButtonPress={onClose} animationIn={'slideInUp'} animationOut={'slideOutDown'} backdropOpacity={0.6} animationOutTiming={800}>
      <View className='bg-[#141414] absolute py-4 px-5 rounded-xl border-[0.5px] border-gray-900' style={otherStyles}>
        <Pressable onPress={instantProductCreate} className='flex-row items-center mb-5'>
          <Ionicons name="add-sharp" size={24} color={Colors.white.light} />
          <Typography size={16} weight='400' color={Colors.white.light}>Instant product</Typography>
        </Pressable>
        <TouchableOpacity onPress={() => handleOptionPress("/VendorsProfile")}>

          <Typography size={16} weight='400' color={Colors.white.light}>My store</Typography>
        </TouchableOpacity>

        <Pressable className='mt-5' onPress={() => handleOptionPress("/(call)/UsersProfile")}>
          <Typography size={16} weight='400' color={Colors.white.light}>{storename}</Typography>
        </Pressable>
      </View>
    </Modal>
  );
};

export default StoreBottomModal;

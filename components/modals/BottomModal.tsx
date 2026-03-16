import { Colors } from '@/constants/Colors';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, View } from 'react-native';
import Modal from 'react-native-modal';
import Typography from '@/components/formatting/Typography';

interface BottomModalProps {
  data: any[];
  visible: boolean;
  onClose: () => void;
  otherStyles?: any;
}

const BottomModal: React.FC<BottomModalProps> = ({ data, visible, onClose, otherStyles }) => {
  const handleOptionPress = (option: any) => {
    if (option.onPress) {
      option.onPress();
    }
    onClose(); 
    router.push({pathname:option.url,params:{source:option.params}})
  };

  return (
    <Modal useNativeDriver isVisible={visible} onBackdropPress={onClose} onBackButtonPress={onClose} animationIn={'slideInUp'} animationOut={'slideOutDown'} backdropOpacity={0.6} animationOutTiming={800}>
      <View
        className='bg-[#141414] absolute pb-4 px-5 rounded-3xl border-[0.5px] border-gray-900'
        style={otherStyles}
      >
        {data.map((val: any) => (
          <Pressable key={val.id} className='mt-4' onPress={() => handleOptionPress(val)}>
            <Typography size={16} weight='400' color={Colors.white.light}>
              {val.label}
            </Typography>
          </Pressable>
        ))}
      </View>
    </Modal>
  );
};

export default BottomModal;

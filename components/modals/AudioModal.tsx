import { Colors } from '@/constants/Colors';
import React from 'react';
import { Image, Pressable, View } from 'react-native';
import Modal from 'react-native-modal';
import Typography from '@/components/formatting/Typography';

interface AudioModalProps {
  data: any;
  visible: boolean;
  onClose: () => void;
  onSelect: (item: any) => void;
  otherStyles?: any;
}

const AudioModal: React.FC<AudioModalProps> = ({ data, visible, onClose, onSelect, otherStyles }) => {

  return (
    <Modal useNativeDriver isVisible={visible} onBackdropPress={onClose} onBackButtonPress={onClose} animationIn={'slideInUp'} animationOut={'slideOutDown'} backdropOpacity={0.6} animationOutTiming={800}>
      <View className='bg-[#141414] absolute py-4 px-5 rounded-xl border-[0.5px] border-gray-900' style={otherStyles}>
        {data.map((item: any, index: number) => {
          const islast = index === data.length - 1
          return(
          <Pressable onPress={()=>{onSelect(item)}} key={item.id} className={`${islast ? '':'mb-5'} flex-row items-center gap-3`}>
            <Image source={item.icon} className='w-5 h-5'/>
            <Typography size={16} weight='400' color={Colors.white.light}>{item.label}</Typography>
          </Pressable>
        )})}
      </View>
    </Modal>
  );
};

export default AudioModal;

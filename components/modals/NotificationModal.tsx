import { Colors } from '@/constants/Colors';
import { AntDesign } from '@expo/vector-icons';
import React from 'react';
import { Pressable, View } from 'react-native';
import Modal from 'react-native-modal';
import Typography from '@/components/formatting/Typography';

interface NotificationModalProps{
    visible: boolean;
    bgColor: any
    desc: string
    onClose?: () => void;
}

const NotificationModal:React.FC<NotificationModalProps> = ({visible, bgColor, desc, onClose}) => {
  return (
   <Modal useNativeDriver isVisible={visible} onBackdropPress={onClose} onBackButtonPress={onClose} animationIn={'slideInUp'} animationOut={'slideOutDown'} backdropOpacity={0.6} animationOutTiming={800}>
        <View className="flex-1 justify-center items-center">
            {/* <View style={StyleSheet.absoluteFill} className="bg-black/40" /> */}
            <View style={{backgroundColor: bgColor}} className="w-[97%] px-5 py-4 rounded-[40px] shadow-2xl flex-row items-center">
                <Typography size={14} weight='600' color={Colors.white.light} style={{flex: 1}}>{desc}</Typography>
                <Pressable onPress={onClose}>
                    <AntDesign name="close-circle" size={26} color={Colors.gray.medium} />
                </Pressable>
            </View>
        </View>
    </Modal>
  )
}

export default NotificationModal
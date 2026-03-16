import { Colors } from '@/constants/Colors';
import { AntDesign } from '@expo/vector-icons';
import React from 'react';
import { Pressable, View } from 'react-native';
import Modal from 'react-native-modal';
import Typography from '@/components/formatting/Typography';

interface FeedBackModalProps{
    visible: boolean;
    title?: string;
    onClose?: ()=>void;
    description?: string;
    Icon:any
}

const FeedBackModal:React.FC<FeedBackModalProps> = ({visible, title, onClose, description, Icon}) => {
  return (
    <Modal useNativeDriver isVisible={visible} animationOutTiming={800} onBackdropPress={onClose} onBackButtonPress={onClose} animationIn={'slideInUp'} animationOut={'slideOutDown'} backdropOpacity={0.7}>
        <View className="flex-1 justify-center items-center">
            {/* <View style={StyleSheet.absoluteFill} className="bg-black/40" /> */}
            <View className="bg-gray-100 w-[97%] px-5 py-6 rounded-[40px] shadow-2xl">
                <View className='flex-row justify-between items-center'>
                    <Typography size={20} weight='500' style={{color:Colors.white.light, marginLeft: 6}}>{title}</Typography>
                    
                   <Pressable onPress={onClose}>
                        <AntDesign name="close-circle" size={26} color={Colors.gray.medium} />
                    </Pressable>
                </View>

                <View className='flex-row justify-center'>
                    <Icon/>
                </View>

                <Typography size={16} weight='400' color={Colors.white.light}>{description}</Typography>
            </View>
        </View>
    </Modal>
  )
}

export default FeedBackModal
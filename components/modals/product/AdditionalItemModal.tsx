import Typography from '@/components/formatting/Typography';
import { Colors } from '@/constants/Colors';
import { router, useNavigation } from 'expo-router';
import React from 'react';
import { Pressable, TouchableOpacity, View } from 'react-native';
import Modal from 'react-native-modal';

interface AdditionalItemModalProps{
    visible: boolean;
    onClose?: () => void;
    action?:string
}

export const AdditionalItemModal:React.FC<AdditionalItemModalProps> = ({visible, onClose,}) => {

const navigate = useNavigation()
    const handlePress = (option: string) => {
        onClose?.();
        if (option === 'Extras') {
            router.push("/(product)/AddExtra")
        }else{
router.push({
  pathname: '/(product)/AddComplementary',

});
        }
    }

  return (
    <Modal useNativeDriver isVisible={visible} onBackdropPress={onClose} onBackButtonPress={onClose} animationIn={'slideInUp'} animationOut={'slideOutDown'} backdropOpacity={0.6} animationOutTiming={800}>
        <Pressable onPress={onClose} className="flex-1 justify-center items-center">
          {/* <View style={StyleSheet.absoluteFill} className="bg-black/40" /> */}
            <View className="bg-gray-100 w-[94%] border-[1px] border-gray-900 px-5 py-6 rounded-[20px] shadow-2xl">
               <TouchableOpacity onPress={()=>handlePress('Extras')}>
                    <Typography color={Colors.white.light} weight='400' size={16}>Extras</Typography> 
                    <Typography color={Colors.white.dark} weight='400' size={14}>Customers can pay to get these items</Typography> 
               </TouchableOpacity>
               <TouchableOpacity onPress={()=>handlePress('Complementary')} className='mt-7'>
                    <Typography color={Colors.white.light} weight='400' size={16}>Complementary</Typography> 
                    <Typography color={Colors.white.dark} weight='400' size={14}>These items are part of the product price</Typography> 
               </TouchableOpacity>
            </View>
        </Pressable>
    </Modal>
  )
}

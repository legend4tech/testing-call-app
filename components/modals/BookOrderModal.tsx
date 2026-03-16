import { Colors } from '@/constants/Colors';
import images from '@/constants/images';
import { AntDesign } from '@expo/vector-icons';
import React from 'react';
import { Image, Pressable, View } from 'react-native';
import Modal from 'react-native-modal';
import Typography from '@/components/formatting/Typography';
import { CartFillIcon } from '../icons/CartFillIcon';

interface BookOrderModalProps{
    visible: boolean;
    onClose?: () => void;
    cartSent?:boolean
    img: any;
    title: string;
    descr: string
}

const BookOrderModal:React.FC<BookOrderModalProps> = ({visible, onClose, descr, cartSent, img, title}) => {

  return (
   <Modal useNativeDriver isVisible={visible} onBackdropPress={onClose} onBackButtonPress={onClose} animationIn={'slideInUp'} animationOut={'slideOutDown'} backdropOpacity={0.6} animationOutTiming={800}>
        <View className="flex-1 justify-center items-center">
            {!cartSent ? <View className="bg-gray-100 w-full px-5 py-6 rounded-[40px] shadow-2xl">
                <View className='flex-row justify-between items-center'>
                    <View className='flex-row items-center gap-2'>
                        <CartFillIcon/>
                        <Typography size={20} weight='500' style={{color:Colors.white.light, marginLeft: 2}}>Cart reviewed</Typography>
                    </View>
                    <Pressable onPress={onClose}>
                        <AntDesign name="close-circle" size={26} color={Colors.gray.medium} />
                    </Pressable>
                </View>
                <View className='flex-row justify-center my-6'>
                    <Image source={img ?? images.livecart} className='w-[192px] h-[220px]'/>
                </View>
                <Typography size={16} weight='400' style={{color: Colors.white.light,}}>You have reviewed Stephanie Sunday’s cart, tell them to make payment so you can proceed with their order</Typography>
            </View> :
            <View className="bg-gray-100 w-full px-5 py-6 rounded-[40px] shadow-2xl">
                <View className='flex-row justify-between items-center'>
                        <Typography size={14} weight='600' style={{color: Colors.white.light, marginLeft: 2, flex: 1}}>Stephanie Sunday has paid for their order, Deliver their order to receive your money.</Typography>
                    <Pressable onPress={onClose}>
                        <AntDesign name="close-circle" size={26} color={Colors.gray.medium} />
                    </Pressable>
                </View>
            </View>}
        </View>
    </Modal>
  )
}

export default BookOrderModal
import LiveCart from "@/assets/svgs/live-cart.svg";
import { Colors } from '@/constants/Colors';
import { AntDesign } from '@expo/vector-icons';
import React from 'react';
import { Pressable, View } from 'react-native';
import Modal from 'react-native-modal';
import AppButton from '../buttons/AppButton';
import Typography from '@/components/formatting/Typography';
interface CheckoutModalProps{
    visible: boolean;
    onClose?: () => void;
    cartSent?:boolean
    checkOutBtn?: () => void;
    leftBtnText: string
    rightBtnText: string
    img: any;
    title: string;
    descr: string
}

const CheckoutModal:React.FC<CheckoutModalProps> = ({visible, onClose, descr, leftBtnText, checkOutBtn, cartSent, img, title, rightBtnText}) => {

  return (
   <Modal useNativeDriver isVisible={visible} onBackdropPress={onClose} onBackButtonPress={onClose} animationIn={'slideInUp'} animationOut={'slideOutDown'} backdropOpacity={0.6} animationOutTiming={800}>
        <View className="flex-1 justify-center items-center">
            {/* <View style={StyleSheet.absoluteFill} className="bg-black/40" /> */}
            {!cartSent ? <View className="bg-gray-100 w-full px-5 py-6 rounded-[40px] shadow-2xl">
                <View className='flex-row justify-between items-center'>
                    <View className='flex-row items-center'>
                        <Typography size={20} weight='500' style={{color:Colors.white.light, marginLeft: 2}}>{title ?? 'Checkout now!'}</Typography>
                    </View>
                    <Pressable onPress={onClose}>
                        <AntDesign name="close-circle" size={32} color={Colors.gray.medium} />
                    </Pressable>
                </View>
                <View className='flex-row justify-center my-6'>
                    {/* <Image source={img ?? images.livecart} className='w-[192px] h-[220px]'/> */}
                    <LiveCart/>
                </View>
                <Typography size={16} weight='400' style={{color: Colors.white.light,}}>{descr ?? 'Vendor has reviewed your cart, you can proceed to check out now.'}</Typography>

                
                <View className='h-[76px] mt-6 flex-row justify-between items-center px-3'>
                    <AppButton variant='secondary' title={leftBtnText ?? "Remind me later"} height={48} style={{ width: '48%'}} handlePress={onClose} />
                    <AppButton title={rightBtnText ?? "Check out"} style={{ width: '48%'}} height={48} handlePress={checkOutBtn} />
                </View>
            </View> :
            <View className="bg-gray-100 w-full px-5 py-6 rounded-[40px] shadow-2xl">
                <View className='flex-row justify-between items-center'>
                    <View className='flex-row items-center flex-1'>
                        <Typography size={14} weight='600' style={{color: Colors.white.light, marginLeft: 2}}>Your cart has been sent to the vendor for review</Typography>
                    </View>
                    <Pressable onPress={onClose}>
                        <AntDesign name="close-circle" size={32} color={Colors.gray.medium} />
                    </Pressable>
                </View>
            </View>}
        </View>
    </Modal>
  )
}

export default CheckoutModal
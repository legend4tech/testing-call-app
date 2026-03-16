import { Colors } from '@/constants/Colors';
import { AntDesign } from '@expo/vector-icons';
import React, { useEffect } from 'react';
import { Image, Pressable, View } from 'react-native';
import Modal from 'react-native-modal';
import {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import AppButton from '../buttons/AppButton';
import Typography from '@/components/formatting/Typography';

interface CustomToastProps{
    visible: boolean;
    onClose?: () => void;
    onRightBtnClick?: () => void;
    title?: string;
    desc?: string;
    img?: any;
    showBtns?: boolean;
    centerpics?: any;
    imageStyle?: any;
    rightBtnText?: string;
    leftBtnText?: string;
}

const CustomToast:React.FC<CustomToastProps> = ({visible, rightBtnText, leftBtnText, onClose, imageStyle, title, desc, img, onRightBtnClick, showBtns=false, centerpics}) => {
const fadeAnim = useSharedValue(0);
useEffect(() => {
  fadeAnim.value = withTiming(visible ? 1 : 0, {
    duration: visible ? 300 : 200,
    easing: Easing.out(Easing.ease),
  });
}, [visible]);

const animatedStyle = useAnimatedStyle(() => ({
  opacity: fadeAnim.value,
}));

  return (
   <Modal useNativeDriver isVisible={visible} onBackdropPress={onClose} onBackButtonPress={onClose} animationIn={'slideInUp'} animationOut={'slideOutDown'} backdropOpacity={0.6} animationOutTiming={800}>
        <View className="flex-1 justify-center items-center">
            {/* <Animated.View style={StyleSheet.absoluteFill} className="bg-black/40" /> */}
            <View className="bg-[#1C1C1C] w-[97%] px-5 py-6 rounded-[40px] shadow-2xl">
                <View className='flex-row justify-between items-center'>
                    <View className='flex-row items-center'>
                        {img&&<Image source={img} className='h-6 w-6'/>}
                        <Typography size={20} weight='500' style={{color:Colors.white.light, marginLeft: 6}}>{title}</Typography>
                    </View>
                   <Pressable onPress={onClose}>
                        <AntDesign name="close-circle" size={26} color={Colors.gray.medium} />
                    </Pressable>
                </View>
                {centerpics&&<View className='flex-row justify-center my-6'>
                    <Image source={centerpics} style={imageStyle}/>
                </View>}
                <Typography size={17} weight='400' style={{color: Colors.white.light, marginTop: centerpics ? 0:24}}>{desc}</Typography>

                {showBtns && <View className='h-[76px] flex-row mt-5 justify-between items-center'>
                    <AppButton variant='secondary' title={leftBtnText||"Reject"} height={48} style={{ width: '48%'}} handlePress={onClose} />
                    <AppButton isLoading={false} variant={"primary"} title={rightBtnText||"Add to cart"} style={{ width: '48%'}} height={48} handlePress={onRightBtnClick}/>
                </View>}
            </View>
        </View>
    </Modal>
  )
}

export default CustomToast
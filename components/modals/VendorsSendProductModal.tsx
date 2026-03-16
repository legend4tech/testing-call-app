import { Colors } from '@/constants/Colors';
import React from 'react';
import { Image, View } from 'react-native';
import Modal from 'react-native-modal';
import AppButton from '../buttons/AppButton';
import Typography from '@/components/formatting/Typography';
import { Naira } from '../icons/Naira';

interface VendorsSendProductModalProps{
    pImage: any;
    visible: boolean;
    onClose?: () => void;
    onRightBtnClick?: () => void;
}

const VendorsSendProductModal:React.FC<VendorsSendProductModalProps> = ({pImage, visible, onClose, onRightBtnClick}) => {
  return (
    <Modal useNativeDriver isVisible={visible} onBackdropPress={onClose} onBackButtonPress={onClose} animationIn={'slideInUp'} animationOut={'slideOutDown'} backdropOpacity={0.6} animationOutTiming={800}>
        <View className="flex-1 justify-center items-center">
            {/* <View style={StyleSheet.absoluteFill} className="bg-black/40" /> */}
            <View className="bg-[#141414] w-[97%] rounded-[20px] overflow-hidden shadow-2xl">
                {pImage&&<Image source={pImage} className='h-[216px] w-full'/>}

               <View className={`px-4 ${pImage ? 'mt-3':'mt-7'}`}>
                    <Typography size={14} weight='400' color={Colors.white.dark}>Oma’s kitchen</Typography>
                    <Typography size={20} weight='700' color={Colors.white.light} style={{marginTop: 8}}>10 Grilled beef</Typography>
                    <Typography size={14} weight='400' color={Colors.gray.medium}>10 pieces of grilled beef</Typography>
                    <Typography size={16} weight='500' color={Colors.white.light} style={{marginTop: 8}}><Naira/> 200</Typography>
               </View>

                <View className='h-[76px] flex-row mb-6 justify-between items-center px-4'>
                    <AppButton variant='secondary' title={"Reject"} height={48} style={{ width: '48%'}} handlePress={onClose} />
                    <AppButton isLoading={false} variant={"primary"} title={"View"} style={{ width: '48%'}} height={48} handlePress={onRightBtnClick}/>
                </View>
            </View>
        </View>
    </Modal>
  )
}

export default VendorsSendProductModal
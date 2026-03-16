import { Colors } from '@/constants/Colors';
import React from 'react';
import { View } from 'react-native';
import Modal from 'react-native-modal';
import AppButton from '../buttons/AppButton';
import Typography from '@/components/formatting/Typography';
import { CartFillIcon } from '../icons/CartFillIcon';

interface SendProductToBuyerModalProps {
  visible: boolean;
  onClose: () => void;
  onReviewCart: () => void;
  title?: string;
  content?: string;
  isFullReview?: boolean
}

const SendProductToBuyerModal:React.FC<SendProductToBuyerModalProps> = ({ visible, onReviewCart, title, content, onClose, isFullReview }) => {
  return (
    <Modal useNativeDriver isVisible={visible} animationIn={'slideInUp'} onBackdropPress={onClose} onBackButtonPress={onClose} animationOut={'slideOutDown'} backdropOpacity={0.6} animationOutTiming={800}>
      <View className="bg-gray-100 w-full px-4 py-5 rounded-[40px] shadow-2xl">
        <View className='flex-row justify-between items-center'>
            {!isFullReview?<View className='flex-row items-center gap-3'>
                <CartFillIcon/>
                <Typography size={20} weight='500' style={{color:Colors.white.light, marginLeft: 2}}>{title}</Typography>
            </View>:<Typography size={14} weight='600'>Stephanie Sunday added your product to their cart</Typography>}
        </View>

        {!isFullReview && <Typography size={16} weight='400' style={{marginVertical: 16}}>{content}</Typography>}


        {!isFullReview && <AppButton title={"Review cart"} handlePress={onReviewCart} style={{width: '100%'}}/>}
      </View>
    </Modal>
  )
}

export default SendProductToBuyerModal
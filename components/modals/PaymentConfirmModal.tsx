import Typography from '@/components/formatting/Typography';
import { Colors } from '@/constants/Colors';
import { AntDesign } from '@expo/vector-icons';
import React, { forwardRef, useImperativeHandle } from 'react';
import { Pressable, View } from 'react-native';
import Modal from 'react-native-modal';
import Otp, { OtpRef } from '../formatting/OtpInput';
import AnimatedLogoRefreshIndicator from '../ui/AnimatedLogoRefreshIndicator';

interface PaymentConfirmModalProps {
  visible: boolean;
  onClose?: () => void;
  setCode?: (value: string) => void;
  isloading?: boolean;
  onValidityChange?: (isValid: boolean) => void;
  isValid: boolean
}

export type PaymentConfirmModalRef = {
  clearOtp: () => void;
};

const PaymentConfirmModal = forwardRef<PaymentConfirmModalRef, PaymentConfirmModalProps>(({ visible, onClose,isloading, onValidityChange, isValid, setCode }, ref) => {
  const otpRef = React.useRef<OtpRef>(null);

  useImperativeHandle(ref, () => ({
    clearOtp: () => {
      otpRef.current?.clearField();
    },
  }));

  return (
    <Modal useNativeDriver isVisible={visible} onBackdropPress={onClose} onBackButtonPress={onClose} animationIn={'slideInUp'} animationOut={'slideOutDown'} backdropOpacity={0.6} animationOutTiming={800}>
      <View className="flex-1 justify-center items-center">
        {/* <View style={StyleSheet.absoluteFill} className="bg-black/40" /> */}
        <View className="bg-[#1C1C1C] w-full px-3 py-6 rounded-[40px] shadow-2xl">
        {isloading && (
                            <View >
                                <AnimatedLogoRefreshIndicator refreshing={isloading} />
                            </View>
                        )}
          <Pressable onPress={onClose} className='flex-row justify-end items-center'>
            <AntDesign name="close-circle" size={26} color={Colors.gray.medium} />
          </Pressable>
          <Typography size={20} weight='600' style={{ color: Colors.white.main, marginVertical: 24, textAlign: 'center' }}>Enter pin </Typography>
          <Otp ref={otpRef} onValidityChange={onValidityChange} customWidth={47} isValid={isValid} onSubmit={(value) => setCode?.(value)} isFormEditable={true} numberOfInputs={6} />
        </View>
      </View>
    </Modal>
  );
});

PaymentConfirmModal.displayName = 'PaymentConfirmModal';

export default PaymentConfirmModal
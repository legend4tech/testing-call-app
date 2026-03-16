import Cuate from "@/assets/svgs/cuateStar.svg";
import Unfave from "@/assets/svgs/unfavorite.svg";
import { Colors } from '@/constants/Colors';
import AntDesign from '@expo/vector-icons/AntDesign';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React from 'react';
import { Pressable, View } from 'react-native';
import Modal from 'react-native-modal';
import {
  Easing,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming
} from 'react-native-reanimated';
import Typography from '@/components/formatting/Typography';

interface ActionModalProps {
  visible: boolean;
  messageHeading: string;
  messageBody: string;
  onClose?: () => void;
  isFav?: boolean
}

export const ActionModal: React.FC<ActionModalProps> = ({ visible, isFav, messageHeading, messageBody, onClose }) => {
  const scale = useSharedValue(1)

  React.useEffect(() => {
    scale.value = withRepeat(
      withSequence(
        withTiming(1.06, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    )
  }, [])

  // const animatedStyle = useAnimatedStyle(() => ({
  //   transform: [{ scale: scale.value }],
  // }))

  return (
    <Modal useNativeDriver isVisible={visible} onBackdropPress={onClose} onBackButtonPress={onClose} animationIn={'slideInUp'} animationOut={'slideOutDown'} backdropOpacity={0.6} animationOutTiming={800}>
      <View className="flex-1 justify-center items-center">
        {/* <View style={StyleSheet.absoluteFill} className="bg-black/40" /> */}
        <View className="bg-gray-100 h-[384px] w-[90%] px-5 py-6 rounded-[40px] shadow-2xl">
          <View className='flex-row justify-between items-center'>
            <View className='flex-row items-center'>
              <MaterialIcons name="favorite" size={32} color={Colors.white.light} />
              <Typography size={20} weight='500' style={{ color: Colors.white.light, marginLeft: 2 }}>{messageHeading}</Typography>
            </View>
            <Pressable onPress={onClose}>
              <AntDesign name="close-circle" size={32} color={Colors.gray.medium} />
            </Pressable>
          </View>
          <View className='flex-row justify-center w-full my-6'>
            {isFav ? <Cuate /> : <Unfave />}
            {/* <Animated.Image source={isFav ? Icons.likeHeart : Icons.unlikeHeart} resizeMode='contain' style={[{ height: 200, width: 192 }, animatedStyle]}/> */}
          </View>
          <Typography size={16} weight='400' style={{ color: Colors.white.light }}>{messageBody}</Typography>
        </View>
      </View>
    </Modal>
  )
}

import GradientBtn from '@/components/buttons/GradientBtn';
import Otp from '@/components/formatting/OtpInput';
import Typography from '@/components/formatting/Typography';
import Wrapper from '@/components/ui/Wrapper';
import usePinAuth from '@/helpers/types/auth/usePinAuth';
import { handleActions, IAction } from '@/helpers/utils/pinActions';
import showToast from '@/helpers/utils/showToast';
import { RootState } from '@/redux/store';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, TouchableWithoutFeedback, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';


const SetPin = () => {
  const [currentAction, setCurrentAction] = useState<IAction | null>(null)
  const [code, setCode] = useState<string>('');
  const [isOtpValid, setIsOtpValid] = useState<boolean>(false);
  const [loading, setLoading] = useState(false)
  const { action} = useLocalSearchParams();
  const router = useRouter();
  const dispatch = useDispatch()
  const {userInfo,forgotPin}=useSelector((state:RootState)=>state.user)  
  const userPhone = userInfo?.phone_number
  const otpRef = useRef<{ focus: () => void }>(null);
const {setPinForCurrentUser}=usePinAuth()
const insets =useSafeAreaInsets()
const actionParam = Array.isArray(action) ? action[0] : action;
  useEffect(() => {
    const current = handleActions(setPinForCurrentUser,forgotPin,dispatch)[actionParam ];
    setCurrentAction(current || null);
  }, [action])

  // const handlePress = async () => {
  //   setLoading(true)
  //   const res = await currentAction?.action(code);
  //   if(!res) return
  //   if (res.message) {
  //     showToast("error", res.message)
  //   } else if(res.route) {
  //     router.push(res.route)
  //   }

  //   setLoading(false)
  // }
  const handlePress = async () => {
  setLoading(true);
  try {
    const res = await currentAction?.action(code);

    if (!res) return; 
    if (res?.message) {
      showToast("error", res.message);
    } else if (res.route) {
      router.push(res.route);
    }
  } catch (err) {
    console.error("Error in PIN action", err);
    showToast("error", "Something went wrong");
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  otpRef.current?.focus();
}, []);
  return (
      <Wrapper useBottomSafeArea={false}>
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View className='w-full h-full py-10'>
          <View className='px-4'>
            <Typography align='center' size={32} weight='600' color='#B5B5B5'>{currentAction?.title}</Typography>
            <Typography align='center' size={24} weight='800' color='#B5B5B5'>{currentAction?.subtitle}</Typography>
          </View>
          <View className='w-full items-center flex-1 mt-8'>
            <Otp  onValidityChange={setIsOtpValid} onSubmit={(value) => setCode(value)} isFormEditable={true} numberOfInputs={6} />
            {
              currentAction?.showFingerprint && (
                <Ionicons style={{marginTop: 50}} name="finger-print" size={56} color="#303030" />
              )
            }
          </View>
          <View className=' right-5 left-5 absolute' style={{bottom:insets.bottom,paddingBottom:Platform.OS==="android"?4:0}}>
            <GradientBtn isLoading={loading} disabled={!isOtpValid} handlePress={handlePress} title='Next' weight='600' size={16} color='#fff'/>
          </View>
        </View>
    </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
      </Wrapper>
  )
}

export default SetPin
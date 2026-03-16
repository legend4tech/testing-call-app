import BackButton from '@/components/buttons/BackButton'
import GradientBtn from '@/components/buttons/GradientBtn'
import OTPFormField from '@/components/formatting/OTPFormField'
import Typography from '@/components/formatting/Typography'
import GradientText from '@/components/ui/GradientText'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import { getStoredItem } from '@/helpers/utils/appmmkvStorage'
import { apiCall, handleError } from '@/helpers/utils/request'
import showToast from '@/helpers/utils/showToast'
import useAuth from '@/hooks/useAuth'
import { setState } from '@/redux/reducers/userSlice'
import { useMutation } from '@tanstack/react-query'
import { router, useLocalSearchParams } from 'expo-router'
import React, { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Keyboard, KeyboardAvoidingView, Platform, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useDispatch } from 'react-redux'


type VerifyEmailFormData = {
  code: string;
};

const VeryfyEmail = () => {
  const dispatch = useDispatch()
  const [email, setEmail] = useState("")

  const { action } = useLocalSearchParams()
  const { verifyRecoverOtp, isSendingRecoveryOtp } = useAuth()
  const insets = useSafeAreaInsets()

  // const {email}=useLocalSearchParams()
  const goBack = () => {
    router.back()
  }

  const { control, handleSubmit } = useForm<VerifyEmailFormData>();

  const [isResending, setIsResending] = useState(false);
  const resendCode = async () => {
    if (!email || isResending) return;
    setIsResending(true);
    try {
      const res = await apiCall("/user/email/send-verification", "POST", { email });
      if (res?.success) {
        showToast("success", "Verification code sent. Check your email.");
      } else {
        handleError(new Error(res?.message || "Failed to send code. Please try again."));
      }
    } catch (err) {
      handleError(err as any);
    } finally {
      setIsResending(false);
    }
  };
  useEffect(() => {
    const userEmail = getStoredItem("recoverEmail");
    if (userEmail) setEmail(userEmail);
  }, [])

  const { mutate, isPending } = useMutation({
    mutationFn: (data: any) => apiCall("/user/email/verify", "POST", data),
    onSuccess: (data) => {
   
      dispatch(setState({ key: "userInfo", value: data?.data?.user }))
      if (action === "verify") {
        router.push({ pathname: "/(auth)/EmailSucessful" })
      }
    },
    onError:(error)=>{
      handleError(error)
    }
  })
  const onSubmit = async (formData: { code?: string }) => {
    const otpCode = (formData.code ?? '').trim();
    if (!otpCode) {
      handleError(new Error('Please enter the verification code'));
      return;
    }
    const data = { email: email, otp_code: otpCode };

    if (action === "verify") {
      mutate(data);
    } else {
      verifyRecoverOtp(data);
    }
  };

  return (
    <Wrapper useBottomSafeArea={false}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>


          <BackButton handlePress={goBack} otherStyles="width: 10%" />

          <View className='w-full h-full px-6 mt-5 py-10'>
            <View className='flex-1'>
              <Typography weight='800' size={24} color='#B5B5B5' align='center' style={{ paddingHorizontal: 35, marginBottom: 56 }}>Enter the code we sent to your email</Typography>

              <OTPFormField control={control} name="code" placeholder="••••••" placeholderFontSize={50} keyboardType="numeric" />
              <View className='flex-row mx-auto items-center gap-x-2'>


                <Typography size={16} weight='500' color={Colors.gray.medium}>

                  Didn’t get code?
                </Typography>
                <TouchableOpacity onPress={resendCode} disabled={!email || isResending}>
                  <GradientText text={isResending ? 'Sending...' : 'Resend Code'} colors={["#1288FC", "#0B5297"]} size={16} weight='500' />
                </TouchableOpacity>
              </View>

            </View>
          </View>
          <View style={{ position: "absolute", right: 20, left: 20, bottom: insets.bottom }}>
            <GradientBtn isLoading={isPending || isSendingRecoveryOtp} disabled={isPending} title='Next' handlePress={handleSubmit(onSubmit)} otherStyles={{ height: 56 }} weight="600" size={16} color='#fff' />
          </View>
        </KeyboardAvoidingView>
      </TouchableWithoutFeedback>
    </Wrapper>
  )
}

export default VeryfyEmail
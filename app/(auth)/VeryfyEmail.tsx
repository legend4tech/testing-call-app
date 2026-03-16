import BackButton from '@/components/buttons/BackButton'
import GradientBtn from '@/components/buttons/GradientBtn'
import OTPFormField from '@/components/formatting/OTPFormField'
import Typography from '@/components/formatting/Typography'
import Wrapper from '@/components/ui/Wrapper'
import { apiCall } from '@/helpers/utils/request'
import { useMutation } from '@tanstack/react-query'
import { router, useLocalSearchParams } from 'expo-router'
import React from 'react'
import { useForm } from 'react-hook-form'
import { KeyboardAvoidingView, Platform, Text, View } from 'react-native'


type VerifyEmailFormData = {
  code: string;
};

const VeryfyEmail = () => {
const {email}=useLocalSearchParams()
    const goBack = () => {
        router.back()
    }

    const {control,handleSubmit} = useForm<VerifyEmailFormData>();

    const resendCode = async () => {
        //TODO:
    };

    const {mutate,isPending}=useMutation({
      mutationFn:(data:any)=>apiCall("user/email/verify","POST",data),
      onSuccess:(data)=>{
      
        router.push("/(auth)/EmailSucessful")
      }
    })
    const onSubmit = async (formData: { code: string }) => {
      const data={email:email,otp_code:formData.code.trim()}
  
 
      mutate(data)
	};

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <Wrapper>
        <BackButton handlePress={goBack} otherStyles="width: 10%" />

        <View className='w-full h-full px-6 mt-5 py-10'>
            <View className='flex-1'>
                <Typography weight='800' size={24} color='#B5B5B5' align='center' style={{paddingHorizontal: 35, marginBottom: 56}}>Enter the code we sent to your email</Typography>
            
                <OTPFormField control={control} name="code" placeholder="••••••" placeholderFontSize={50} keyboardType="numeric"/>
                <Text onPress={() => resendCode()} className="text-base mt-6 text-center text-tertiary-200 font-nmedium">
                    Didn’t get code? <Text className="text-[#0B5297]">Resend code</Text>
                </Text>
             
            </View>
            <View style={{width: '100%', paddingHorizontal: 22,}}>
                <GradientBtn isLoading={isPending} disabled={isPending} title='Next' handlePress={handleSubmit(onSubmit)} otherStyles={{height:56}} weight="600" size={16} color='#fff' />
            </View>
        </View>

      </Wrapper>
    </KeyboardAvoidingView>
  )
}

export default VeryfyEmail
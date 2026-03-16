import AppButton from '@/components/buttons/AppButton'
import BackButton from '@/components/buttons/BackButton'
import FormField from '@/components/formatting/FormField'
import Typography from '@/components/formatting/Typography'
import { Naira } from '@/components/icons/Naira'
import Wrapper from '@/components/ui/Wrapper'
import AmountCard from '@/components/wallets/AmountCard'
import { Colors } from '@/constants/Colors'
import { router, useLocalSearchParams } from 'expo-router'
import { goBack } from 'expo-router/build/global-state/routing'
import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Keyboard, KeyboardAvoidingView, Platform, TouchableWithoutFeedback, View } from 'react-native'

const RequestMoney = () => { 
  const {control} = useForm()
  const {title, source, desc} = useLocalSearchParams()
  const [amt, setAmt] = useState('')

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1, height:'100%' }}>
    <Wrapper>
        <View className="h-full w-full py-[10px] flex-1 bg-primary">
            <View className="flex-row justify-between items-center px-0.5 mb-4">
                <View className="flex-row items-center">
                    <BackButton handlePress={goBack} otherStyles="width: 10%" />
                    <Typography size={20} weight="700" style={{ marginLeft: 10, color: Colors.white.dark }}>{title ?? 'Send money'}</Typography>
                </View>
                <AmountCard amount='200'/>
            </View> 

            <Typography size={16} weight='400' color={Colors.white.dark}>{desc ?? 'This user has requested money from you'}</Typography>

            <FormField
                control={control}
                name="user"
                placeholder="Oma’s kitchen"
                value='Oma’s kitchen'
                label="Request from"
                editable={false}
                keyboardType="default"
                viewStyle={{ marginTop: 20 }}
            />

            <FormField
                control={control}
                name="amount"
                placeholder="Amount"
                value={amt}
                label="Amount"
                keyboardType="number-pad"
                prefixText={<Naira width={14} height={14} color={Colors.white.dark} />}
                viewStyle={{ marginTop: 20 }}
                onChangeText={(text) => setAmt(text)}
            />
        </View>

        {source !== "chat" ? <View className='flex-row items-center justify-between mb-3'>
          <AppButton title={'Decline request'} variant='danger' handlePress={goBack} style={{width: "49%"}}/>
          <AppButton title={'Send money'} handlePress={()=>router.push({pathname:"/(call)/SendMoneyOnCall", params: {source: "chat"}})} style={{width: "49%"}}/>
        </View> : 
          <AppButton disabled={!amt} title={'Confirm'} handlePress={()=>router.push({pathname:"/(call)/SendMoneyConfirm", params: {label: "chat", title: 'Request money', buttonTxt: 'Send request', action: 'fast-send'}})} style={{width: "100%", marginBottom: 16}}/>
        }
    </Wrapper>
    </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
  )
}

export default RequestMoney
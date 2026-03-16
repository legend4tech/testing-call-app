import AppButton from '@/components/buttons/AppButton'
import FormField from '@/components/formatting/FormField'
import Typography from '@/components/formatting/Typography'
import AppPicker, { PickerOption } from '@/components/ui/AppPicker'
import TopHeader from '@/components/ui/TopHeader'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import useWallet from '@/hooks/wallet/useWallet'
import { useRouter } from 'expo-router'
import React, { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Keyboard, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TouchableWithoutFeedback, View } from 'react-native'

const options = [
  {
    label: 'BVN',
    value: 'BVN'
  },
  {
    label: 'NIN',
    value: 'NIN'
  }
]
const CreateWallet = () => {

  const router = useRouter()
  const {createWallet,isCreatingWallet}=useWallet()
  const [idType, setIdType] = useState<PickerOption>(  {
    label: 'NIN/BVN',
    value: "NIN/BVN"
  })

  const { control, handleSubmit, reset, watch,formState: { isValid }} = useForm({mode:"onChange"})

const currentIDNumber = watch("id_number"); 


const disable =
 idType.value==="NIN/BVN" ||

  !currentIDNumber ||
  currentIDNumber.length !== 11 ||
  !/^\d{11}$/.test(currentIDNumber);



  useEffect(() => {
    reset()
  }, [idType, reset])

  const onSubmit = async (formData:any) => {
    
      const data = {
    id_type: idType.value,
    id_number: formData.id_number
  };

    createWallet(data)
    
  }
  return (
          <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
   <Wrapper>
    <TopHeader title='Create Wallet' otherStyle={{paddingHorizontal:0}}/>

    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}

    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ flex: 1, paddingVertical: 20 }}>
          <Typography color={Colors.gray.medium} weight='400' size={16}>Fill the form to create your wallet</Typography>
          
          <AppPicker placeholder="Select ID Type" selectedValue={idType} onValueChange={setIdType}  label="Select ID Type" viewStyle={{marginTop: 20}} options={options} />

          <FormField     rules={{
    required: 'ID Number is required',
    validate: (value) => {
      if (!/^\d+$/.test(value)) return 'Only digits allowed';
      if (value.length !== 11) return 'Must be exactly 11 digits';
      return true;
    },
  }}
 control={control} name="id_number" placeholder='Enter ID Number' label='Enter ID Number' keyboardType="number-pad"
maxLength={11} viewStyle={{marginTop: 20}}/>
        </View>


      </ScrollView>
        <AppButton style={{paddingVertical: 20}} isLoading={isCreatingWallet} disabled={disable || isCreatingWallet} title='Create Wallet' handlePress={handleSubmit(onSubmit)}/>
    </KeyboardAvoidingView>
   </Wrapper>
   </TouchableWithoutFeedback>
  )
}

export default CreateWallet

const styles = StyleSheet.create({})
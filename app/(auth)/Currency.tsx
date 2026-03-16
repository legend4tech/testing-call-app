import GradientBtn from '@/components/buttons/GradientBtn'
import Typography from '@/components/formatting/Typography'
import NigerianFlag from '@/components/icons/NigerianFlag'
import Dropdown from '@/components/ui/Dropdown'
import Wrapper from '@/components/ui/Wrapper'
import { Option } from '@/helpers/types/types'
import { setState } from '@/redux/reducers/userSlice'
import { useRouter } from 'expo-router'
import React, { useState } from 'react'
import { Keyboard, TouchableWithoutFeedback, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useDispatch } from 'react-redux'

const Currency = () => {
  const router = useRouter()
const insets =useSafeAreaInsets()
  const currencies: Option[] = [
    { value: 'NGN', label: 'Nigerian Naira',icon:"https://res.cloudinary.com/dlmrfu7uw/image/upload/f_auto,q_auto,w_auto/v1757501658/image_1_oveejo.png"},
    { value: 'USD', label: 'United States Dollar (USD)',icon:"https://res.cloudinary.com/dlmrfu7uw/image/upload/f_auto,q_auto,w_auto/v1757500553/image_rrt7eb.png"}
  ]
const dispatch = useDispatch()
  const [selectedCurrency, setSelectedCurrency] = useState<string>(currencies[0].value)

  const saveCurrency = () => {
    router.push('/SetProfilePicture')
  
dispatch(setState({key:"userPrefferedCurrency",value:selectedCurrency}))
  }

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  
  const closeDropdown = () => {
    if (isDropdownOpen) setIsDropdownOpen(false);
  };

  return (
    <Wrapper useBottomSafeArea={false}>
      <TouchableWithoutFeedback onPress={() => {Keyboard.dismiss(); closeDropdown();}}>
      <View className='w-full h-full px-7 py-10'>
        <Typography align='center' weight='800' size={24} color='#b5b5b5'>
          Set preferred currency
        </Typography>
        <View className='px-4'>
          <Typography style={{marginTop: 15}} align='center' weight='500' size={16} color='#8f8f8f'>
          We use this to personalize your transactions
        </Typography>
        <NigerianFlag/> 
        </View>
        <View className='flex-1 mt-12'>
          <Dropdown  isOpen={isDropdownOpen} bgStyle={"#141414"}  setIsOpen={setIsDropdownOpen} handleSelect={(e) => {setSelectedCurrency(e)}} placeholder={currencies[0].label} options={currencies}/>
        </View>
        <View style={{position:"absolute",right:20,left:20, bottom:insets.bottom}}>

        <GradientBtn disabled={!selectedCurrency} handlePress={saveCurrency} weight='600'size={16} title='Next' color='#fff' />
        </View>
      </View>
      </TouchableWithoutFeedback>
    </Wrapper>
  )
}

export default Currency
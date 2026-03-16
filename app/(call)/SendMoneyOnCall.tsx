import ClickDropdownSheet from '@/components/bottomsheet/ClickDropdownSheet'
import WalletSheet from '@/components/bottomsheet/WalletSheet'
import AppButton from '@/components/buttons/AppButton'
import BackButton from '@/components/buttons/BackButton'
import FormField from '@/components/formatting/FormField'
import Typography from '@/components/formatting/Typography'
import { Naira } from '@/components/icons/Naira'
import ActiveCallCard from '@/components/ui/homeModules/ActiveCallCard'
import Wrapper from '@/components/ui/Wrapper'
import AmountCard from '@/components/wallets/AmountCard'
import { Colors } from '@/constants/Colors'
import images from '@/constants/images'
import { useCall } from '@/contexts/CallContext'
import { formatNaira } from '@/helpers/utils/utils'
import timer from '@/helpers/utils/utils'
import { RootState } from '@/redux/store'
import { Octicons } from '@expo/vector-icons'
import { router, useLocalSearchParams } from 'expo-router'
import React, { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { ImageBackground, Keyboard, KeyboardAvoidingView, Platform, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native'
import { useSelector } from 'react-redux'

const defaultUsersData = [
    {id: 1, country: 'Stephanie Sunday', flag: images.avatar1},
    {id: 2, country: 'Belinda bikes', flag: images.avatar2},
    {id: 3, country: 'Peace transit', flag: images.avatar3},
    {id: 4, country: 'Destiny Chukwu', flag: images.avatar4},
    {id: 5, country: 'Mavis Kitchen', flag: images.avatar5},
]

const SendMoneyOnCall = () => {
  const {callDuration}=useCall()
  const userWallet = useSelector((state: RootState) => state.user.Wallet)

  const goBack = () => router.back()
  const [usersShow, setUsersShow] = useState(false)
  const [showOthers, setShowOthers] = useState(false)
  const [amount, setAmount] = useState('')
  const {source, recipientName} = useLocalSearchParams<{source?: string, recipientName?: string}>()
  
  // Create usersData with recipient prepended if coming from chat
  const usersData = useMemo(() => {
    if (source === "chat" && recipientName) {
      // Prepend the recipient to the list
      return [
        {id: 0, country: recipientName, flag: images.avatar1}, // Use first avatar as default
        ...defaultUsersData
      ]
    }
    return defaultUsersData
  }, [source, recipientName])

  // Automatically show form when coming from chat with recipient
  React.useEffect(() => {
    if (source === "chat" && recipientName) {
      setShowOthers(true)
    }
  }, [source, recipientName])

  const {control} = useForm()

  const handleSendMoneySelect = (option: any) => {
      setUsersShow(false);
  
      if (option.id > 0) {
          setShowOthers(true)
      } 
  };

  const handleDropdownClick = () => {
    // Only open dropdown if source is not "chat"
    if (source !== "chat") {
      setUsersShow(true)
    }
  }

  const handleNav = () => {
     router.replace({
        pathname: "/(call)/SendMoneyConfirm",
        params: { label: source},
    });
  }

  // Check if bank details should show
  const shouldShowBankDetails = source === "chat" ? amount.trim() !== '' : true

  return (
    <Wrapper paddingH={0} useTopSafeArea={source === "chat" || !source }>


    <ImageBackground style={{flex:1}} source={source === 'onCall'?require("../../assets/images/call bg.png"):""} className='h-full w-full'>


        {/* {source === "onCall" &&  <View className='mt-16' ><ActiveCallCard shopName={'Omar`s Kitchen'} timer={timer(callDuration || 0)}/></View>} */}
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1, height:'100%' }}>
 
        <View className="h-full w-full py-[10px] flex-1 bg-primary px-4" style={{borderTopLeftRadius:20,borderTopRightRadius:20}}>
            <View className="flex-row justify-between items-center px-0.5 mb-7 mt-4">
                <View className="flex-row items-center">
                    <BackButton handlePress={goBack} otherStyles="width: 10%" />
                    <Typography size={20} weight="700" style={{ marginLeft: 10, color: Colors.white.dark }}>Send money</Typography>
                </View>
                <AmountCard amount={formatNaira(Number(userWallet?.balance || 0))}/>
            </View> 

            <Typography size={16} weight='400' color={Colors.white.dark}>Enter transfer details to complete this transaction</Typography>
            <ClickDropdownSheet 
              onClick={handleDropdownClick}
              mgTop={20} 
              bgColor={Colors.black.medium} 
              title="Select recipient" 
              selectedVal={source === "chat" && recipientName ? recipientName : "Select recipient"} 
              surfixIcon={source !== "chat"}
            />

            {(showOthers || source === "chat") && <View>
                <FormField 
                  control={control} 
                  name="acc_number" 
                  prefixText={<Naira/>} 
                  placeholder="2,000" 
                  label="Enter amount" 
                  viewStyle={{ marginTop: 20, marginBottom: 20 }} 
                  keyboardType="numeric"
                  value={amount}
                  onChangeText={(text) => setAmount(text)}
                />

                {shouldShowBankDetails && (
                  <>
                    <Typography size={16} weight='400' color={Colors.white.dark}>Or make a bank transfer to</Typography>
                    <View className='border-[1px] border-[#1288FC] p-3 rounded-xl mt-4'>
                        <View className='flex-row justify-between items-center mb-3'>
                            <Typography size={16} weight='600' color={Colors.white.medium}>{source === "chat" && recipientName ? recipientName : "Omar`s Kitchen"}</Typography>
                            <View className='flex-row items-center'>
                                <TouchableOpacity>
                                    <Octicons name="copy" size={20} color={Colors.gray.medium} />
                                </TouchableOpacity>
                            </View>
                        </View>

                        <Typography size={14} weight='400' color={Colors.white.medium}>Wema bank: 1027635278</Typography>
                    </View>
                  </>
                )}
            </View>}
            <View className='absolute bottom-5 right-5 left-5'>

        <AppButton disabled={false} title="Transfer from wallet" handlePress={handleNav} style={{ marginVertical: 2, width: "100%" }} />
            </View>
        </View>
        
        {/* {shouldShowBankDetails ? 
          <AppButton 
            disabled={false} 
            variant='secondary' 
            title="I have sent the money" 
            handlePress={()=>router.push("/(chats)/MonieChecks")} 
            style={{ marginBottom: 15, width: "100%" }} 
          />:<></>
        }
         */}

        <WalletSheet snapPoints={["45%"]} bigSize={true} onSelect={handleSendMoneySelect} data={usersData} visible={usersShow} onClose={()=>setUsersShow(false)} title="Who are you sending to?"/>

    </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
        </ImageBackground>
            </Wrapper>
  )
}

export default SendMoneyOnCall
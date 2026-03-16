import BackButton from '@/components/buttons/BackButton'
import Typography from '@/components/formatting/Typography'
import Wrapper from '@/components/ui/Wrapper'
import AmountCard from '@/components/wallets/AmountCard'
import { Colors } from '@/constants/Colors'
import { formatNaira } from '@/helpers/utils/utils'
import { RootState } from '@/redux/store'
import { router } from 'expo-router'
import { goBack } from 'expo-router/build/global-state/routing'
import React from 'react'
import { Pressable, View } from 'react-native'
import { useSelector } from 'react-redux'
import ReciveMoney from '../../assets/svgs/account/wallets/in.svg'
import SendMoney from '../../assets/svgs/account/wallets/send.svg'

const AttachmentWallet = () => {
    const userWallet = useSelector((state: RootState) => state.user.Wallet);
  return (
    <Wrapper>
        <View className="h-full w-full py-[10px] flex-1 bg-primary">
            <View className='flex-row justify-between items-center mb-6'>

            <BackButton handlePress={goBack} otherStyles="width: 10%" />
            <AmountCard amount={formatNaira(userWallet?.balance || '0')} />
            </View>
            <View className='mt-6'>
                <Typography size={16} weight='400' color={Colors.white.dark}>What would you like to do?</Typography>

                <Pressable 
                    className='mt-4 flex-row items-center gap-3 pb-4 border-b border-[#1C1C1C]' 
                    onPress={()=>router.push({pathname:"/(chats)/RequestMoney", params:{title: "Request money", source: 'chat', desc: 'How much would you like to request from this user?'}})}
                >
                    <ReciveMoney width={24} height={24} />
                    <Typography size={18} weight='400' color={Colors.white.mediumLight}>Request money</Typography>
                </Pressable>

                <Pressable 
                    className='mt-4 flex-row items-center gap-3' 
                    onPress={()=>router.push({pathname:"/(call)/SendMoneyOnCall", params: {source: 'chat'}})}
                >
                    <SendMoney width={24} height={24} />
                    <Typography size={18} weight='400' color={Colors.white.mediumLight}>Send money</Typography>
                </Pressable>
            </View>
        </View>
    </Wrapper>
  )
}

export default AttachmentWallet
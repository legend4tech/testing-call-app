import AppButton from '@/components/buttons/AppButton'
import BackButton from '@/components/buttons/BackButton'
import Typography from '@/components/formatting/Typography'
import { CallIcon } from '@/components/icons/CallIcon'
import { ChatSvg } from '@/components/icons/Chat'
import { Naira } from '@/components/icons/Naira'
import BookOrderModal from '@/components/modals/BookOrderModal'
import ReviewCartCard from '@/components/ui/homeModules/ReviewCartCard'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import { router } from 'expo-router'
import { goBack } from 'expo-router/build/global-state/routing'
import React, { useState } from 'react'
import { TouchableOpacity, View } from 'react-native'

const cartItems = [
    {id: 1, name: 'Egusi', price: 3.23, desc: 'Rich Egusi soup with veggies, palm', addNote: true},
    {id: 2, name: 'Garri', price: 10, desc: '', addNote: false},
]

const IncomingOrder = () => {
  const [quantities, setQuantities] = useState<{ [key: number]: number }>({1: 1, 2: 1});
  const [isSendProductModalVisible, setIsSendProductModalVisible] = useState(false);
  const [fullReview, setFullReview] = useState(false);

  const subtotal = cartItems.reduce((total, item) => {
    const qty = quantities[item.id] || 0;
    return total + qty * item.price;
  }, 0);

    const handleModalDisplay = () => {
        setIsSendProductModalVisible(true)
        setFullReview(true)

        setTimeout(() => {
            setFullReview(false)
            setTimeout(() => {
                setIsSendProductModalVisible(false)
                router.push({
                    pathname: "/(chats)/ChatBoard",
                    params: { chatId: 43, chatType: 'user' }
                    })
            }, 1000)
        }, 1000)
    }

  return (
    <Wrapper>
        <View className="h-full w-full py-[10px] flex-1 bg-primary">
            <View className="flex-row mb-6 justify-between items-center px-0.5">
               <View className="flex-row items-center">
                    <BackButton handlePress={goBack} otherStyles="width: 10%" />
                    <Typography size={20} weight="700" style={{ marginLeft: 10, color: '#B5B5B5' }}>Incoming order</Typography>
                </View>
                <View className='flex-row items-center gap-5'>
                    <TouchableOpacity onPress={() => {}}>
                        <ChatSvg width={24} height={24} fillColor="#DADADA" strokeColor="#DADADA"/>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => {}}>
                        <CallIcon width={24} height={24} fillColor="#DADADA" />
                    </TouchableOpacity>
                </View>
            </View> 

            <Typography size={18} weight='400' color={Colors.white.dark}>Review cart, confirm item availability and send to buyer to complete their purchase</Typography>

            <View className='my-5'>
                {cartItems.map((cart, index) => {
                    const isLast = index === cartItems.length - 1
                    return (
                        <ReviewCartCard quantity={quantities[cart.id] || 0} onIncrement={() => {}} onDecrement={() => {}} lastItem={isLast} key={cart.id} data={cart}/>
                    )
                })}
            </View>

            <View className='flex-row justify-between items-center'>
                <Typography size={18} weight='400' style={{color:Colors.white.light}}>Total</Typography>
                <View className='flex-row items-center gap-0.5'>
                    <Naira width={16} height={16}/>
                    <Typography style={{color: Colors.white.light}} size={24} weight='800'>{subtotal.toFixed(2)}</Typography>
                </View>
            </View>
        </View>

        <Typography size={16} weight='400' color="#DC6803">Click the button below to authorize the user to proceed with payment for these items.</Typography>
        <AppButton disabled={false} handlePress={handleModalDisplay} title="Approve order" style={{marginTop: 20}}/>

        <BookOrderModal visible={isSendProductModalVisible} onClose={() => setIsSendProductModalVisible(false)} img={null} title="Book Order" descr="Are you sure you want to book this order?" cartSent={fullReview}/>
    </Wrapper>
  )
}

export default IncomingOrder
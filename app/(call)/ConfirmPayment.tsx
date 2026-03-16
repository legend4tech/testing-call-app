import AppButton from '@/components/buttons/AppButton'
import BackButton from '@/components/buttons/BackButton'
import Typography from '@/components/formatting/Typography'
import { Naira } from '@/components/icons/Naira'
import AppModal from '@/components/modals/AppModal'
import ActiveCallCard from '@/components/ui/homeModules/ActiveCallCard'
import Wrapper from '@/components/ui/Wrapper'
import AmountCard from '@/components/wallets/AmountCard'
import { Colors } from '@/constants/Colors'
import { formatNaira } from '@/helpers/utils/utils'
import { RootState } from '@/redux/store'
import { MaterialIcons } from '@expo/vector-icons'
import { router, useLocalSearchParams } from 'expo-router'
import React, { useMemo, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { useSelector } from 'react-redux'

const paymentMethods = [
    { id: 1, method: 'Wallet' },
    { id: 2, method: 'Other payment options' },
]

const ConfirmPayment = () => {
    const goBack = () => router.back()
    const [paymentOption, setPaymentOption] = useState<string>('')
    const [active, setActive] = useState(0)
    const [showInsufficientBalanceModal, setShowInsufficientBalanceModal] = useState(false)
    const { source, totalPrice, cartData, deliveryAddress, selectedAddressId } = useLocalSearchParams<{ 
        source?: string, 
        totalPrice?: string,
        cartData?: string,
        deliveryAddress?: string,
        selectedAddressId?: string
    }>()
    const Wallet = useSelector((state: RootState) => state.user.Wallet)

    // Calculate cart total amount
    const cartTotalAmount = useMemo(() => {
        return totalPrice && !isNaN(parseFloat(totalPrice)) ? parseFloat(totalPrice) : 0
    }, [totalPrice])

    // Format the total price from params
    const formattedTotalPrice = formatNaira(cartTotalAmount)

    // Calculate wallet balance as number
    const walletBalanceNum = useMemo(() => {
        return Wallet?.balance ? Number(Wallet.balance) : 0
    }, [Wallet?.balance])

    // Format wallet balance for display
    const walletBalance = formatNaira(walletBalanceNum)

    const handleSelect = (value: any) => {
        setActive(value.id)
        setPaymentOption(value.method)
        
        // Check if wallet balance is insufficient when selecting Wallet payment
        if (value.method === 'Wallet') {
            if (walletBalanceNum <= 0) {
                setShowInsufficientBalanceModal(true)
                return
            }
            
            if (walletBalanceNum < cartTotalAmount) {
                setShowInsufficientBalanceModal(true)
                return
            }
        }
    }

    const handlePaymentProceed = () => {
        // Validate wallet balance if payment method is Wallet
        if (paymentOption === 'Wallet') {
            if (walletBalanceNum <= 0) {
                setShowInsufficientBalanceModal(true)
                return;
            }
            
            if (walletBalanceNum < cartTotalAmount) {
                setShowInsufficientBalanceModal(true)
                return;
            }
        }
        
        router.push({
            pathname: paymentOption === 'Wallet' ? "/(call)/ControlConfirm" : "/(call)/CreditOrBankConfirmPayment",
            params: {
                source: source,
                // Pass through the cart data and address
                cartData: cartData || '',
                deliveryAddress: deliveryAddress || '',
                selectedAddressId: selectedAddressId || ''
            }
        });
    }

    const handleTopUpWallet = () => {
        setShowInsufficientBalanceModal(false)
        router.push("/(wallet)/Wallet")
    }

    return (
        <Wrapper>
            {source === 'onCall' ? (
                <ActiveCallCard shopName={'Omar`s Kitchen'} timer={'00:01'} />
            ) : (
                <></>
            )}
            <View className="h-full w-full py-[10px] flex-1 bg-primary">
                <View className="flex-row justify-between items-center px-0.5">
                    <View className="flex-row items-center">
                        <BackButton handlePress={goBack} otherStyles="width: 10%" />
                        <Typography size={20} weight="700" style={{ marginLeft: 10, color: Colors.white.dark }}>Confirm payment</Typography>
                    </View>
                    <AmountCard amount={Wallet?.balance ? formatNaira(Number(Wallet.balance)) : '0.00'} />
                </View>

                <ScrollView showsVerticalScrollIndicator={false}>
                    <Typography size={16} weight='400' style={{ color: Colors.white.dark, marginVertical: 24 }}>Select your preferred payment method to continue</Typography>
                    <View className='h-[108px] border-[0.5px] border-[#292929] p-3 rounded-xl w-full flex-col justify-between'>
                        <View className='flex-row justify-between items-center'>
                            <Typography size={16} weight='400' color={Colors.gray.medium}>Cart summary</Typography>
                            <View className='flex-row items-center gap-0.5'>
                                <Naira width={16} height={16} />
                                <Typography size={20} weight='700' color={Colors.white.light}>{formattedTotalPrice}</Typography>
                            </View>
                        </View>
                        <View className='bg-[#292929] h-[1px]' />
                        <View className='flex-row justify-between items-center'>
                            <Typography size={16} weight='400' color={Colors.gray.medium}>Wallet balance</Typography>
                            <Typography size={16} weight='600' color={Colors.gray.medium}><Naira width={10} height={10} stroke={Colors.gray.medium} /> {walletBalance}</Typography>
                        </View>
                    </View>

                    <View className='mt-6'>
                        <Typography size={20} weight="700" style={{ marginLeft: 10, color: Colors.white.dark }}>Payment method</Typography>
                        {paymentMethods.map(val => {
                            const isSelected = paymentOption === val.method
                            return (
                                <Pressable onPress={() => handleSelect(val)} key={val.id} className={`flex-row items-center mt-3 px-4 py-5 rounded-xl bg-[#30303033] ${active === val.id ? 'border-[0.5px] border-[#1288FC]' : ''}`}>
                                    <View className={`h-6 w-6 mr-3 rounded-[4px] items-center justify-center ${isSelected ? 'bg-[#0B5297]' : 'border border-[#292929]'}`}>
                                        {isSelected && <MaterialIcons name="done" size={16} color="white" />}
                                    </View>
                                    <Typography size={16} weight="500" style={{ color: Colors.white.light }}> {val.method} </Typography>
                                </Pressable>
                            )
                        })}
                    </View>
                </ScrollView>
            </View>
            <View className='px-4'>
                <AppButton disabled={active === 0 || paymentOption === ''} title="Continue" handlePress={handlePaymentProceed} />
            </View>

            {/* Insufficient Balance Error Modal */}
            <AppModal
                visible={showInsufficientBalanceModal}
                onClose={() => setShowInsufficientBalanceModal(false)}
                title={
                    <View className='flex-row items-center gap-2'>
                        <MaterialIcons name="error-outline" size={24} color={Colors.error || '#FF3B30'} />
                        <Typography size={20} weight='600' style={{ color: Colors.white.light }}>Insufficient Wallet Balance</Typography>
                    </View>
                }
                showButtons={true}
                leftTitle="Cancel"
                rightTitle="Top Up Wallet"
                rightButtonVariant="primary"
                leftButtonVariant="secondary"
                onAction={handleTopUpWallet}
                padding="24"
            >
                <View className='mb-4'>
                    <Typography size={16} weight='400' style={{ color: Colors.white.light, marginBottom: 16 }}>
                        Your wallet balance is insufficient to complete this transaction.
                    </Typography>
                    
                    <View className='bg-[#292929] p-4 rounded-xl mb-4'>
                        <View className='flex-row justify-between items-center mb-2'>
                            <Typography size={14} weight='400' color={Colors.gray.medium}>Cart Total:</Typography>
                            <View className='flex-row items-center gap-1'>
                                <Naira width={14} height={14} />
                                <Typography size={16} weight='600' color={Colors.white.light}>{formattedTotalPrice}</Typography>
                            </View>
                        </View>
                        <View className='flex-row justify-between items-center'>
                            <Typography size={14} weight='400' color={Colors.gray.medium}>Wallet Balance:</Typography>
                            <View className='flex-row items-center gap-1'>
                                <Naira width={14} height={14} color={Colors.gray.medium} />
                                <Typography size={16} weight='600' color={Colors.gray.medium}>{walletBalance}</Typography>
                            </View>
                        </View>
                        <View className='bg-[#1C1C1C] h-[1px] my-3' />
                        <View className='flex-row justify-between items-center'>
                            <Typography size={14} weight='600' color={Colors.error || '#FF3B30'}>Shortfall:</Typography>
                            <View className='flex-row items-center gap-1'>
                                <Naira width={14} height={14} color={Colors.error || '#FF3B30'}/>
                                <Typography size={16} weight='700' color={Colors.error || '#FF3B30'}>
                                    {formatNaira(Math.max(0, cartTotalAmount - walletBalanceNum))}
                                </Typography>
                            </View>
                        </View>
                    </View>

                    <Typography size={14} weight='400' style={{ color: Colors.gray.medium }}>
                        Please top up your wallet or select another payment method to continue.
                    </Typography>
                </View>
            </AppModal>
        </Wrapper>
    )
}

export default ConfirmPayment

const styles = StyleSheet.create({
    naira: {
        backgroundColor: 'rgba(0, 108, 96, 0.3)',
        borderColor: '#00B4A0',
        borderWidth: 1
    }
})
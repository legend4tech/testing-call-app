import ClickDropdownSheet from '@/components/bottomsheet/ClickDropdownSheet'
import AppButton from '@/components/buttons/AppButton'
import BackButton from '@/components/buttons/BackButton'
import FormField from '@/components/formatting/FormField'
import Typography from '@/components/formatting/Typography'
import Wrapper from '@/components/ui/Wrapper'
import AmountCard from '@/components/wallets/AmountCard'
import SavedCard from '@/components/wallets/SavedCard'
import { Colors } from '@/constants/Colors'
import { getData } from '@/helpers/utils/storage'
import useGetSavedCrads from '@/hooks/wallet/useGetSavedCrads'
import { RootState } from '@/redux/store'
import { MaterialIcons } from '@expo/vector-icons'
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router'
import React, { useCallback, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Pressable, ScrollView, View } from 'react-native'
import { useSelector } from 'react-redux'
import { BankType } from './SelectBank'

const WithDraw = () => {
    const goBack = () => router.back()
    const [isSelected, setIsSelected] = useState(false);
    const { item } = useLocalSearchParams()
    const [bankItem, setBankItem] = useState<BankType>()
    const userWallet = useSelector((state: RootState) => state.user.Wallet);
    const { control, watch } = useForm();
    const { data: savedCards } = useGetSavedCrads();
    const accountNumber = watch("acc_number");

    useFocusEffect(
        useCallback(() => {
            const getBank = async () => {
                const data = await getData("selected_bank")
                setBankItem(data as any)
            }
            getBank()
        }, [])
    )

    return (
            <Wrapper>
                <View className="h-full w-full py-[10px] flex-1 bg-primary">
                    <View className="flex-row justify-between items-center px-0.5">
                        <View className="flex-row items-center">
                            <BackButton handlePress={goBack} otherStyles="width: 10%" />
                            <Typography size={20} weight="700" style={{ marginLeft: 10, color: Colors.white.dark }}>Send money</Typography>
                        </View>
                        <AmountCard amount={userWallet?.balance || '0'} />
                    </View>

                    <ScrollView showsVerticalScrollIndicator={false}>
                        <ClickDropdownSheet bgColor='#141414' onClick={() => router.push("/(wallet)/SelectBank")} mgTop={20} title="Select bank" selectedVal={bankItem?.name ?? "Select bank"} placeholder="Select bank" textColor="rgba(236, 236, 236, .2)" />
                        <FormField 
                            control={control} 
                            name="acc_number" 
                            placeholder="Account number" 
                            label="Account number" 
                            viewStyle={{ marginTop: 20 }} 
                            keyboardType="numeric" 
                            maxLength={10}
                            rules={{
                                required: 'Account number is required',
                                minLength: {
                                    value: 10,
                                    message: 'Account number must be 10 digits'
                                },
                                maxLength: {
                                    value: 10,
                                    message: 'Account number must be 10 digits'
                                },
                                pattern: {
                                    value: /^\d+$/,
                                    message: 'Account number must contain only numbers'
                                },
                                validate: (value: string) => {
                                    if (!value) return 'Account number is required';
                                    if (value.length < 10) return 'Account number must be 10 digits';
                                    if (!/^\d+$/.test(value)) return 'Account number must contain only numbers';
                                    return true;
                                }
                            }}
                        />

                        <View className='flex-row items-center mt-5'>
                            <Pressable onPress={() => setIsSelected(!isSelected)} className={`h-6 w-6 rounded-[4px] mr-3 items-center justify-center ${isSelected ? 'bg-[#0B5297]' : 'border border-[#292929]'}`}  >
                                {isSelected && <MaterialIcons name="done" size={16} color="white" />}
                            </Pressable>
                            <Typography size={16} weight='500' color={Colors.white.light}>Save my account</Typography>
                        </View>

                        <AppButton
                            disabled={!accountNumber || accountNumber.trim() === '' || accountNumber.length !== 10 || !bankItem?.code} 
                            title="Next" 
                            handlePress={() => {}} 
                            style={{ marginVertical: 24, width: "100%" }} 
                        />

                        {savedCards?.data && savedCards?.data?.length > 0 && (
                            <>
                                <Typography size={18} weight="500" color={Colors.white.dark} style={{ marginBottom: 16 }}>Saved accounts</Typography>
                                {savedCards.data.map((acc: any, index: number) => (
                                    <SavedCard 
                                        showDeleteIcon={false} 
                                        onSelect={() => router.push("/(wallet)/SendMoney")} 
                                        key={acc.id || index} 
                                        item={acc}
                                        isLast={index === savedCards.data.length - 1}
                                    />
                                ))}
                            </>
                        )}
                    </ScrollView>
                </View>
            </Wrapper>
    )
}

export default WithDraw
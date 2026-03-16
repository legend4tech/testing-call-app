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
import timer, { formatNaira } from '@/helpers/utils/utils'
import { RootState } from '@/redux/store'
import { router, useLocalSearchParams } from 'expo-router'
import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { ImageBackground, View } from 'react-native'
import { useSelector } from 'react-redux'

const usersData = [
    { id: 1, country: 'Stephanie Sunday', flag: images.avatar1 },
    { id: 2, country: 'Belinda bikes', flag: images.avatar2 },
    { id: 3, country: 'Peace transit', flag: images.avatar3 },
    { id: 4, country: 'Destiny Chukwu', flag: images.avatar4 },
    { id: 5, country: 'Mavis Kitchen', flag: images.avatar5 },
]

const RequestMoney = () => {
    const wallet=useSelector((state:RootState)=>state.user.Wallet)
    const {callDuration}=useCall()
    const goBack = () => router.back()
    const [usersShow, setUsersShow] = useState(false)
    const [showOthers, setSHowOthers] = useState(false)
    const { source } = useLocalSearchParams()

    const { control } = useForm()

    const handleSendMoneySelect = (option: any) => {
        setUsersShow(false);

        if (option.id > 0) {
            setSHowOthers(true)
        }
    };

    const handleNav = () => {
        router.replace({
            pathname: "/(user)/RequestMoneyConfirm",
            params: { label: "onCall" },
        });
    }

    return (
        <Wrapper useTopSafeArea={!source} paddingH={source === "onCall" ? 0 : 16} >
            <ImageBackground source={source === 'onCall' ? require("../../assets/images/call bg.png") : ""} className="h-full w-full" style={{ flex: 1 }} >

            
                <View className="h-full w-full py-[10px] flex-1 bg-primary " style={{ borderTopLeftRadius: source === 'onCall' ? 20 : 0, borderTopRightRadius: source === 'onCall' ? 20 : 0, paddingHorizontal: source === 'onCall' ? 10 : 0 }}>
                    <View className="flex-row justify-between items-center px-0.5 mb-7">
                        <View className="flex-row items-center">
                            <BackButton handlePress={goBack} otherStyles="width: 10%" />
                            <Typography size={20} weight="700" style={{ marginLeft: 10, color: Colors.white.dark }}>Request money</Typography>
                        </View>
                        <AmountCard amount={formatNaira(wallet?.balance || '0')} />
                    </View>

                    <Typography size={16} weight='400' color={Colors.white.dark}>How much would you like to request from this user?</Typography>
                    <ClickDropdownSheet onClick={() => setUsersShow(true)} mgTop={20} bgColor={Colors.background.modal} title="Request from" selectedVal={"Request from"} />

                    {showOthers && <View>
                        <FormField control={control} name="acc_number" prefixText={<Naira color={Colors.gray.medium2} />} placeholder="2,000" label="Enter amount" viewStyle={{ marginTop: 20, marginBottom: 0 }} keyboardType="numeric" />
                        <FormField control={control} name="desc" placeholder="e g Outdoor catering fee" label="Description" viewStyle={{ marginTop: 20, marginBottom: 20 }} keyboardType="numeric" />
                    </View>}
                </View>

                <WalletSheet snapPoints={['50%']} bigSize={true} onSelect={handleSendMoneySelect} data={usersData} visible={usersShow} onClose={() => setUsersShow(false)} title="Who are you sending to?" />
            </ImageBackground>
            <View className='px-4 absolute bottom-5 right-3 left-3'>

                <AppButton disabled={false} title="Confirm" handlePress={handleNav} style={{ marginVertical: 2, width: "100%" }} />
            </View>
        </Wrapper>
    )
}

export default RequestMoney
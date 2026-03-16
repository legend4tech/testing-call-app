import AppButton from '@/components/buttons/AppButton';
import BackButton from '@/components/buttons/BackButton';
import FormField from '@/components/formatting/FormField';
import Typography from '@/components/formatting/Typography';
import { Naira } from '@/components/icons/Naira';
import Wrapper from '@/components/ui/Wrapper';
import AmountCard from '@/components/wallets/AmountCard';
import { Colors } from '@/constants/Colors';
import { RootState } from '@/redux/store';
import { router } from 'expo-router';
import { goBack } from 'expo-router/build/global-state/routing';
import React from 'react';
import { useForm } from 'react-hook-form';
import { ScrollView, View } from 'react-native';
import { useSelector } from 'react-redux';

const Transfer = () => {
    const {control} = useForm();
    const userWallet = useSelector((state: RootState) => state.user.Wallet);
    
    return (
    <Wrapper>
        <View className="h-full w-full py-[10px] flex-1 bg-primary">
            <View className="flex-row justify-between items-center px-0.5">
                <View className="flex-row items-center">
                    <BackButton handlePress={goBack} otherStyles="width: 10%" />
                    <Typography size={20} weight="700" style={{ marginLeft: 10, color: Colors.white.dark }}>Transfer</Typography>
                </View>
                <AmountCard amount={userWallet?.balance || '0'}/>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
                <FormField control={control} name="acc_number" placeholder="Enter user ID" label="User ID" viewStyle={{ marginTop: 20 }} keyboardType="numeric"/>
                <FormField control={control} name="acc_number" prefixText={<Naira />} placeholder="Enter amount" label="Enter amount" viewStyle={{ marginTop: 20, marginBottom: 20 }} keyboardType="numeric"/>

                <AppButton disabled={false} title="Next" handlePress={() => router.push("/(wallet)/TransferConfirm")} style={{ marginVertical: 24, width: "100%" }} />
            </ScrollView>
        </View>
    </Wrapper>
  );
}

export default Transfer
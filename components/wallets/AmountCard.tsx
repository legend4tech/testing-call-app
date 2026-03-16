import { Colors } from '@/constants/Colors'
import { RootState } from '@/redux/store'
import { LinearGradient } from 'expo-linear-gradient'
import React from 'react'
import { StyleSheet, TouchableOpacity, View } from 'react-native'
import { useSelector } from 'react-redux'
import Typography from '@/components/formatting/Typography'
import { Naira } from '../icons/Naira'
import { NairaNote } from '../icons/NairaNote'
type GradientColors = [string, string, ...string[]];
const AmountCard = ({amount,onPress,colors=["#00B4A033", "#006C6033"]}:{amount: string,colors?:GradientColors|null,onPress?:()=>void}) => {
        const Wallet = useSelector((state: RootState) => state.user.Wallet);
        // Ensure colors is never null - use default if null or undefined
        const gradientColors = colors || ["#00B4A033", "#006C6033"];

  return (
    <TouchableOpacity onPress={onPress}> 


   <LinearGradient
    colors={gradientColors as GradientColors}
    start={{ x: 0, y: 0 }}
    end={{ x: 1, y: 1 }}
    // --- FIX APPLIED HERE ---
    style={[
        styles.naira,
        // 1. Condition is checked
        // 2. If true, a style OBJECT is returned ({ borderColor: 'red' })
        // 3. The Number() conversion is used to compare string balance to 0
        (Wallet === null || Number(Wallet?.balance) === 0) && { borderColor: 'red' }
    ]}
>
    <NairaNote/>
    <View className='flex-row items-center'>
        <Naira color={Wallet === null  ? Colors.gray.medium : undefined} width={13} height={13} />
        <Typography size={17} weight='400' style={{color:Wallet===null?Colors.gray.medium: '#ECECEC', marginLeft: -4}}> {amount}</Typography>
    </View>
</LinearGradient>
        </TouchableOpacity>
  )
}

export default AmountCard

const styles = StyleSheet.create({
    naira:{
        borderColor:'#00B4A0',
        borderWidth: 1,
        flexDirection: 'row',
        borderRadius: 100,
        paddingVertical: 6,
        paddingHorizontal: 10,
        alignItems: 'center',
        gap: 4
    }
})
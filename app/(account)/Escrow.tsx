import Info from "@/assets/svgs/info-circle.svg"
import Typography from "@/components/formatting/Typography"
import { BottomSheetModal } from "@/components/ui/CustomBottomSheet"
import ToggleSwitch from "@/components/ui/ToggleSwitch"
import TopHeader from '@/components/ui/TopHeader'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from "@/constants/Colors"
import React, { useState } from 'react'

import Payment from "@/assets/svgs/Payment illustrations.svg"
import MoneyTick from "@/assets/svgs/money-tick.svg"
import { Dimensions, Pressable, StyleSheet, View } from 'react-native'
const Escrow = () => {
    const [escrow,setEscrow]=useState(false)
    const [visible,setVisible]=useState(false)
    const {width}=Dimensions.get("window")
  return (
    <Wrapper>
        <View className='flex-row justify-between'>

        <TopHeader title='Escrow' otherStyle={{paddingHorizontal:0}}/>
        <Pressable onPress={()=>setVisible((prev)=>(!prev))}>

        <Info/>
        </Pressable>
        </View>
<View>
    
    <Typography color={Colors.white.medium} size={16} style={{marginTop:15}}>Let customers control when you receive payment for your goods or services.</Typography>
</View>
<View className="flex-row justify-between mt-5">
    <Typography weight="700" size={16}>Enable Escrow</Typography>
        <ToggleSwitch
              value={escrow} 
              onValueChange={() => setEscrow((prev)=>(!prev))}
            />
</View>
<BottomSheetModal header={<Typography size={20} weight="700" color={Colors.white.dark}>About Escrow </Typography>
} snapPoints={["70%"]} visible={visible} onClose={()=>setVisible(false)} >
  <View className=" " >


<Payment style={{margin:"auto",marginTop:23}}/>
<Typography size={16} style={{marginTop:12, flexShrink:1 }} color={Colors.white.main}>Turning this feature on allows customers to choose when you'd receive payment for your goods or services. They can choose from the following options.</Typography>
<View className="flex-row gap-x-2 mt-4">

<MoneyTick/>
<Typography color={Colors.white.main} size={16}style={{ flex:1 }} >Instantly: Receive payment as soon as the buyer confirms the transactions.</Typography>
</View>
<View className="flex-row gap-x-2 mt-4">

<MoneyTick/>
<Typography color={Colors.white.main} size={16}  style={{flexShrink: 1,}} >On Delivery: You receive your money when the goods or services are delivered</Typography>
</View>
<View className="flex-row gap-x-2 mt-4">
<MoneyTick/>
<Typography color={Colors.white.main} size={16} style={{ flexShrink:1 }}>Custom date: You receive your money at a specific date and time set by the buyer</Typography>
</View>
<Typography color={Colors.white.main} size={16} style={{marginTop:12, flex:1 }}>Stores who have this option available to their customers are likely to sell more</Typography>
  </View>
</BottomSheetModal>
    </Wrapper>
  )
}

export default Escrow

const styles = StyleSheet.create({})
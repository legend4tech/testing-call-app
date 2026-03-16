import Typography from '@/components/formatting/Typography'
import TopHeader from '@/components/ui/TopHeader'
import Wrapper from '@/components/ui/Wrapper'
import LimitCard from '@/components/wallets/LimitCard'
import { Colors } from '@/constants/Colors'
import Icons from '@/constants/Icons'
import React from 'react'
import { ScrollView, View } from 'react-native'

const limit = [
    {id: 1, title: 'Deposit', lim: '2,000,000', currency: 'naira'},
    {id: 2, title: 'Withdrawal', lim: '2,000,000', currency: 'naira'},
    {id: 3, title: 'Transfers', lim: 'Unlimited', currency: 'naira'},
]

const balance = {id: 1, title: 'Maximum wallet balance', lim: '2,000,000', currency: 'naira', icon: ''}

const TransactionLimit = () => {
  return (
    <Wrapper>
        <TopHeader title="Transaction limit" otherStyle={{paddingHorizontal:0}}/>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerClassName='mt-6'>
            <Typography size={16} weight='400' color={Colors.gray.medium}>These limits ensure secure transactions and help manage financial activity within the platform.</Typography>

             <View className='mt-5'>
                <Typography size={18} weight='500' color={Colors.white.dark} style={{marginBottom: 16}}>Daily limits</Typography>

                {limit.map((val, index) => {
                    const icon = val.title === "Deposit" ? Icons.receivedIcon : val.title == "Transfers" ? Icons.twoWayArrow : Icons.withdrawIcon;
                    const islast = index === limit.length - 1
                    return (
                        <LimitCard key={val.id} islast={islast} icon={icon} val={val}/>
                    );
                })}
            </View>

             <View className='mt-5'>
                <Typography size={18} weight='500' color={Colors.white.dark} style={{marginBottom: 16}}>Balance</Typography>
                
                    <LimitCard islast={true} icon={Icons.emptyWallet} val={balance}/>
            </View>
        </ScrollView>
    </Wrapper>
  )
}

export default TransactionLimit
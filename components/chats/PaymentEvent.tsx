import { Colors } from '@/constants/Colors';
import React from 'react';
import { View } from 'react-native';
import AppButton from '../buttons/AppButton';
import Typography from '@/components/formatting/Typography';
import { Naira } from '../icons/Naira';

interface PaymentEventProps{
  msg: any;
  handleBtnPress: () => void;
}

const PaymentEvent:React.FC<PaymentEventProps> = ({msg, handleBtnPress}) => {
  const isUser = msg.sender === 'user';
    return (
      <View className={`${isUser ? 'items-end' : 'items-start'} mb-6 w-full`}>
          <View className={`bg-black-800 rounded-lg px-3 py-2 w-[85%] overflow-hidden`}>
            <View className='flex-row justify-between items-center mb-3'>
              <Typography size={16} weight='400' color={'#F7F7F7'}>Money request</Typography>
              <Typography size={16} weight='500' color={'#F7F7F7'}><Naira/> {msg.data.amount}</Typography>
            </View>
<Typography size={14} weight='500' color={Colors.gray.medium}>
  {msg?.createdAt
    ? new Date(msg.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
    : 'Invalid Date'}
</Typography>  
          <AppButton handlePress={handleBtnPress} title='View request' disabled={msg.data.status === 'paid' ? false:true} style={{width: 114, marginTop: 12}} height={40}/>
          </View>
    </View>
  )
}

export default PaymentEvent
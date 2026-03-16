import Typography from '@/components/formatting/Typography'
import TopHeader from '@/components/ui/TopHeader'
import Wrapper from '@/components/ui/Wrapper'
import DepositeCard from '@/components/wallets/DepositeCard'
import { Colors } from '@/constants/Colors'
import showToast from '@/helpers/utils/showToast'
import { RootState } from '@/redux/store'
import Clipboard from '@react-native-clipboard/clipboard'
import React from 'react'
import { useSelector } from 'react-redux'

const DepositeBank = () => {
  const userWallet = useSelector((state: RootState) => state.user.Wallet);
  const handleCopy = (text: string) => {
    if (!text) return;
    Clipboard.setString(text); 
showToast("success",'Copied!', `${text} has been copied to clipboard`)
  };
  return (
    <Wrapper>
      <TopHeader title='Deposit bank' otherStyle={{paddingHorizontal:0}} />
      <Typography size={16} weight='400' color={Colors.gray.medium} style={{ marginTop: 24 }}>This account details can be used to fund your KudiCall account at anytime</Typography>

      <DepositeCard textVal='Account name' textDesc={userWallet?.account_name} onCopy={() => handleCopy(userWallet?.account_name || '')} showBtn={true} />
      <DepositeCard textVal='Account number' textDesc={userWallet?.account_number} onCopy={() => handleCopy(userWallet?.account_number || '')} showBtn={true} />
      <DepositeCard textVal='Bank' textDesc={userWallet?.bank_name} onCopy={() => handleCopy(userWallet?.bank_name || '')} showBtn={true} />
      <DepositeCard textVal='Transaction fee' textDesc='100' />
      <DepositeCard textVal='Maximum daily deposit' textDesc='2,000' />
      <DepositeCard textVal='Deposit limit' textDesc='1,000 - 2,000,000' showLine={false} />
    </Wrapper>
  )
}

export default DepositeBank
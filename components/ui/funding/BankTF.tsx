import Typography from '@/components/formatting/Typography'
import { ShareIcon } from '@/components/icons/ShareIcon'
import { Colors } from '@/constants/Colors'
import showToast from '@/helpers/utils/showToast'
import { RootState } from '@/redux/store'
import Octicons from '@expo/vector-icons/Octicons'
import Clipboard from '@react-native-clipboard/clipboard'
import React from 'react'
import { TouchableOpacity, View } from 'react-native'
import { useSelector } from 'react-redux'

const BankTF = () => {
    const userWallet = useSelector((state: RootState) => state.user.Wallet);
    
    const accountNumber = userWallet?.account_number;
    
    const handleCopyAccountNumber = () => {
        if (!accountNumber) {
            showToast("error", "Account number not available");
            return;
        }
        
        try {
            Clipboard.setString(accountNumber);
            showToast("success", "Account number copied to clipboard");
        } catch (error) {
            console.error("Error copying account number:", error);
            showToast("error", "Failed to copy account number");
        }
    };
  
  return (
    <View style={{paddingHorizontal:16}}>
      <Typography size={16} weight='400' color={Colors.gray.medium} style={{marginVertical: 16}}>Add money via mobile or internet banking</Typography>

      <View className='border-[1px] border-[#1288FC] p-3 rounded-xl'>
        <View className='flex-row justify-between items-center mb-3'>
            <Typography size={16} weight='600' color={Colors.white.medium}>My account</Typography>
            <View className='flex-row items-center'>
                <TouchableOpacity onPress={handleCopyAccountNumber}>
                    <Octicons name="copy" size={20} color={Colors.gray.medium} />
                </TouchableOpacity>
                <TouchableOpacity className='ml-4'>
                     <ShareIcon/>
                </TouchableOpacity>
            </View>
        </View>

        <Typography size={14} weight='400' color={Colors.white.medium}>{userWallet?.bank_name ?? 'Access'} : {accountNumber ?? "Stephanie Sunday"}</Typography>
      </View>
    </View>
  )
}

export default BankTF
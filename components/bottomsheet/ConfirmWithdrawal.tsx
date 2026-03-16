import { Colors } from '@/constants/Colors'
import React from 'react'
import { View } from 'react-native'
import AppButton from '../buttons/AppButton'
import CustomSwitch from '../buttons/CustomSwitch'
import Typography from '@/components/formatting/Typography'
import { Naira } from '../icons/Naira'
import { BottomSheetModal } from '../ui/CustomBottomSheet'

interface ConfirmWithdrawalProps{
  visible: boolean
  icon?: any
  title: string
  onClose: () => void
  height?: number;
  customBtn?: React.ReactNode;
  value: boolean;
  onValueChange: (val: boolean) => void;
  snapPoints?: string[]
}

const ConfirmWithdrawal:React.FC<ConfirmWithdrawalProps> = ({ visible, title, onClose, height, customBtn, value, onValueChange, snapPoints=["50%"] }) => {
  
  return (
    <BottomSheetModal visible={visible} onClose={onClose} backdropOpacity={0.5} snapPoints={snapPoints}>
      <View className={`flex-row justify-center items-center mb-6`}>
        <Typography size={20} weight="700" style={{ color: '#ECECEC', fontFamily:'Nunito'  }}><Naira/> {title}</Typography>
      </View>
      
      <View className='flex-row justify-between items-center mb-3 mt-4'>
        <Typography size={14} weight='600' color={Colors.white.dark}>Name</Typography>
        <Typography size={14} weight='600' color={Colors.white.dark}>Adegoke Williams Michael</Typography>
      </View>
      <View className='flex-row justify-between items-center mb-3'>
        <Typography size={14} weight='600' color={Colors.white.dark}>Account No.</Typography>
        <Typography size={14} weight='600' color={Colors.white.dark}>0816251728</Typography>
      </View>
      <View className='flex-row justify-between items-center mb-3'>
        <Typography size={14} weight='600' color={Colors.white.dark}>Bank</Typography>
        <Typography size={14} weight='600' color={Colors.white.dark}>Access bank</Typography>
      </View>
      <View className='flex-row justify-between items-center mb-3'>
        <Typography size={14} weight='600' color={Colors.white.dark}>Amount</Typography>
        <Typography size={14} weight='600' color={Colors.white.dark}><Naira/> 2,000</Typography>
      </View>
      <View className='flex-row justify-between items-center mb-3'>
        <Typography size={14} weight='600' color={Colors.white.dark}>Transaction fee</Typography>
        <Typography size={14} weight='600' color={Colors.white.dark}><Naira/> 10</Typography>
      </View>
      <View className='flex-row justify-between items-center mb-3'>
        <Typography size={14} weight='600' color={Colors.white.dark}>Points (50)</Typography>
        <View className='flex-row items-center'>
          <Typography size={14} weight='600' color={Colors.white.dark} style={{marginRight: 8}}>- <Naira/> 10</Typography>
          <CustomSwitch value={value} onValueChange={onValueChange} />
        </View>
      </View>

      <View className='h-[76px] flex-row mt-5 justify-between items-center px-3'>
          <AppButton variant='secondary' title="Cancel" height={48} style={{ width: '48%'}} handlePress={onClose} />
          <AppButton isLoading={false} title="Confirm" style={{ width: '48%'}} height={48}/>
      </View>
    </BottomSheetModal>
  )
}

export default ConfirmWithdrawal
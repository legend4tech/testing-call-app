import { Colors } from '@/constants/Colors'
import React from 'react'
import { View } from 'react-native'
import AppButton from '../buttons/AppButton'
import Typography from '@/components/formatting/Typography'
import { Naira } from '../icons/Naira'
import { BottomSheetModal } from '../ui/CustomBottomSheet'

interface ExtraAndComplementaryProductStoreProps{
  visible: boolean
  icon?: any
  title: string
  desc: string
  data: any
  onClose: () => void;
  onConfirm?: () => void;
  height?: number;
  customBtn?: React.ReactNode;
  snapPoints?: string[]
}

const ConfirmTransaction:React.FC<ExtraAndComplementaryProductStoreProps> = ({ visible, title, onClose, height, data, desc, customBtn, onConfirm, snapPoints=["50%"]}) => {
  return (
      <BottomSheetModal visible={visible} onClose={onClose} backdropOpacity={0.5} snapPoints={snapPoints}>
        <Typography size={20} weight="500" style={{ color: '#ECECEC', fontFamily:'Nunito', marginBottom: 24}}>{title}</Typography>

      <Typography size={16} weight="400" style={{ color: '#ECECEC', fontFamily:'Nunito'  }}>{desc}</Typography>
      <View className='flex-row justify-between items-center mb-3 mt-7'>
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
        <Typography size={14} weight='600' color={Colors.white.dark}><Naira /> 2,000</Typography>
      </View>

      <View className='h-[76px] flex-row justify-between mt-5 items-center px-3'>
          <AppButton variant='secondary' title="Cancel" height={48} style={{ width: '48%'}} handlePress={onClose} />
          <AppButton isLoading={false} title="Confirm" style={{ width: '48%'}} height={48} handlePress={onConfirm}/>
      </View>
    </BottomSheetModal>
  )
}

export default ConfirmTransaction
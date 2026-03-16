import { Colors } from '@/constants/Colors';
import React, { useEffect } from 'react';
import { Image, View } from 'react-native';
import AppButton from '../buttons/AppButton';
import Typography from '@/components/formatting/Typography';
import { BottomSheetModal } from '../ui/CustomBottomSheet';

interface RemoveImgSheetProps{
    visible: boolean;
    onClose: () => void
    title?: string;
    onRightBtnClick?:() => void
    img?:any;
    subTitle?: string;
    leftText?:string;
    rightText?:string;
    loading?:boolean;
    variant?: any;
    snapPoints?: string[]
}

const RemoveImgSheet:React.FC<RemoveImgSheetProps> = ({visible, onClose,loading, onRightBtnClick, variant, leftText, rightText, snapPoints=["60%"], title, subTitle, img}) => {
  useEffect(()=>{
if(!loading){
  onClose()
}
  },[loading])
  return (
    <BottomSheetModal footer={ <View className='h-[76px] flex-row  justify-between items-center px-3'>
            <AppButton variant='secondary' title={leftText??"Cancel"} height={48} style={{ width: '48%'}} handlePress={onClose} />
            <AppButton isLoading={loading} variant={variant} title={rightText ?? ""} style={{ width: '48%'}}  height={48} handlePress={onRightBtnClick}/>
        </View>} visible={visible} onClose={onClose} backdropOpacity={0.5} snapPoints={snapPoints}>
       <Typography size={20} weight="700" style={{ color: Colors.white.dark, fontFamily:'Nunito'  }}> {title} </Typography>

        <View className='flex-row justify-center my-10'>
            <Image source={img} className='h-[122px] w-[122px]'/>
        </View>

        <Typography size={16} weight="400" style={{color: Colors.white.light, fontFamily:'Nunito'}}>{subTitle}</Typography>

       
    </BottomSheetModal>
  )
}

export default RemoveImgSheet
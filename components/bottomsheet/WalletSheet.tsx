import { Colors } from '@/constants/Colors';
import React from 'react';
import { Image, Pressable, ScrollView } from 'react-native';
import Typography from '@/components/formatting/Typography';
import { BottomSheetModal } from '../ui/CustomBottomSheet';

interface WalletSheetProps{
    visible: boolean;
    onClose: () => void
    onSelect?: (item: any) => void;
    title?: string;
    data: any;
    bigSize?: boolean;
    snapPoints?: string[]
}

const WalletSheet:React.FC<WalletSheetProps> = ({visible, onClose, title, data, onSelect, bigSize=false, snapPoints=["30%"]}) => {
  return (
    <BottomSheetModal visible={visible} onClose={onClose}  snapPoints={snapPoints}>
        <Typography size={20} weight="500" style={{ color: Colors.white.dark, fontFamily:'Nunito', marginBottom: 16}}>{title}</Typography>

        <ScrollView>
            {data.map((item: any, index: number) => {
                const isLast = index === data.length - 1
                return(
            <Pressable onPress={() => onSelect && onSelect(item)} key={item.id} className={`mt-3 flex-row items-center ${!isLast?'border-b-[0.5px] border-b-gray-900 pb-3':''}`}>
                {item.flag&&<Image source={item.flag} className={`${bigSize ? 'w-10 h-10':'w-6 h-6'} rounded-full mr-3`}/>}
                <Typography size={16} weight='400' color={Colors.white.light}>{item.country}</Typography>
            </Pressable>
        )})}
        </ScrollView>
    </BottomSheetModal>
  )
}

export default WalletSheet
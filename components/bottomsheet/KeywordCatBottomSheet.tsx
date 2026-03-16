import Typography from '@/components/formatting/Typography';
import { Colors } from '@/constants/Colors';
import React from 'react';
import { Pressable, View } from 'react-native';
import { BottomSheetModal } from '../ui/CustomBottomSheet';

type keywordType = {
    id: number,
    value: string
}

interface KeywordCatBottomSheetProps{
    visible: boolean;
    onClose: () => void;
    title?: string;
    data?: keywordType[];
    snapPoints?: string[]
    selectedKeyword: any;
    setSelectedKeyword: (item: keywordType) => void;
}

const KeywordCatBottomSheet:React.FC<KeywordCatBottomSheetProps> = ({visible, onClose, title, data, snapPoints, selectedKeyword, setSelectedKeyword}) => {
  
  const handleItemPress = (item: keywordType) => {
    setSelectedKeyword(item);
    onClose();
  };

  return (
    <BottomSheetModal  scrollable={true} visible={visible} onClose={onClose} backdropOpacity={0.5} snapPoints={snapPoints}>
      <Typography size={20} weight="500" style={{ color: Colors.white.mediumLight, fontFamily:'Nunito'  }}>{title}</Typography>

      <View className='pb-[200px]'>
        {data?.map((item, idx) => {
            const isSelected = selectedKeyword?.id === item.id;
            return(
            <Pressable onPress={() => handleItemPress(item)} key={idx} className='flex-row justify-between items-center mt-7'>
                <Typography size={18} weight='600' color={Colors.white.mediumLight}>{item?.name}</Typography>
                 <View className={`h-6 w-6 rounded-full border mr-2 items-center justify-center ${isSelected ? 'border-[#0B5297]' : 'border-[#6A6A6A]'}`} >
                    {isSelected && <View className="h-4 w-4 rounded-full bg-[#0B5297]" />}
                </View>
            </Pressable>
        )})}
      </View>
    </BottomSheetModal>
  )
}

export default KeywordCatBottomSheet
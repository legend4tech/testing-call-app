import { Colors } from '@/constants/Colors';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, View } from 'react-native';
import AppButton from '../buttons/AppButton';
import Typography from '@/components/formatting/Typography';
import { BottomSheetModal } from '../ui/CustomBottomSheet';

interface SendProductSheetProps{
    visible: boolean;
    participant: any[];
    onClose: () => void
    title?: string;
    onRightBtnClick?:() => void
    rightText?:string;
    variant?: any;
    snapPoints?: string[]
}

const SendProductSheet:React.FC<SendProductSheetProps> = ({visible, onClose, participant, snapPoints=["58%"], variant, rightText, onRightBtnClick, title}) => {
  const [selected, setSelected] = useState<number[]>([]);

  const isAllSelected = selected.length === participant.length;

  const toggleParticipant = (index: number) => {
    setSelected((prev) => {
      if (prev.includes(index)) {
        return prev.filter((i) => i !== index);
      } else {
        return [...prev, index];
      }
    });
  };

  const toggleAll = () => {
    if (isAllSelected) {
      setSelected([]);
    } else {
      setSelected(participant.map((_, i) => i));
    }
  };

  useEffect(() => {
    if (!visible) {
      setSelected([]); 
    }
  }, [visible]);
  
  return (
      <BottomSheetModal  visible={visible} footer={<View className='mb-7 ml-1 justify-end items-center bg-primary'>
         <Pressable onPress={toggleAll} className='flex-row items-center w-full mb-9'>
          <View 
    className={`h-6 w-6 rounded-[4px] border mr-3 items-center justify-center ${isAllSelected ? 'border-[#ECECEC]' : 'border-[#ECECEC]'}`}
  >

             <LinearGradient  colors={["#1288FC", "#0B5297"]}  className={`h-6 w-6 rounded-[4px] mr-3 items-center justify-center ${isAllSelected ? 'bg-[#0B5297]' : 'border border-[#ECECEC]'}`}  >
                 {isAllSelected && <MaterialIcons name="done" size={18} color="white" />}
             </LinearGradient>
  </View>
             <Typography size={16} weight='500' color={Colors.white.light}>Everyone on this call</Typography>
         </Pressable>
         <AppButton isLoading={false} variant={variant} title={rightText ?? ""} style={{ width: '100%'}} height={52} handlePress={onRightBtnClick}/>
      </View>} onClose={onClose} backdropOpacity={0.5} snapPoints={snapPoints}>
      <Typography size={20} weight="700" style={{ color: Colors.white.dark, fontFamily:'Nunito', marginBottom: 16}}> {title} </Typography>

      <ScrollView>
        {participant.map((item: any, index: number) => {
          const isSelected = selected.includes(index);
          const islast = index === participant.length - 1
          return(
<Pressable onPress={() => toggleParticipant(index)} key={index} className='flex-row items-center pb-2'>
  <View 
    className={`h-6 w-6 rounded-[4px] border mr-3 items-center justify-center ${isSelected ? 'border-[#ECECEC]' : 'border-[#ECECEC]'}`}
  >
    {isSelected && (
      <LinearGradient 
        colors={["#1288FC", "#0B5297"]} 
        className={`h-full w-full rounded-[4px] items-center justify-center`}
      >
        <MaterialIcons name="done" size={18} color="white" />
      </LinearGradient>
    )}
  </View>
  <Image source={item.pics} className={`w-10 h-10 rounded-full ${!islast ? 'mb-4':''}`}/>
  
  {/* Corrected View with border and padding */}
  <View className={`${!islast ? 'border-b-[0.3px] border-b-gray-900 pb-4' : ''} flex-1 ml-2`}>
    <Typography size={16} weight='500' color={Colors.white.light}>
      Save to store
    </Typography>
  </View>
</Pressable>
          )
        })}
      </ScrollView>

      
    </BottomSheetModal>
  )
}

export default SendProductSheet
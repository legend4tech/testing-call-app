import { Colors } from '@/constants/Colors';
import Octicons from '@expo/vector-icons/Octicons';
import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import Typography from '@/components/formatting/Typography';
import { Naira } from '../icons/Naira';

interface DepositeCardProps{
    textVal: string;
    textDesc: string |undefined;
    onCopy?: ()=>void;
    showBtn?: boolean;
    showLine?: boolean;
}

const DepositeCard: React.FC<DepositeCardProps> = ({textVal, textDesc, onCopy, showBtn, showLine=true}) => {
  return (
    <View className={`mt-3 ${showLine ? 'border-b-[0.5px] border-b-gray-900 pb-3':''}`}>
      <Typography size={18} weight='600' color={Colors.white.light}>{textVal}</Typography>
      <View className='flex-row items-center'>
        <Typography size={16} weight='400' color={Colors.gray.medium}><Naira/> {textDesc}</Typography>
        {showBtn&&<TouchableOpacity onPress={onCopy} className='ml-3'>
            <Octicons name="copy" size={20} color={Colors.gray.medium} />
        </TouchableOpacity>}
      </View>
    </View>
  )
}

export default DepositeCard
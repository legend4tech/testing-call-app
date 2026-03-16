import { Colors } from '@/constants/Colors';
import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import Typography from '@/components/formatting/Typography';

interface HeadLabelWithSeamoreProps{
    title?: string;
    showSeeMore?: boolean;
    onClickSeeMore?: () => void;
    otherStyle?: any
}

const HeadLabelWithSeamore:React.FC<HeadLabelWithSeamoreProps> = ({title, showSeeMore = true, onClickSeeMore, otherStyle}) => {
  return (
    <View className="flex flex-row justify-between items-center" style={otherStyle}>
        <Typography size={20} weight="600" color={Colors.white.dark} style={{fontFamily:'Nunito'}}>{title}</Typography>
        {showSeeMore&&<TouchableOpacity activeOpacity={0.6} onPress={onClickSeeMore}>
            <Typography size={14} weight="600" color={Colors.gray.medium2} style={{fontFamily:'Nunito'}}>See more</Typography>
        </TouchableOpacity>}
    </View>
  )
}

export default HeadLabelWithSeamore
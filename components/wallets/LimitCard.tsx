import { Colors } from '@/constants/Colors';
import React from 'react';
import { Image, View } from 'react-native';
import Typography from '@/components/formatting/Typography';
import { Naira } from '../icons/Naira';

interface LimitCardProps{
    islast: boolean;
    icon: any;
    val: {
        id: number, title: string, lim: string, currency: string
    }
}

const LimitCard:React.FC<LimitCardProps> = ({islast, icon, val}) => {
  return (
    <View className={`mb-2.5 ${islast ? '':'border-b-[0.5px] border-b-gray-900 pb-2.5'}`}>
        <View className="flex-row justify-between items-center">
            <View className="gap-1">
                <View className="flex-row items-center">
                    <Image source={icon} resizeMode="contain" className="w-5 h-5 mr-2" style={{tintColor: '#fff'}} />
                    <Typography size={18} weight="600" color={Colors.white.light}>{val.title}</Typography>
                </View>

                <Typography size={16} weight="400" color={Colors.gray.medium}><Naira/> {val.lim}</Typography>
            </View>
        </View>
    </View>
  )
}

export default LimitCard
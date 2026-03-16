import Typography from '@/components/formatting/Typography';

import { CallIcon } from '@/components/icons/CallIcon';

import { VideoCallIcon } from '@/components/icons/VideoCall';

import { Colors } from '@/constants/Colors';

import images from '@/constants/images';

import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import MaterialIcons from '@expo/vector-icons/MaterialIcons';

import React from 'react';

import { Image, TouchableOpacity, Text, View } from 'react-native';



interface CallLogCardProps{

    data: any;

    onPress?: () => void;

    onLongPress?: () => void;

    isSelected?: boolean;

    lastChild: boolean;

    marginB?: number;

    opacity?: number;

}



export const CallLogCard:React.FC<CallLogCardProps> = ({data, onPress, onLongPress, isSelected, marginB = 20, opacity=1, lastChild}) => {

    const displayPics = [images.avatar, images.avatar1, images.avatar2, images.avatar3]



  return (

    <TouchableOpacity activeOpacity={0.6} onPress={onPress} onLongPress={onLongPress} style={{marginBottom: marginB}} className={`flex-row justify-between items-center ${isSelected ? 'bg-[#1A1A1A] px-1 py-2 ' : ''} rounded-xl`}>

        <View className='w-14 h-14 relative mr-3 mb-3'>

            <Image source={displayPics[data?.id||0]} className='w-full h-full rounded-full'/>

            <View className='bg-[#006C60] h-2.5 w-2.5 border border-white rounded-full absolute right-1'/>

        </View>

        <View className={`flex-row flex-1 items-center justify-between ${!lastChild?'border-b-[0.5px] border-b-[#292929]':''} pb-3 pt-1`}>

            <View className='gap-y-1.5'>

                <Typography size={16} weight='500' style={{color: Colors.white.light}}>{data?.name || ''}{data?.times > 0 && <Text> ({String(data.times)})</Text>}</Typography>

                {data?.endResult &&<View className='flex-row'>

                    <Typography size={10} weight='400' style={{color: Colors.white.dark,}}>#123322 <Text style={{color: '#454545'}}>•</Text> $2000 <Text style={{color: '#454545'}}>• </Text></Typography>

                    <Typography size={10} weight='400' style={{color: Colors.white.dark}}>{data?.endResult || ''}</Typography>

                </View>}

                <View className='flex-row items-center'>

                    {data.callDirection === "incoming" ? <MaterialCommunityIcons name="arrow-bottom-left" size={16} color={data.callStatus === "missed" ? "#D92D20":'#039855'} /> : <MaterialIcons name="arrow-outward" size={18} color="#039855" />}

                    <Typography size={10} weight='400' style={{color: Colors.gray.medium}}>29 April, 2025 <Text style={{color: '#454545'}}>•</Text> 13:23</Typography>

                </View>

            </View>

            {data.callType === 0 ? <VideoCallIcon/> : <CallIcon/>}

        </View>

    </TouchableOpacity>

  )

}


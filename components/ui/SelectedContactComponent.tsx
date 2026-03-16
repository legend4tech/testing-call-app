import Icons from '@/constants/Icons';
import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { FlatList, Image, TouchableOpacity, View } from 'react-native';
import Typography from '@/components/formatting/Typography';

interface SelectedContactComponent{
    selectedContacts: any;
    placeVoiceCall?: ()=>void;
    placeVideoCall?: ()=>void;
    removeContact?: (id: number) => void;
}

const SelectedContactComponent:React.FC<SelectedContactComponent> = ({selectedContacts, placeVoiceCall, placeVideoCall, removeContact}) => {
  return (
     <View className="mb-5 mt-3 flex-row items-center justify-between">
      <FlatList
        horizontal
        data={selectedContacts}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View className="mr-2 flex-col items-center">
            <View className="h-[56px] w-[56] rounded-full relative bg-[#1E1E2D]">
                <Image source={Icons.profile} resizeMode='cover' className="h-full w-full" />
                <TouchableOpacity onPress={() => removeContact?.(item.id)}>
                    <Ionicons name="close-circle" size={16} color="#ECECEC" style={{position: 'absolute', bottom: 0, right: 0}}/>
                </TouchableOpacity>
            </View>
            <Typography size={12} weight='500' style={{color: '#ECECEC'}}>{item.name.length > 5 ? `${item.name.slice(0, 7)}..` : item.name}</Typography>
          </View>
        )}
        contentContainerStyle={{ paddingRight: 8 }}
        showsHorizontalScrollIndicator={false}
        style={{ flex: 1 }}
      />

      <View className="flex-row items-center ml-2">
        <TouchableOpacity className='h-[56px] w-[56px] mr-4 border border-[#ECECEC] flex-col justify-center items-center rounded-full'>
            <Image source={Icons.blueMsg} className="h-6 w-6" />
        </TouchableOpacity>
        <TouchableOpacity className='h-[56px] w-[56px] border border-[#ECECEC] flex-col justify-center items-center rounded-full'>
            <Image source={Icons.blueCall} className="h-6 w-6" />
        </TouchableOpacity>
      </View>
    </View>
  )
}

export default SelectedContactComponent
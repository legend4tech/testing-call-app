import Feather from '@expo/vector-icons/Feather';
import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import Typography from '@/components/formatting/Typography';

const ExpandHeader = ({title, visible, handlePress}: {title: string, visible: boolean, handlePress: () => void}) => {
  return (
    <TouchableOpacity 
      onPress={handlePress}
      activeOpacity={0.6}
    >
      <View className='flex-row items-center my-4 justify-between'>
        <Typography color='#8F8F8F' weight='400' size={18}>{title || ''}</Typography>
        <Feather 
          name={visible ? "chevron-up" : "chevron-down"} 
          size={24} 
          color="#8F8F8F" 
        />
      </View>
    </TouchableOpacity>
  )
}

export default ExpandHeader
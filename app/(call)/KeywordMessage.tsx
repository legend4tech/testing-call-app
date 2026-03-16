import BackButton from '@/components/buttons/BackButton';
import Typography from '@/components/formatting/Typography';
import Wrapper from '@/components/ui/Wrapper';
import { Colors } from '@/constants/Colors';
import Icons from '@/constants/Icons';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { Image, ScrollView, TextInput, View } from 'react-native';

const KeywordMessage = () => {
const [prompt, setPrompt] = useState('');
  const goBack = () => router.back()
  const { keyword } = useLocalSearchParams()
  return (
    <Wrapper>
        <View className="h-full w-full py-[10px] flex-1 bg-primary">
            <View className="flex-row items-center">
                <BackButton handlePress={goBack} otherStyles="width: 10%" />
                <Typography size={20} weight="700" style={{ marginLeft: 10, color: Colors.white.dark }}>{keyword}</Typography>
            </View>
            <View className='mt-6'>
                <ScrollView>
                    <Typography size={20} weight="700" style={{ marginLeft: 10, color: Colors.white.dark, textAlign: 'center', marginBottom: 4 }}>Today</Typography>
                    <Typography size={16} weight="600" style={{ marginLeft: 10, color: Colors.white.dark }}>Your request will be sent to top ‘egusi’ vendors, be as descriptive as possible about what you need.</Typography>
                </ScrollView>
            </View>
        </View>
        <View className='h-[60px] p-4 bg-[#141414] rounded-full flex-row justify-between items-center'>
            <TextInput
                className="flex-1 text-white bg-transparent text-base"
                placeholder="Type here"
                placeholderTextColor="#999999" 
                selectionColor="#ffffff"  
                value={prompt}
                onChangeText={setPrompt}
                />
            <View className='bg-[#292929] mx-3 w-10 h-10 rounded-full flex-row justify-center items-center'>
                <Ionicons name="attach" size={24} color="#DADADA" />
            </View>
            <View className='bg-[#292929] w-10 h-10 rounded-full flex-row justify-center items-center'>
                <Image source={Icons.mic} resizeMode="contain" style={{ width: 24, height: 24,}}/>
            </View>
        </View>
    </Wrapper>
  )
}

export default KeywordMessage
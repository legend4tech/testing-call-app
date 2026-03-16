import BackButton from '@/components/buttons/BackButton';
import Typography from '@/components/formatting/Typography';
import Wrapper from '@/components/ui/Wrapper';
import { Colors } from '@/constants/Colors';
import { Country } from '@/helpers/types/types';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { FlatList, Image, KeyboardAvoidingView, Platform, TextInput, TouchableOpacity, View } from 'react-native';
import countries from '../../data/country_data.json';

const CountryList = () => {
  const [value, setValue] = useState('');
  const {type}=useLocalSearchParams()
  const [filteredCountries, setFilteredCountries] = useState<Country[]>(countries);

  useEffect(() => {
    const search = value.toLowerCase();
    const filtered = countries.filter(
      (country) =>
        country.country.toLowerCase().includes(search) ||
        country.code.toLowerCase().includes(search) ||
        country.iso.toLowerCase().includes(search)
    );
    setFilteredCountries(filtered);
  }, [value]);
  const handleClick=function(item:any){
    if(type==="setNewAdress"){
      router.push({ pathname: '/SetNewAdress', params: { country: JSON.stringify(item) },});
    }
    else if(type==="contact"){
      router.push({ pathname: '/(call)/AddContact', params: { country: JSON.stringify(item) },});
    }
    else{
      router.push({ pathname: '/phoneNumber/[action]', params: {  action: 'phone',  country: JSON.stringify(item) },});
    }
  }
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
      <Wrapper>
        <View className='mb-4 flex-row'>
          <BackButton handlePress={()=>router.back()}/>
          <TextInput
            placeholder='Search country'
            className='flex-1 ml-4 text-lg leading-6 font-medium text-white'
            placeholderTextColor={Colors.gray.medium}
            selectionColor={'#fff'}
            value={value}
            onChangeText={setValue}
          />
        </View>

        <FlatList
          data={filteredCountries}
          keyExtractor={(item) => item.iso}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{paddingBottom: 30}}
          renderItem={({ item, index}) => {
            const flagUrl = `https://flagcdn.com/w80/${item.iso.toLowerCase()}.png`;
            const isLast = index === filteredCountries.length - 1
            return(
            <TouchableOpacity onPress={()=>handleClick(item)} className={`py-4 ${!isLast && 'border-b border-gray-800'} flex-row items-center`}>
              <Image source={{ uri: flagUrl }} className='w-7 h-5 object-cover mr-4'/>
              <Typography size={16} weight='500' color={Colors.white.light}>{item.country} ({item.code})</Typography>
            </TouchableOpacity>
          )}}
        />
      </Wrapper>
    </KeyboardAvoidingView>
  );
};

export default CountryList;

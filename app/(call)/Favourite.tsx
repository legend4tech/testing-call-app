import BackButton from '@/components/buttons/BackButton';
import Typography from '@/components/formatting/Typography';
import { ContactCard } from '@/components/ui/homeModules/ContactCard';
import Wrapper from '@/components/ui/Wrapper';
import { favorites } from '@/data/dummyData';
import { EvilIcons } from '@expo/vector-icons';
import AntDesign from '@expo/vector-icons/AntDesign';
import { router } from 'expo-router';
import React from 'react';
import { ScrollView, TouchableOpacity, View } from 'react-native';

const filterOptions = [
    {id: 2, label: 'Type', defaultVal: 'All'},
    {id: 1, label: 'Category', defaultVal: 'All'},
]

const Favourite = () => {
  const goBack = () => router.back()

   const handleNav = (filter: any) => {
        if (filter.label === 'Type') {
            return router.push({pathname: '/(call)/FilterPopularKeywords', params: {filterType: 'favType'}})
        }
        router.push({pathname: '/(call)/FilterPopularKeywords', params: {filterType: 'favCategory'}})
    }

  return (
    <Wrapper>
        <View className="h-full w-full py-[10px] flex-1 bg-primary">
            <View className="flex-row justify-between items-center px-0.5">
               <View className="flex-row items-center">
                    <BackButton handlePress={goBack} otherStyles="width: 10%" />
                    <Typography size={20} weight="700" style={{ marginLeft: 10, color: '#B5B5B5' }}>Favourites</Typography>
                </View>
                <TouchableOpacity onPress={()=>router.push({pathname: '/(call)/DefaultCall', params: {routeName: 'favorite'}})} className='h-10 w-10 rounded-full bg-[#1C1C1C] flex-row justify-center items-center'>
                    <AntDesign name="adduser" size={22} color="#ECECEC" />
                </TouchableOpacity>
            </View>

            <ScrollView>
                <View className='mt-5'>
                    <View className='flex-row items-center mb-4'>
                        {filterOptions.map(filter => 
                        <TouchableOpacity key={filter.id} onPress={()=>handleNav(filter)} className='h-[44px] w-[112px] py-2.5 px-3 mr-4 rounded-full bg-[#292929] mt-4 flex-row justify-between items-center'>
                            <View className=''>
                                <Typography size={12} weight='500' style={{color: '#8F8F8F'}}>{filter.label}</Typography>
                                <Typography size={14} weight='500' style={{color: '#ECECEC'}}>{filter.defaultVal}</Typography>
                            </View>
                            <EvilIcons name="chevron-down" size={30} color="#ECECEC" />
                        </TouchableOpacity>)}
                    </View>
                </View>
                <Typography size={18} weight='400' style={{color: '#B5B5B5', marginBottom: 14}}>Drag to reorder favorites</Typography>
                {favorites.map((fav, index) => {
                    const isLast = index === favorites.length - 1;
                    return(
                    <ContactCard opacity={0.7} lastChild={isLast} key={fav.id} marginB={8} data={fav} inFavorite={true}/>
                )})}
            </ScrollView>
        </View>
    </Wrapper>
  )
}

export default Favourite
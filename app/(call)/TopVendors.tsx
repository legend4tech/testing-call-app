import { AboutKeyword } from '@/components/bottomsheet/AboutKeyword'
import BackButton from '@/components/buttons/BackButton'
import Typography from '@/components/formatting/Typography'
import { KitchenCard } from '@/components/ui/homeModules/KitchenCard'
import MainSearchBar from '@/components/ui/MainSearchBar'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import Icons from '@/constants/Icons'
import { vendors } from '@/data/dummyData'
import { EvilIcons, Feather } from '@expo/vector-icons'
import { router } from 'expo-router'
import React, { useState } from 'react'
import { FlatList, TouchableOpacity, View } from 'react-native'

const filterOptions = [
    {id: 1, label: 'Category', defaultVal: 'All'},
    {id: 2, label: 'Rating', defaultVal: 'All'},
    {id: 3, label: 'Badge', defaultVal: '4'},
]

const items = [
    'Shop from vendors who are top rated',
    'Call or message vendors instantly',
]

const TopVendors = () => {
    const [showModal, setShowModal] = useState(false)
    const goBack = () => router.back()

    const handleNav = (filter: any) => {
        if (filter.label === 'Rating') {
            return router.push({pathname: '/(call)/FilterPopularKeywords', params: {filterType: 'vendorsRating'}})
        }
        if (filter.label === 'Badge') {
            return router.push({pathname: '/(call)/FilterPopularKeywords', params: {filterType: 'vendorsBadge'}})
        }
        router.push({pathname: '/(call)/FilterPopularKeywords', params: {filterType: 'vendorsCategory'}})
    }
    
  return (
    <Wrapper>
        <View className="h-full w-full py-[10px] flex-1 bg-primary">
            <View className="flex-row justify-between items-center px-0.5">
               <View className="flex-row items-center">
                    <BackButton handlePress={goBack} otherStyles="width: 10%" />
                    <Typography size={20} weight="700" style={{ marginLeft: 10, color: Colors.white.dark }}>Top vendors</Typography>
                </View>
                <TouchableOpacity onPress={()=>setShowModal(true)} className='h-10 w-10 rounded-full bg-[#1C1C1C] flex-row justify-center items-center'>
                    <Feather name="info" size={22} color={Colors.white.light} style={{transform: [{rotate: '180deg'}]}}/>
                </TouchableOpacity>
            </View>

            <View className='mt-7'>
                 <MainSearchBar placeholder='Search for a vendor or keyword' searchable={false}/>
                 <View className='flex-row justify-between items-center mb-4'>
                    {filterOptions.map(filter => 
                    <TouchableOpacity key={filter.id} onPress={()=>handleNav(filter)} className='h-[44px] w-[112px] py-2.5 px-3 rounded-full bg-[#141414] mt-4 flex-row justify-between items-center'>
                        <View className=''>
                            <Typography size={12} weight='500' style={{color: Colors.gray.medium2}}>{filter.label}</Typography>
                            <Typography size={14} weight='500' style={{color: Colors.white.mediumLight}}>{filter.defaultVal}</Typography>
                        </View>
                        <EvilIcons name="chevron-down" size={30} color={Colors.white.light} />
                    </TouchableOpacity>)}
                 </View>

                 <AboutKeyword title='About top vendors' image={Icons.aboutKeyword} items={items} paragragh1='Browse through a list of our top performing vendors.' footer='Connect with the right vendors and save search time' visible={showModal} height={600} keyword={'Popular'} onClose={()=>setShowModal(false)}/>

                 <FlatList
                  data={vendors}
                  keyExtractor={(item) => item.normalID.toString()}
                  renderItem={({ item, index }) => (<KitchenCard data={item} opacity={0.7} lastChild={index === vendors.length - 1}/>)}
                  contentContainerStyle={{ paddingBottom: 100, flexGrow: 1, }}
                  showsVerticalScrollIndicator={false}
                 />
            </View>
        </View>
    </Wrapper>
  )
}

export default TopVendors
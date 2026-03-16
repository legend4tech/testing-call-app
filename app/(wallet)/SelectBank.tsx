import Typography from '@/components/formatting/Typography'
import MainSearchBar from '@/components/ui/MainSearchBar'
import TopHeader from '@/components/ui/TopHeader'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import Icons from '@/constants/Icons'
import { storeData } from '@/helpers/utils/storage'
import { Image } from 'expo-image'
import { router } from 'expo-router'
import React, { useEffect, useState } from 'react'
import { ActivityIndicator, FlatList, Pressable, Image as RNImage, View } from 'react-native'

export type BankType = {
    name: string;
    slug: string;
    code: string;
    logo: string;
    id: string
};

const SelectBank = () => {
    const [banks, setBanks] = useState<BankType[]>([]);
    const [loading, setLoading] = useState(false)
    const [searchText, setSearchText] = useState('');
    const filteredBanks = banks.filter((bank) =>
        bank.name.toLowerCase().includes(searchText.toLowerCase())
    );

    useEffect(() => {
        async function fethBanks() {
            try {
                setLoading(true)
                fetch('https://cdn.jsdelivr.net/gh/jsanwo64/Nigeria-Banks-Logo-API/Banks.json')
                    .then((res) => res.json())
                    .then(setBanks)

            } catch (error) {
                // Error fetching banks
            } finally {
                setLoading(false)
            }
        }
        fethBanks()
    }, []);
    const handleClick = async function (item: any) {
        await storeData("selected_bank", item)
        router.back()
    }
    return (
        <Wrapper>
            <TopHeader title='Select bank'  otherStyle={{ paddingHorizontal: 0 }}/>
            

            <View className='mt-4'>
                <FlatList 
                    data={filteredBanks} 
                    windowSize={5}
                    removeClippedSubviews={true} 
                    initialNumToRender={10}
                    stickyHeaderIndices={[0]}
                    ListHeaderComponent={
                        <View className='py-2 pb-4' style={{ }}>
                            <MainSearchBar 
                                onSearch={setSearchText} 
                                placeholder='Search bank' 
                                searchable={true} 
                                value={searchText}
                                sufixElement={
                                    <RNImage 
                                        source={Icons.search} 
                                        resizeMode="contain" 
                                        style={{ width: 20, height: 20, tintColor: Colors.gray.medium }}
                                    />
                                }
                            />
                        </View>
                    }
                    keyExtractor={(item, index) => {
                        // Use id if available, otherwise combine code with index for uniqueness
                        return item.id || `${item.code || item.slug || 'bank'}-${index}`
                    }} 
                    renderItem={({ item }) => (
                        <Pressable onPress={() => handleClick(item)} className='flex-row items-center mb-8'>
                            <Image cachePolicy="memory-disk" source={{ uri: item.logo }} contentFit="cover" className='rounded-full mr-2' style={{ width: 40, height: 40, borderRadius: 20, marginRight: 8 }} />
                            <Typography size={16} weight='400' color={Colors.white.light}>{item.name}</Typography>
                        </Pressable>
                    )} 
                    ListEmptyComponent={loading ? <ActivityIndicator size="large" /> : <Typography color={Colors.white.medium}>No banks found</Typography>}
                />
            </View>

        </Wrapper>
    )
}

export default SelectBank
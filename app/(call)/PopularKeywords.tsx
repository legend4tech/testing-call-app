import Cuate from "@/assets/svgs/cuate2.svg";
import { AboutKeyword } from '@/components/bottomsheet/AboutKeyword';
import BackButton from '@/components/buttons/BackButton';
import Typography from '@/components/formatting/Typography';
import { SearchIcon } from '@/components/icons/SearchIcon';
import MainSearchBar from '@/components/ui/MainSearchBar';
import Wrapper from '@/components/ui/Wrapper';
import { Colors } from '@/constants/Colors';
import { items } from '@/data/dummyData';
import useStoreCategories from '@/hooks/store/useStoreCategories';
import useGetKeywords from '@/hooks/useGetKeywords';
import useSafeNavigation from '@/hooks/useSafeNavigation';
import { Feather } from '@expo/vector-icons';
import EvilIcons from '@expo/vector-icons/EvilIcons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Dimensions, FlatList, ImageBackground, StyleSheet, TouchableOpacity, View } from 'react-native';

const {width} = Dimensions.get("window")

const PopularKeywords = () => {
    const [showModal, setShowModal] = useState(false)
    const [searchText, setSearchText] = useState("")
    const { StoresCategory } = useStoreCategories();
    const params = useLocalSearchParams<{ selectedCategoryId?: string }>();
    const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(params.selectedCategoryId || null);

    
    // Get category name from ID
    const selectedCategoryName = useMemo(() => {
        if (!selectedCategoryId) return 'All';
        // StoresCategory.data is the array directly (as used in FilterPopularKeywords)
        const categories = StoresCategory?.data || [];
        const category = categories.find((cat: any) => {
            // Handle both string and number ID comparisons
            const catId = String(cat.id);
            const selectedId = String(selectedCategoryId);
            return catId === selectedId;
        });
        return category?.name || 'All';
    }, [selectedCategoryId, StoresCategory?.data]);
    // Update selected category when params change (when returning from filter)
    useFocusEffect(
        useCallback(() => {
            if (params.selectedCategoryId && params.selectedCategoryId !== '') {
                setSelectedCategoryId(params.selectedCategoryId);
            } else {
                // Empty string or undefined means "All" was selected
                setSelectedCategoryId(null);
            }
        }, [params.selectedCategoryId])
    );
    
    // Also update when params change on mount
    React.useEffect(() => {
        if (params.selectedCategoryId && params.selectedCategoryId !== '') {
            setSelectedCategoryId(params.selectedCategoryId);
        } else {
            setSelectedCategoryId(null);
        }
    }, [params.selectedCategoryId]);
    
    // Only pass sortByStores if a specific category ID is selected (not "All")
    const { data: keyWord, isPending } = useGetKeywords(selectedCategoryId ? { sortByStores: selectedCategoryId } : undefined);
    const { navigate } = useSafeNavigation();
    
    const goBack = () => router.back()

    const showKeywordDetails = (keyword: any) => {
        navigate({
            pathname: '/(call)/KeywordDetails',
            params: {
                id: keyword.id,
                keywordData: JSON.stringify(keyword),
            },
        });
    }

    // Flatten all keywords from all categories and filter by search text
    const keywords = useMemo(() => {
        if (!keyWord?.data?.categories) return [];
        const allKeywords = keyWord.data.categories.flatMap((category: any) => 
            (category.keywords || []).map((keyword: any) => ({
                id: keyword.id,
                name: keyword.name,
                total_stores: keyword.total_stores || 0,
                // Keep the full keyword object for navigation
                ...keyword,
                // Map to the format expected by the render function
                title: keyword.name,
                available: keyword.total_stores?.toString() || "0"
            }))
        );

        // Filter by search text if provided
        if (searchText?.trim()) {
            const searchLower = searchText.toLowerCase().trim();
            return allKeywords.filter((keyword: any) => {
                const name = (keyword.name || '').toLowerCase();
                return name.includes(searchLower);
            });
        }

        return allKeywords;
    }, [keyWord?.data?.categories, searchText]);


  return (
    <Wrapper paddingH={8}>
        <View className="h-full w-full py-[10px] flex-1 bg-primary">
            <View className="flex-row justify-between items-center px-0.5">
               <View className="flex-row items-center">
                    <BackButton handlePress={goBack} otherStyles="width: 10%" />
                    <Typography size={20} weight="700" style={{ marginLeft: 10, color: Colors.white.dark }}> Popular keywords </Typography>
                </View>
                <View className='flex-row items-center gap-x-2'> 
                <TouchableOpacity onPress={() => navigate('/(call)/SuggestKeyword')} className='h-10 w-10 rounded-full bg-[#141414] flex-row justify-center items-center'>
                    <Feather name="plus" size={22} color={Colors.white.light} />
                </TouchableOpacity>
                <TouchableOpacity onPress={()=>setShowModal(true)} className='h-10 w-10 rounded-full bg-gray-100 flex-row justify-center items-center'>
                    <Feather name="info" size={22} color={Colors.white.light} style={{transform: [{rotate: '180deg'}]}}/>
                </TouchableOpacity>
                </View>
            </View> 

            <View className='mt-7'> 
                 <MainSearchBar 
                    placeholder='Search for a keyword' 
                    sufixElement={<SearchIcon width={24} height={24} color={Colors.gray.medium} />}
                    onSearch={setSearchText}
                    searchable={true}
                    value={searchText}
                 />
                 <TouchableOpacity onPress={()=>navigate({pathname: '/(call)/FilterPopularKeywords', params: {filterType: 'pupularKeywords', currentCategoryId: selectedCategoryId || ''}})} className='h-[44px] w-[112px] py-2.5 px-3 rounded-full bg-[#141414] my-4 flex-row justify-between items-center'>
                    <View className=''>
                        <Typography size={12} weight='500' style={{color: Colors.gray.medium2}}>Category</Typography>
                        <Typography size={14} weight='500' style={{color: Colors.white.light}}>{selectedCategoryName}</Typography>
                    </View>
                    <EvilIcons name="chevron-down" size={30} color={Colors.white.light} />
                 </TouchableOpacity>

                 <AboutKeyword snapPoints={['60%']} title='About Popular Keywords'  image={<Cuate/>}  items={items} paragragh1='Explore what others are searching for.' paragragh2='Tap a keyword to:' footer='Find popular items quickly and connect with the right vendors.' visible={showModal} height={600} keyword={'Popular'} onClose={()=>setShowModal(false)}/>

                 {isPending ? (
                    <View className="flex-1 justify-center items-center py-20">
                        <ActivityIndicator size="large" color={Colors.white.light} />
                    </View>
                 ) : (
                    <FlatList
                        data={keywords}
                        numColumns={3}
                        keyExtractor={(item, index) => item.id?.toString() || index.toString()} 
                        showsVerticalScrollIndicator={false}
                        ListEmptyComponent={
                            <View className="flex-1 justify-center items-center py-20">
                                <Typography size={16} weight='500' style={{color: Colors.gray.medium}}>
                                    {searchText?.trim() 
                                        ? `No keywords found for "${searchText}"` 
                                        : 'No keywords available'}
                                </Typography>
                            </View>
                        }
                        contentContainerStyle={{paddingBottom: 300, flexGrow: 1}}
                        columnWrapperStyle={{justifyContent: 'flex-start', columnGap: 10}}
                        renderItem={({ item, index }) => (
                            <TouchableOpacity onPress={()=>showKeywordDetails(item)} key={item.id || index} className='max-w-[33%] flex-col items-center  mb-4'>
                                <ImageBackground source={ {uri: item.image_url}} style={{ width: width*0.3, height: 100, overflow: 'hidden',borderRadius: 12,justifyContent: 'flex-end', alignItems: 'center'}} imageStyle={{borderRadius: 12}}>
                                    <LinearGradient colors={['transparent', 'rgba(0,0,0,0.8)', 'rgba(0,0,0,1)']} style={StyleSheet.absoluteFillObject}/>
                                    <Typography align="center" size={14} weight='600' numberOfLines={1} style={{color: Colors.white.light,textTransform: 'capitalize', paddingHorizontal: 3,flexShrink: 1, marginTop: 3}}>{item.name} </Typography>
                                    <View className='flex-row pb-1 items-center'>
                                        <View className='w-2 h-2 mr-1 rounded-full border border-[#E6F8F6] bg-[#006C60]'/>
                                        <Typography size={12} weight='400' style={{color: Colors.gray.medium}}>{item.total_stores || 0} available</Typography>
                                    </View>
                                </ImageBackground>
                            </TouchableOpacity>
                        )}      
                    />
                 )}
            </View>
        </View>
        {/* <AppButton title='Suggest keyword' handlePress={() => router.push('/(call)/SuggestKeyword')} /> */}
    </Wrapper>
  )
}

export default PopularKeywords
import BackButton from '@/components/buttons/BackButton'
import Typography from '@/components/formatting/Typography'
import { SearchIcon } from '@/components/icons/SearchIcon'
import ProductCategoryCard from '@/components/ui/homeModules/ProductCategoryCard'
import MainSearchBar from '@/components/ui/MainSearchBar'
import { Colors } from '@/constants/Colors'
import useStoreCategories from '@/hooks/store/useStoreCategories'
import useToggleSearchbar from '@/hooks/useToggleSearchbar'
import { Feather } from '@expo/vector-icons'
import { router } from 'expo-router'
import React from 'react'
import { Animated, FlatList, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

const Categories = () => {
  const {StoresCategory,isgettingStoresCategory}=useStoreCategories()
  const goBack = () => router.back()
  const insets = useSafeAreaInsets()

  // Use the reusable search bar toggle hook
  const { 
    showSearchBar, 
    toggleSearchBar, 
    searchBarOpacity, 
    searchBarMaxHeight 
  } = useToggleSearchbar({ 
    animationType: 'fade-expand',
    expandHeight: 60
  })

  return (
    <View style={{flex: 1,backgroundColor: Colors.primary.main,paddingHorizontal:16, paddingTop: insets.top}}>

  
    {/* // <Wrapper useBottomSafeArea={true}> */}
        <View className="h-full w-full py-[10px] flex-1 bg-primary">
            <View className='flex-row justify-between items-center mb-6'>
                <View className="flex-row items-center">
                    <BackButton handlePress={goBack} otherStyles="width: 10%" />
                    <Typography size={20} weight="700" style={{ marginLeft: 10, color: Colors.white.dark }}>Categories</Typography>
                </View>
                <View className='flex-row items-center gap-x-2'>
                <TouchableOpacity className='w-11 h-11 rounded-full bg-black-800 flex-row justify-center items-center' onPress={toggleSearchBar}>
                <SearchIcon width={24} height={24} color={Colors.white.main} />
              </TouchableOpacity>
                <TouchableOpacity onPress={()=>{}} className='h-10 w-10 rounded-full bg-[#1C1C1C] flex-row justify-center items-center'>
                    <Feather name="info" size={22} color={Colors.white.light} style={{transform: [{rotate: '180deg'}]}}/>
                </TouchableOpacity>
                </View>
            </View>
            <Animated.View 
              style={{
                opacity: searchBarOpacity,
                maxHeight: searchBarMaxHeight,
                overflow: 'hidden',
                marginBottom: 10,
              }}
              pointerEvents={showSearchBar ? 'auto' : 'none'}
            >
              <MainSearchBar placeholder='Search for a category' sufixElement={<SearchIcon width={24} height={24} color={Colors.gray.medium} />} />
            </Animated.View>
            {/* <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom: 30}}>
                <View className="flex-row flex-wrap justify-between mt-5">

                    {isgettingStoresCategory?<ActivityIndicator size="large"/>:StoresCategory?.data?.map((item: any, index: number)=>(
                            <ProductCategoryCard key={index} item={item} onCategorySelected={()=>{}}/>
                        )
                    )}
                </View>
            </ScrollView> */}
            <FlatList
                key="categories-3-columns"
                data={StoresCategory?.data}
                numColumns={3}
                columnWrapperStyle={{justifyContent: 'flex-start', alignItems: 'center',columnGap: 14}}
                renderItem={({item, index}) => {
          
          
                 
                  
                  return (
                    <ProductCategoryCard 
                      item={item} 
                      onCategorySelected={()=>{}} 
                  
   
                    />
                  );
                }}
                keyExtractor={(item) => item.id}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{paddingBottom: 100 + insets.bottom, }}
            />
        </View>
    {/* // </Wrapper> */}
    </View>
  )
}

export default Categories
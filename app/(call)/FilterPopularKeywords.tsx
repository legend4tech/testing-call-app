import AppButton from '@/components/buttons/AppButton'
import BackButton from '@/components/buttons/BackButton'
import Typography from '@/components/formatting/Typography'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import { badges, favtype, keywordcategories, ratings } from '@/data/dummyData'
import useGetProductCategories from '@/hooks/products/useGetProductCategories'
import useStoreCategories from '@/hooks/store/useStoreCategories'
import { MaterialIcons } from '@expo/vector-icons'
import { router, useLocalSearchParams } from 'expo-router'
import React, { useEffect, useState } from 'react'
import { FlatList, Platform, Pressable, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

const FilterPopularKeywords = () => {
  const { StoresCategory } = useStoreCategories();

  const [selectedFilters, setSelectedFilters] = useState<{id: string, name: string}[]>([])
  const {filterType, currentCategoryId} = useLocalSearchParams<{filterType?: string, currentCategoryId?: string}>()

const {data:categories} = useGetProductCategories()

   const checkHeading = () => {
    switch (filterType) {
        case 'pupularKeywords':
        return 'category';
        case 'vendorsRating':
        return 'rating';
        case 'favCategory':
        return 'category';
        case 'favType':
        return 'type';
        case 'vendorsBadge':
        return 'badge';
        case 'addToCustomer':
        return 'Category';
        default:
        return 'category';
    }
   };

   const getFilterOptions = () => {
    const data = (() => {
      switch (filterType) {
        case 'pupularKeywords':
        case 'favCategory':
        case 'addToCustomer':
          return allCategories;
        case 'vendorsRating':
          return ratings;
        case 'favType':
          return favtype;
        case 'vendorsBadge':
          return badges
        default:
          return keywordcategories;
      }
    })();
const hasData = (allCategories && allCategories.length > 0) || 
                (ratings && ratings.length > 0) || 
                (favtype && favtype.length > 0) || 
                (badges && badges.length > 0) || 
                (keywordcategories && keywordcategories.length > 0);
    // Create "All" option if it doesn't exist
const allOption = hasData ? { id: 'all', name: 'All' } : null;    

    // Filter out any existing "All" items and ensure our "All" is first
    const rest = data?.filter((d: any) => d.name !== 'All' && d.id !== 'all') || [];
    
    // Always place "All" at the top
    return [allOption, ...rest];
  };
const allCategories=categories?.data?.categories
  useEffect(() => {
    // Initialize with current category if provided
    const filterOptions = getFilterOptions();
    if (currentCategoryId && currentCategoryId !== '' && currentCategoryId !== 'all' && filterOptions) {
      const currentCategory = filterOptions.find((item: any) => {
        const itemId = String(item.id);
        const currentId = String(currentCategoryId);
        return itemId === currentId;
      });
      if (currentCategory) {
        setSelectedFilters([currentCategory]);
      } else {
        // Default to "All" if category not found
        const allOption = filterOptions.find((item: any) => item.id === 'all' || item.name === 'All');
        setSelectedFilters(allOption ? [allOption] : []);
      }
    } else {
      // Default to "All" option (always first in the list)
      const allOption = filterOptions?.find((item: any) => item.id === 'all' || item.name === 'All');
      setSelectedFilters(allOption ? [allOption] : []);
    }
  }, [filterType, currentCategoryId, StoresCategory?.data])

  const goBack = () => router.back()

  const handleCancelFilter = () => {
    // Reset to "All" and navigate back
    router.back();
    // Set params to reset category to "All"
    setTimeout(() => {
      router.setParams({ 
        selectedCategoryId: '',
        selectedCategoryName: 'All' 
      });
    }, 300);
  }

  const handleFilter = () => {
    const selectedCategory = selectedFilters[0];
    const selectedCategoryId = selectedCategory?.id || null;
    const selectedCategoryName = selectedCategory?.name || 'All';

    // If "All" is selected, pass empty string to clear the filter
    // Otherwise pass the category ID and name
    const categoryIdString = (selectedCategoryId === 'all' || selectedCategoryId === null) 
      ? '' 
      : String(selectedCategoryId);
    const categoryNameString = (selectedCategoryId === 'all' || selectedCategoryId === null) 
      ? 'All' 
      : selectedCategoryName;
    
    // Navigate back and set params on the parent route
    // Using router.back() then setParams might not work reliably, so we'll use a different approach
    router.back();
    
    // Use a small delay to ensure navigation completes before setting params
    setTimeout(() => {
      // Try to set params on the current route (which should be the parent after back())
      try {
        router.setParams({ 
          selectedCategoryId: categoryIdString,
          selectedCategoryName: categoryNameString 
        });
      } catch (error) {
        console.log('Could not set params, using alternative method');
        // Alternative: Store in AsyncStorage or use a global state
      }
    }, 300);
  }

  const handleSelect = (value: {id: string, name: string}) => {
    console.log('value', value?.id)
    // Only allow one selection at a time (radio button behavior)
    setSelectedFilters([value]);
  };
    const insets =useSafeAreaInsets()
  return (
     <Wrapper useTopSafeArea={Platform.OS === 'ios' ? false : true} useBottomSafeArea={false}>
      <>
      {Platform.OS === 'ios' && (
          <View
            style={{
              width: '100%',
              alignItems: 'center',
              paddingTop: 8,
              paddingBottom: 4,
            }}
          >
            <View
              style={{
                width: 60,
                height: 5,
                backgroundColor: Colors.gray.medium,
                borderRadius: 3,
              }}
            />
          </View>
        )}
      </>
        <View className="h-full w-full py-[10px] flex-1 bg-primary">
            <View className="flex-row items-center">
                  { Platform.OS === "android" && <BackButton handlePress={goBack} otherStyles="width: 10%" />}
                <Typography size={20} weight="700" style={{  color: '#B5B5B5' }}> {filterType !== 'addToCustomer' && 'Filter by'} {checkHeading()} </Typography>
            </View>

            {/* <ScrollView className="mt-10" showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom:300}}>
                {getFilterOptions()?.map((filter:any) => {
                    const isSelected = selectedFilters.some((selected) => selected.id === filter?.id)
                    return (
                        <Pressable onPress={() => handleSelect(filter as any)} key={filter?.id} className="flex-row items-center justify-between mb-9" >
                        <Typography size={18} weight="400" style={{ color: '#DADADA' }}> {filter?.name} </Typography>
                        <View className={`h-6 w-6 rounded-[4px] items-center justify-center ${isSelected ? 'bg-[#0B5297]' : 'border border-[#292929]'}`}>
                        {isSelected && <MaterialIcons name="done" size={16} color="white" />}
                        </View>
                    </Pressable>
                    )
                })}
            </ScrollView> */}
<FlatList data={getFilterOptions()} contentContainerStyle={{paddingBottom:300,paddingTop:30,flexGrow:1}} renderItem={({item}) => {
    const isSelected = selectedFilters.some((selected) => selected.id === item?.id)
    return (
        <Pressable onPress={() => handleSelect(item as any)} key={item?.id} className="flex-row items-center justify-between mb-9" >
        <Typography size={18} weight="400" style={{ color: '#DADADA' }}> {item?.name} </Typography>
        <View className={`h-6 w-6 rounded-[4px] items-center justify-center ${isSelected ? 'bg-[#0B5297]' : 'border border-[#292929]'}`}>
        {isSelected && <MaterialIcons name="done" size={16} color="white" />}
        </View>
    </Pressable>
    )
    }} ListEmptyComponent={<View className='flex-col flex-1 items-center justify-center'><Typography size={18} weight="400" style={{ color: '#DADADA',marginBottom:10 }}>No categories found</Typography> <AppButton title="Add category" style={{ width: 200}} handlePress={() => router.push('/AddCategory')} /></View>}/>
        </View>
        {filterType === 'addToCustomer' ? (
          <View style={{ position: "absolute", right: 20, left: 20, bottom: insets.bottom }}>
            <AppButton 
              title="Save" 
              style={{ width: '100%'}} 
              height={56} 
              handlePress={() => {
                const selectedCategory = selectedFilters[0];
                const selectedCategoryName = selectedCategory?.name || 'All';
                const selectedCategoryId = selectedCategory?.id === 'all' ? '' : String(selectedCategory?.id || '');
                router.back();
                setTimeout(() => {
                  router.setParams({ 
                    selectedCategoryName: selectedCategoryName === 'All' ? 'Category' : selectedCategoryName,
                    selectedCategoryId: selectedCategoryId
                  });
                }, 300);
              }} 
            />
          </View>
        ) : (
          <View className='flex-row justify-between items-center px-3' style={{ position: "absolute", right: 20, left: 20, bottom: insets.bottom }}>
            <AppButton variant='secondary' title="Discard" height={56} style={{ width: '48%'}} handlePress={handleCancelFilter} />
            <AppButton title="Save" style={{ width: '48%'}} height={56} handlePress={handleFilter} />
          </View>
        )}
    </Wrapper>
  )
}

export default FilterPopularKeywords
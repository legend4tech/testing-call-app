import AppButton from '@/components/buttons/AppButton'
import BackButton from '@/components/buttons/BackButton'
import Typography from '@/components/formatting/Typography'
import Wrapper from '@/components/ui/Wrapper'
import useGetStoreProducts from '@/hooks/products/useGetStoreProducts'
import { RootState } from '@/redux/store'
import { MaterialIcons } from '@expo/vector-icons'
import { router, useLocalSearchParams } from 'expo-router'
import React, { useEffect, useState } from 'react'
import { FlatList, Platform, Pressable, View } from 'react-native'
import { useSelector } from 'react-redux'


const FilterCustomerByProduct = () => {
  const {storeInfo} = useSelector((state:RootState) => state.user)
  const [selectedFilter, setSelectedFilter] = useState<string>('All')
  const {filterType, currentProductName} = useLocalSearchParams<{filterType?: string, currentProductName?: string}>()
  
  // Initialize with current product if provided
  useEffect(() => {
    if (currentProductName && currentProductName !== 'Product' && currentProductName !== 'All') {
      setSelectedFilter(currentProductName)
    } else {
      setSelectedFilter('All')
    }
  }, [currentProductName])
  const {storeProducts} = useGetStoreProducts({storeId:storeInfo?.id})
  
  // Extract products from the nested structure
  const products = storeProducts?.pages?.flatMap((page) => page?.data?.products ?? []) || []
  
  // Extract product names and add "All" at the beginning
  const productNames = React.useMemo(() => {
    const names = products
      .map((item: any) => item?.product?.product_name)
      .filter((name: string | undefined): name is string => !!name && name.trim() !== '') // Remove undefined/null/empty values
      .filter((name: string, index: number, self: string[]) => self.indexOf(name) === index) // Remove duplicates
    
    return names.length > 0 ? ['All', ...names] : [] // Add "All" at the beginning
  }, [products])

  const handleCancelFilter = () => {
    setSelectedFilter('All')
    router.back()
    setTimeout(() => {
      router.setParams({ 
        selectedProductName: 'Product'
      });
    }, 300);
  }

  const handleFilter = () => {
    console.log('Selected Filter:', selectedFilter)
    router.back()
    setTimeout(() => {
      router.setParams({ 
        selectedProductName: selectedFilter === 'All' ? 'Product' : selectedFilter
      });
    }, 300);
  }
  
  const goBack = () => router.back()

  const handleSelect = (value: string) => {
    setSelectedFilter(value)
  }
  return (
    <Wrapper paddingH={0} useTopSafeArea={Platform.OS === 'ios' ? false : true}>
        <View className="flex-row py-[10px] items-center px-3">
          <BackButton handlePress={goBack} otherStyles="width: 10%" />
          <Typography size={20} weight="700" style={{ marginLeft: 10, color: '#B5B5B5' }}>{filterType === 'customer' ? "Product":"Filter by product"}</Typography>
        </View>
        <View className='flex-1 mt-8 px-1'>
          <FlatList
            data={productNames}
            keyExtractor={(item, index) => `${item}-${index}`}
            renderItem={({ item }) => {
              const isSelected = selectedFilter === item
                return (
                <Pressable 
                  onPress={() => handleSelect(item)} 
                  className="flex-row items-center justify-between mb-9 px-3"
                >
                  <Typography size={18} weight="400" style={{ color: '#DADADA' }}>
                    {item}
                  </Typography>
                    <View className={`h-6 w-6 rounded-[4px] items-center justify-center ${isSelected ? 'bg-[#0B5297]' : 'border border-[#292929]'}`}>
                        {isSelected && <MaterialIcons name="done" size={16} color="white" />}
                    </View>
                </Pressable>
              )
            }}
ListEmptyComponent={
  <View className='flex-col items-center justify-center flex-1' >
    <Typography size={18} weight="400" style={{ color: '#DADADA', marginBottom: 10 }}>
      No products found
    </Typography> 
    <AppButton 
      title="Add product" 
      style={{ width: 200 }} 
      handlePress={() => router.replace('/AddProduct')}
    />
  </View>
}
contentContainerStyle={{ paddingBottom: 20, flexGrow: 1 }}  // Add flexGrow: 1            contentContainerStyle={{ paddingBottom: 20 }}
          />
        </View>
        {filterType === 'customer' ? (
          <AppButton 
            title="Save" 
            style={{ width: '100%'}} 
            height={48} 
            handlePress={() => {
              router.back()
              setTimeout(() => {
                router.setParams({ 
                  selectedProductName: selectedFilter === 'All' ? 'Product' : selectedFilter
                });
              }, 300);
            }} 
          />
        ) : (
          <View className='h-[76px] flex-row justify-between items-center px-3'>
            <AppButton variant='secondary' title="Discard" height={56} style={{ width: '48%'}} handlePress={handleCancelFilter} />
            <AppButton title="Apply filter" style={{ width: '48%'}} height={56} handlePress={handleFilter} />
          </View>
        )}
    </Wrapper>
  )
}

export default FilterCustomerByProduct
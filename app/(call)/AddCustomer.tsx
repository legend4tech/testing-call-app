import ClickDropdownSheet from '@/components/bottomsheet/ClickDropdownSheet'
import AppButton from '@/components/buttons/AppButton'
import BackButton from '@/components/buttons/BackButton'
import Typography from '@/components/formatting/Typography'
import { Avatar } from '@/components/icons/Avatar'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import { getObject } from '@/helpers/utils/appmmkvStorage'
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router'
import React, { useState } from 'react'
import { Platform, View } from 'react-native'

const AddCustomer = () => {
  const goBack = () => router.back()
  const { selectedCategoryName, selectedCategoryId, selectedProductName } = useLocalSearchParams<{
    selectedCategoryName?: string;
    selectedCategoryId?: string;
    selectedProductName?: string;
  }>()
  
  const [categoryName, setCategoryName] = useState<string>('Category')
  const [categoryId, setCategoryId] = useState<string>('')
  const [productName, setProductName] = useState<string>('Product')
  const [locationDisplay, setLocationDisplay] = useState<string>('Location')
  
  // Load selected state/city from MMKV on mount and when returning from StateCity page
  useFocusEffect(
    React.useCallback(() => {
      const stateCityData = getObject<{ state: string; city: string }>('selectedStateCity')
      if (stateCityData) {
        // Update location display
        if (stateCityData.state && stateCityData.city) {
          setLocationDisplay(`${stateCityData.state}, ${stateCityData.city}`)
        } else if (stateCityData.state) {
          setLocationDisplay(stateCityData.state)
        } else {
          setLocationDisplay('Location')
        }
      } else {
        setLocationDisplay('Location')
      }
    }, [])
  )
  
  // Update state when params change (when returning from filter pages)
  useFocusEffect(
    React.useCallback(() => {
      if (selectedCategoryName) {
        if (selectedCategoryName === 'Category' || selectedCategoryName === 'All') {
          setCategoryName('Category')
          setCategoryId('')
        } else {
          setCategoryName(selectedCategoryName)
        }
      }
      if (selectedCategoryId !== undefined) {
        setCategoryId(selectedCategoryId)
      }
      if (selectedProductName) {
        if (selectedProductName === 'Product' || selectedProductName === 'All') {
          setProductName('Product')
        } else {
          setProductName(selectedProductName)
        }
      }
    }, [selectedCategoryName, selectedCategoryId, selectedProductName])
  )
  

  return (
    <Wrapper paddingH={12} useTopSafeArea={Platform.OS === 'android' ? true : false}>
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
          {Platform.OS === 'android' && <BackButton handlePress={goBack} otherStyles="width: 10%" />
          }

          <Typography size={20} weight="700" style={{ marginLeft: 10, color: Colors.white.dark }}>Add customer</Typography>
        </View>

        <ClickDropdownSheet mgTop={20} placeholder="Select from your contact list" title='Select customer' selectedVal={"Select from your contact list"} titleColor={Colors.gray.medium} onClick={() => router.push("/(participant)/AddContactToCustomers")} bgColor={Colors.background.modal} surfixIcon={<Avatar />} />
        <ClickDropdownSheet 
          mgTop={20} 
          placeholder="Location" 
          title='Select location (Optional)' 
          selectedVal={locationDisplay} 
          titleColor={Colors.gray.medium} 
          onClick={() => router.push('/(account)/StateCity')} 
          bgColor={Colors.background.modal} 
        />
        <ClickDropdownSheet mgTop={20} placeholder="Category" title='Select category (Optional)' selectedVal={categoryName} titleColor={Colors.gray.medium} onClick={() => router.push({ pathname: "/(call)/FilterPopularKeywords", params: { filterType: 'addToCustomer', currentCategoryId: categoryId || '' } })} bgColor={Colors.background.modal} />
        <ClickDropdownSheet mgTop={20} placeholder="Product" title='Select product (Optional)' selectedVal={productName} titleColor={Colors.gray.medium} onClick={() => router.push({ pathname: '/(call)/FilterCustomerByProduct', params: { filterType: 'customer', currentProductName: productName === 'Product' ? 'All' : productName } })} bgColor={Colors.background.modal} />
      </View>

      <AppButton disabled={true} title="Save" style={{ width: '100%' }} height={56} handlePress={goBack} />
    </Wrapper>
  )
}

export default AddCustomer
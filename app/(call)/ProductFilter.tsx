import AppButton from '@/components/buttons/AppButton'
import BackButton from '@/components/buttons/BackButton'
import Typography from '@/components/formatting/Typography'
import Wrapper from '@/components/ui/Wrapper'
import { router } from 'expo-router'
import React, { useState } from 'react'
import { Pressable, View } from 'react-native'

const filterData = ['All', 'Highest price first', 'Lightest price first']

const ProductFilter = () => {
  const [selectedFilter, setSelectedFilter] = useState<string>('All')

  const goBack = () => {
    router.back()
  }

  const handleCancelFilter = () => {
    // TODO: Clear selected filter or go back
    setSelectedFilter('All')
  }

  const handleFilter = () => {
    // TODO: Apply filter logic
    console.log('Selected Filter:', selectedFilter)
  }

  const handleSelect = (value: string) => {
    setSelectedFilter(value)
  }

  return (
    <Wrapper paddingH={0}>
        <View className="flex-row items-center px-3 py-3">
          <BackButton handlePress={goBack} otherStyles="width: 10%" />
          <Typography size={20} weight="700" style={{ marginLeft: 10, color: '#B5B5B5' }}> Filter </Typography>
        </View>
        <View className='flex-1 mt-8 px-1'>
            {filterData.map((val) => {
                const isSelected = selectedFilter === val
                return (
                <Pressable onPress={() => handleSelect(val)} key={val} className="flex-row items-center justify-between mb-9 px-3" >
                    <Typography size={18} weight="400" style={{ color: '#DADADA' }}>{val} </Typography>
                    <View className={`h-6 w-6 rounded-full border items-center justify-center ${isSelected ? 'border-[#0B5297]' : 'border-[#292929]' }`} >
                        {isSelected && ( <View className="h-4 w-4 rounded-full bg-[#0B5297]" />)}
                    </View>
                </Pressable>
            )})}
        </View>
        <View className='h-[76px] flex-row justify-between items-center px-3'>
            <AppButton variant='secondary' title="Discard filter" height={48} style={{ width: '48%'}} handlePress={handleCancelFilter} />
            <AppButton title="Apply filter" style={{ width: '48%'}} height={48} handlePress={handleFilter} />
      </View>
    </Wrapper>
  )
}

export default ProductFilter

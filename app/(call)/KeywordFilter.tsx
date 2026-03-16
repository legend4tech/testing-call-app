import AppButton from '@/components/buttons/AppButton'
import BackButton from '@/components/buttons/BackButton'
import Typography from '@/components/formatting/Typography'
import Wrapper from '@/components/ui/Wrapper'
import { MaterialIcons } from '@expo/vector-icons'
import { router } from 'expo-router'
import React, { useState } from 'react'
import { Pressable, ScrollView, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

const filterData = [
  {
    id: 1,
    label: 'By rating',
    value: ['All', 'Top rated only', 'Top rated first'],
    type: 'radio',
  },
  {
    id: 2,
    label: 'By activity',
    value: ['All', 'Online', 'Online + Recently online'],
    type: 'radio',
  },
]

const filterByState = [
  {
    id: 3,
    label: 'By location',
    value: ['All', 'Abia', 'Akwa Ibom', 'Anambra', 'Enugu'],
    type: 'checkbox',
  },
]

const KeywordFilter = () => {
  const [selected, setSelected] = useState<{ [key: string]: string | string[] }>({})
  const defaultSelected: { [key: string]: string | string[] } = {}
const insets = useSafeAreaInsets();
for (const filter of filterData) {
  defaultSelected[filter.label] = 'All'
}

for (const filter of filterByState) {
  defaultSelected[filter.label] = ['All', ...filter.value.filter(v => v !== 'All')]
}

  const goBack = () => {
    router.back()
  }

  const handleCancelFilter = () => {
    //TODO:
  }
  const handleFilter = () => {
    //TODO:
  }

  const handleSelect = (label: string, value: string, type: string) => {
  setSelected(prev => {
    const allOptions = allFilters.find(f => f.label === label)?.value || []

    if (type === 'radio') {
      return { ...prev, [label]: value }
    }

    // Checkbox logic
    let current = (prev[label] as string[]) || []

    // If user clicks 'All'
    if (value === 'All') {
      return { ...prev, [label]: ['All', ...allOptions.filter(v => v !== 'All')] }
    }

    // Remove 'All' if user selects other value
    current = current.filter(v => v !== 'All')

    const exists = current.includes(value)
    const updated = exists ? current.filter(v => v !== value) : [...current, value]

    // Check if all non-'All' options are selected → then include 'All' too
    const allWithoutAll = allOptions.filter(v => v !== 'All')
    const isNowAllSelected = allWithoutAll.every(val => updated.includes(val))

    if (isNowAllSelected) {
      updated.unshift('All')
    }

    return { ...prev, [label]: updated }
  })
}


  const allFilters = [...filterData, ...filterByState]

  return (
    <Wrapper paddingH={0} useBottomSafeArea={false}>
      <View className="h-full w-full py-[10px] flex-1 bg-primary">
        <View className="flex-row items-center px-3">
          <BackButton handlePress={goBack} otherStyles="width: 10%" />
          <Typography size={20} weight="700" style={{ marginLeft: 10, color: '#B5B5B5' }}> Filter </Typography>
        </View>

        <ScrollView>
            {allFilters.map(item => (
          <View key={item.id} className="mt-4">
            <Typography weight="600" size={20} style={{ color: '#ECECEC', marginBottom: 18, backgroundColor: '#29292933', paddingVertical: 8, paddingHorizontal: 12 }}> {item.label} </Typography>

            {item.value.map((vals, index) => {
              const isSelected = item.type === 'radio' ? selected[item.label] === vals : (selected[item.label] as string[] | undefined)?.includes(vals)

              return (
               <Pressable
                key={index} onPress={() => handleSelect(item.label, vals, item.type)} className="flex-row items-center mb-8 justify-between px-4" >
                <Typography size={18} weight='400' style={{ color: '#DADADA' }}>{vals}</Typography>

                {item.type === 'checkbox' ? (
                    <View className={`h-6 w-6 rounded-[4px] mr-3 items-center justify-center ${ isSelected ? 'bg-[#0B5297]' : 'border border-[#292929]' }`}  >
                    {isSelected && <MaterialIcons name="done" size={16} color="white" />}
                    </View>
                ) : (
                    <View className={`h-6 w-6 rounded-full border mr-3 items-center justify-center ${ isSelected ? 'border-[#0B5297]' : 'border-[#292929]' }`} >
                    {isSelected && <View className="h-4 w-4 rounded-full bg-[#0B5297]" />}
                    </View>
                )}
                </Pressable>
              )
            })}
          </View>
        ))}
        </ScrollView>
      </View>
      <View className=' flex-row justify-between items-center px-3' style={{ position: "absolute", right: 20, left: 20, bottom: insets.bottom }}>
        <AppButton variant='secondary' title="Discard filter" height={56} style={{ width: '48%'}} handlePress={handleCancelFilter} />
        <AppButton title="Apply filter" style={{ width: '48%'}} height={56} handlePress={handleFilter} />
      </View>
    </Wrapper>
  )
}

export default KeywordFilter

import BackButton from '@/components/buttons/BackButton'
import Typography from '@/components/formatting/Typography'
import MainSearchBar from '@/components/ui/MainSearchBar'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import { SearchIcon } from '@/components/icons/SearchIcon'
import { countryData } from '@/data/dummyData'
import { CountryN, State } from '@/helpers/types/types'
import AntDesign from '@expo/vector-icons/AntDesign'
import { router, useLocalSearchParams } from 'expo-router'
import React, { useState } from 'react'
import { FlatList, Image, TouchableOpacity, View } from 'react-native'



const tabs = ['Country', 'State', 'City']

const CountryStateCity = () => {
  const goBack = () => router.back()
  const { searchBy } = useLocalSearchParams()

  const [selectedCountry, setSelectedCountry] = useState<CountryN | null>(null)
  const [selectedState, setSelectedState] = useState<State | null>(null)
  const [selectedCity, setSelectedCity] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<string>(
  searchBy ? capitalize(searchBy.toString()) : 'Country'
)

function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase()
}
  const [searchText, setSearchText] = useState<string>('')

  const getFilteredList = (): any[] => {
    switch (activeTab) {
      case 'Country':
        return countryData.filter(c =>
          c.country.toLowerCase().includes(searchText.toLowerCase())
        )
      case 'State':
        return selectedCountry
          ? selectedCountry.state.filter(s =>
              s.name.toLowerCase().includes(searchText.toLowerCase())
            )
          : []
      case 'City':
        return selectedState
          ? selectedState.cities.filter(c =>
              c.toLowerCase().includes(searchText.toLowerCase())
            )
          : []
      default:
        return []
    }
  }

  const handlePressItem = (item: any) => {
    if (activeTab === 'Country') {
      setSelectedCountry(item)
      setSelectedState(null)
      setSelectedCity(null)
      setActiveTab('State')
    } else if (activeTab === 'State') {
      setSelectedState(item)
      setSelectedCity(null)
      setActiveTab('City')
    } else if (activeTab === 'City') {
      setSelectedCity(item)

      if (selectedCountry && selectedState) {
        router.replace({
          pathname: '/(auth)/Location',
          params: {
            country: selectedCountry.country,
            state: selectedState.name,
            city: item,
            flag: selectedCountry.iso,
          }
        })
      }
    }
    setSearchText('')
  }

  const renderTabs = () => (
    <View className="flex-row items-center mt-5 mb-3">
      {tabs.map((val, index) => {
        const isActive = val.toLowerCase() === activeTab.toLowerCase()
        const lastChild = index === tabs.length - 1

        return (
          <View key={val} className="flex-row items-center">
            <Typography size={18} weight="400" color={isActive ? Colors.white.dark : Colors.gray.medium2} >{val}</Typography>
            {!lastChild && (
              <Typography size={18} weight="400" color={Colors.gray.medium2} style={{ marginHorizontal: 8 }}>{'>'}</Typography>
            )}
          </View>)})}
    </View>
  )

  const renderItem = ({ item }: { item: any }) => {
    const flagUrl =  `https://flagcdn.com/w80/${item?.iso?.toLowerCase()}.png`;
    // const flagUrl =  item.flag
    return(
    <TouchableOpacity className="py-3 flex-row items-center" onPress={() => handlePressItem(item)}>
      {activeTab === 'Country' && <Image source={{ uri: flagUrl }} className='w-10 h-10 object-cover rounded-full mr-4'/>}
      <Typography size={18} weight='400' color={Colors.white.dark}>{activeTab === 'City' ? item : item.country || item.name}</Typography>
    </TouchableOpacity>
  )}

  return (
    <Wrapper>
      <View className="h-full w-full py-[10px] flex-1 bg-primary">
        <BackButton handlePress={goBack} />
        {renderTabs()}

        <MainSearchBar placeholder={`Search`} value={searchText} onSearch={setSearchText} searchable={true} sufixElement={<SearchIcon width={24} height={24} color={Colors.gray.medium} />}/>

        <FlatList
          data={getFilteredList()}
          keyExtractor={(_, index) => index.toString()}
          renderItem={renderItem}
          className='mt-2'
        />
      </View>
    </Wrapper>
  )
}

export default CountryStateCity

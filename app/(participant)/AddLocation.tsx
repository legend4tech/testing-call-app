import AppButton from '@/components/buttons/AppButton'
import BackButton from '@/components/buttons/BackButton'
import Typography from '@/components/formatting/Typography'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import { userLocationData } from '@/data/dummyData'
import { Feather } from '@expo/vector-icons'
import { router } from 'expo-router'
import React, { useState } from 'react'
import { FlatList, Pressable, TouchableOpacity, View } from 'react-native'

const AddLocation = () => {
  const [expandedSections, setExpandedSections] = useState<{ [key: number]: boolean }>({})
  const [selectedItem, setSelectedItem] = useState<string>('')
  
  const goBack = () => router.back()
  
  const toggleSection = (id: number) => {
    setExpandedSections(prev => ({
      ...prev,
      [id]: !prev[id]
    }))
  }
  
  const handleSelect = (name: string) => {
    setSelectedItem(name)
  }

  const renderLocationItem = ({ item: val }: { item: { id: number; name: string } }) => {
    const isSelected = selectedItem === val.name
    return (
      <Pressable onPress={() => handleSelect(val.name)} className="flex-row items-center justify-between mb-9 px-3">
        <Typography size={18} weight="400" style={{ color: "#DADADA" }}>{val.name}</Typography>
        <View className={`h-6 w-6 rounded-full border mr-2 items-center justify-center ${isSelected ? 'border-[#0B5297]' : 'border-[#6A6A6A]'}`} >
          {isSelected && <View className="h-4 w-4 rounded-full bg-[#0B5297]" />}
        </View>
      </Pressable>
    )
  }

  const renderLocationSection = ({ item: section }: { item: typeof userLocationData[0] }) => {
    const isExpanded = expandedSections[section.id]
    
    return (
      <View>
        <TouchableOpacity onPress={() => toggleSection(section.id)} style={{marginBottom: 12, backgroundColor: "#29292933", paddingVertical: 8, paddingHorizontal: 12 }} className="flex-row justify-between items-center">
          <Typography style={{ color: "#ECECEC" }} size={20} weight="600">{section.label}</Typography>
          <Feather name={isExpanded ? "chevron-up" : "chevron-down"} size={32} color="#ECECEC" style={{ marginRight: 10 }}/>
        </TouchableOpacity>

        {isExpanded && (
          <FlatList
            data={section.value}
            renderItem={renderLocationItem}
            keyExtractor={(item) => item.id.toString()}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 20 }}
          />
        )}
      </View>
    )
  }
  
  return (
    <Wrapper paddingH={0}>
      <View className="h-full w-full py-[10px] flex-1 bg-primary">
        <View className="flex-row items-center px-3">
          <BackButton handlePress={goBack} otherStyles="width: 10%" />
          <Typography size={20} weight="700" style={{ marginLeft: 10, color: Colors.white.dark }}>Location</Typography>
        </View>

        <View style={{ flex: 1, marginTop: 30}}>
          <FlatList
            data={userLocationData}
            renderItem={renderLocationSection}
            keyExtractor={(item) => item.id.toString()}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 20 }}
          />
        </View>
      </View>

      <AppButton title={'Save'} disabled={!selectedItem} handlePress={goBack}/>
    </Wrapper>
  )
}

export default AddLocation
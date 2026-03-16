import BackButton from '@/components/buttons/BackButton'
import { SearchIcon } from '@/components/icons/SearchIcon'
import MainSearchBar from '@/components/ui/MainSearchBar'
import UserContacts from '@/components/ui/UserContacts'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import { router } from 'expo-router'
import React from 'react'
import { ScrollView, View } from 'react-native'

const AddContactToCustomers = () => {
  const goBack = () => router.back()

  return (
    <Wrapper paddingH={12}>
      <View className="h-full w-full py-[10px] flex-1 bg-primary">
         <View className="flex-row w-full items-center justify-between mb-4">
              <BackButton handlePress={goBack} otherStyles="width: 10%"/>
              <View className="flex-1 ml-3">
                <MainSearchBar height={40} searchable={true} onPress={()=>router.push('/(call)/SearchResult')} placeholder='Search contact' sufixElement={<SearchIcon width={24} height={24} color={Colors.gray.medium} />}/>
              </View>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <UserContacts notInfavorite={true} showIcons={false} customRightItem={<></>} onSelectItem={() => goBack()}/>
          </ScrollView>
      </View>
    </Wrapper>
  )
}

export default AddContactToCustomers
import BackButton from '@/components/buttons/BackButton'
import { LocationBtn } from '@/components/buttons/LocationBtn'
import Typography from '@/components/formatting/Typography'
import ActiveCallCard from '@/components/ui/homeModules/ActiveCallCard'
import { Keywords } from '@/components/ui/Keywords'
import MainSearchBar from '@/components/ui/MainSearchBar'
import UserContacts from '@/components/ui/UserContacts'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import { kudiBookTaxonomy } from '@/data/dummyData'
import { Ionicons } from '@expo/vector-icons'
import { router, useLocalSearchParams } from 'expo-router'
import React, { useState } from 'react'
import { Pressable, View } from 'react-native'

const tabs = [
    {id: 1, label: 'KudiBook'},
    {id: 2, label: 'My Contacts'}, 
]

const AddParticipant = () => {
    const goBack = () => router.back()
    const [active, setActive] = useState(1)
    const {routeName} = useLocalSearchParams()

    const viewUserProfile = () => {
      router.push({
        pathname: "/(call)/UsersProfile",
        params:{source: 'onCall'}
      })
    }

    const renderContent = () => {
        switch (active) {
            case 1:
                return <Keywords onSelectItem={viewUserProfile} customRightItem={
                  <Pressable onPress={()=>{}}>
                    <Ionicons name="add" size={24} color={Colors.white.dark} />
                  </Pressable>
                } taxonomy={kudiBookTaxonomy} dataSource="kudibook"/>
            case 2:
                return <UserContacts customRightItem={
                  <Pressable onPress={() => {}}>
                    <Ionicons name="add" size={24} color={Colors.white.dark} />
                  </Pressable>
                } notInfavorite={routeName === 'favorite' ? true : false}/>
            default:
                return null
        }
    } 
    
  return (
    <Wrapper>
        <View className="h-full w-full pb-[10px] flex-1 bg-primary">
            <ActiveCallCard onCall={true} goBack={goBack} shopName={'Oma’s kitchen'} timer={'00:01'}/>

            <View className="flex-row w-full items-center justify-between mb-4">
                <BackButton handlePress={goBack} otherStyles="width: 10%"/>
                <View className="flex-1 mx-2">
                  <MainSearchBar onPress={()=>router.push('/(call)/SearchResult')}/>
                </View>
                <LocationBtn height={40}/>
            </View>

            <Typography size={16} weight='400' color={Colors.white.dark}>Add participant to call</Typography>

            <View className="flex-row items-center gap-x-4">
              {tabs.map(tab => (
                <Pressable onPress={()=>setActive(tab.id)} key={tab.id} style={{paddingVertical: 9, borderBottomWidth: active === tab.id ? 1 : 0, borderBottomColor: '#ECECEC'}}>
                    <Typography style={{color: active === tab.id ? '#ECECEC':'#8F8F8F'}} size={18} weight="600">{tab.label}</Typography>
                </Pressable>
              ))}
            </View>

            <View style={{flex: 1}}>
                {renderContent()}
            </View>
        </View>
    </Wrapper>
  )
}

export default AddParticipant
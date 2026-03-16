import BackButton from '@/components/buttons/BackButton'
import MainSearchBar from '@/components/ui/MainSearchBar'
import UserContacts from '@/components/ui/UserContacts'
import Wrapper from '@/components/ui/Wrapper'
import { storeData } from '@/helpers/utils/storage'
import { router } from 'expo-router'
import React, { useState } from 'react'
import { Dimensions, StyleSheet, View } from 'react-native'

const SelectContact = () => {
    const [searchText,setSearchText]=useState("")

    const {width}=Dimensions.get("window")
    
    const handlePress = async function(item:any){
await storeData("userContact",item)
router.back()
    }
  return (
    <Wrapper>
        <View className='flex-row gap-x-4 items-center ' style={{width:width*0.8}}>
            <BackButton handlePress={()=>router.back()}/>

                        <MainSearchBar onSearch={setSearchText} placeholder='Search bank' searchable={true} value={searchText} />
        </View>
        
<UserContacts showIcons={false} onSelectItem={(item)=>handlePress(item)}/>
    
    </Wrapper>
  )
}

export default SelectContact

const styles = StyleSheet.create({})
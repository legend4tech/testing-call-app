import Typography from '@/components/formatting/Typography'
import BlockedUserIcon from '@/components/icons/BlockedUserIcon'
import TopHeader from '@/components/ui/TopHeader'
import Wrapper from '@/components/ui/Wrapper'
import React from 'react'
import { StyleSheet, View } from 'react-native'

const BlockedContacts = () => {
  return (
    <Wrapper>
        <TopHeader title='Blocked contacts' otherStyle={{paddingHorizontal:0}}/>
        <View className='flex-1 justify-center items-center'>

        <BlockedUserIcon/>
      <Typography color='#F7F7FS7' size={16}>No blocked contacts found</Typography>
        </View>
    </Wrapper>
  )
}

export default BlockedContacts

const styles = StyleSheet.create({})
import TopHeader from '@/components/ui/TopHeader'
import Wrapper from '@/components/ui/Wrapper'
import React from 'react'
import { StyleSheet } from 'react-native'

const ChatStatus  = () => {
  return (
    <Wrapper>
        <TopHeader otherStyle={{paddingHorizontal:0}} title="Message status" />
    </Wrapper>
  )
}

export default ChatStatus

const styles = StyleSheet.create({})
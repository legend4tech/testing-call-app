import { useLocalSearchParams } from 'expo-router'
import React from 'react'
import { StyleSheet, Text, View } from 'react-native'

const PreTransHistory= () => {
  const {action}=useLocalSearchParams()

  return (
    <View>
      <Text>PreTransHistory</Text>
    </View>
  )
}

export default PreTransHistory

const styles = StyleSheet.create({})
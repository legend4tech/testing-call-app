import React from 'react'
import { FlatList, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

const Swipeable = () => {
    const insets =useSafeAreaInsets()
  return (
    <View style={{marginTop:Math.max(Number(insets.top),15),flex:0}}>
     <FlatList data={[{h:1},{h:1}]} renderItem={({item})=><Text>hhhh</Text>} contentContainerStyle={styles.containerStyle} />
    </View>
  )
}

export default Swipeable

const styles = StyleSheet.create({
    flastStyle:{
        flexGrow:0
    },
    containerStyle:{
        paddingHorizontal:10,
        marginBottom:15
      },
      itemSeperator:{
      marginBottom:15

    }
})
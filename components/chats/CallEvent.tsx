import React from 'react'
import { Text, View } from 'react-native'

interface CallEventProps{
  data: any
}

const CallEvent:React.FC<CallEventProps> = ({data}) => {
  return (
    <View>
      <Text>CallEvent</Text>
    </View>
  )
}

export default CallEvent
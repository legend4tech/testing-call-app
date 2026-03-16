import BackButton from '@/components/buttons/BackButton'
import ChatBubble from '@/components/chats/ChatBubble'
import Typography from '@/components/formatting/Typography'
import StatusItem from '@/components/ui/StatusItem'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import { goBack } from 'expo-router/build/global-state/routing'
import React from 'react'
import { View } from 'react-native'

const MessageStatus = () => {
      
  return (
    <Wrapper paddingH={0}>
      <View className="h-full w-full py-[10px] flex-1 bg-primary">
        <View className="flex-row items-center mb-4 px-3">
          <BackButton handlePress={goBack} otherStyles="width: 10%" />
          <Typography size={20} weight="700" style={{ marginLeft: 10, color: Colors.white.dark }}>Message status</Typography>
        </View>

        <View className='px-4 pt-5 bg-[#141414]'>
            <ChatBubble message={{id: '3', sender: 'user', type: 'text', chatType: 'user', text: 'Could you still reduce the price of that modern sports shoe to $89?', timestamp: new Date(),}} onPress={()=>{}} />
        </View>

        <View>
            <StatusItem title="Seen" value="2:30 PM" />
            <StatusItem title="Received" value="2:30 PM" />
        </View>
      </View>
    </Wrapper>
  )
}

export default MessageStatus
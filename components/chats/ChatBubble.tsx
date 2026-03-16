import Typography from '@/components/formatting/Typography';
import { Colors } from '@/constants/Colors';
import Icons from '@/constants/Icons';
import { Message } from '@/helpers/types/types';
import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Image, TouchableOpacity, View } from 'react-native';

interface ChatBubbleProps {
  message: any;

  onPress?: (message: Message) => void;
  isCurrentUser?: boolean;
}

const ChatBubble: React.FC<ChatBubbleProps> = ({ message, isCurrentUser, onPress }) => {
  const isUser = message?.sender === 'user';

  return (
    <View className={`${isUser ? 'items-end' : 'items-start'} mb-6`}>
      <TouchableOpacity
        onLongPress={() => onPress?.(message)}
        className={`${isCurrentUser ? 'bg-[#0B5297]' : 'bg-black-800'} px-3 py-2 rounded-lg w-fit max-w-[85%] ${isUser ? 'items-end' : 'items-start'}`}
        activeOpacity={0.8}
      >
        {message.sender === "official" && <View className='flex-row items-center'>
          <Typography size={14} weight="500" style={{ color: Colors.gray.medium }}>OfficialKudiCall </Typography>
          <Image source={Icons.verified} className='h-[18px] w-[18px] rounded-full ml-2' />
        </View>}
        {message.pImage && <Image source={message.pImage} className='h-[208px] object-cover' />}
        {message.text && <Typography size={18} weight='400' color='#F7F7F7'>{message.text}</Typography>}

        <View className='flex-row items-center mt-1 w-fit'>
          <Typography size={14} weight='500' color={Colors.gray.medium}>
            {message?.createdAt
              ? new Date(message.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
              : 'Invalid Date'}
          </Typography>
          {message.sender !== 'ai' && message.sender !== 'official' && <Ionicons name="checkmark-done" size={24}  color={Colors.gray.medium}className='ml-2.5' />}
        </View>
      </TouchableOpacity>
    </View>
  )
}

export default ChatBubble
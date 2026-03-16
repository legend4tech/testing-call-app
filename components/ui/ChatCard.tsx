import Typography from '@/components/formatting/Typography';
import { Colors } from '@/constants/Colors';
import Icons from '@/constants/Icons';
import { Chat } from '@/helpers/types/types';
import { getInitials } from '@/helpers/utils/getInitials';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Image, Pressable, View } from 'react-native';
import { formatTimestamp } from '@/utils/helpers';

interface ChatCardProps{
    item: Chat;
    isLast?: boolean;
    onSelectChat?: (chatId: string|number, chatType: string) => void;
    disabled?: boolean;
}

const ChatCard:React.FC<ChatCardProps> = ({item, isLast, onSelectChat, disabled = false}) => {
  // Only show logo for official KudiCall and KudiCall AI chats
  const isOfficialChat = item.chatType === 'official' || item.chatType === 'ai';
  // Check if logo is a real image URL (has uri property) for other chats
  const hasImage = item.logo && typeof item.logo === 'object' && 'uri' in item.logo;
  const initials = getInitials(item.name || '');

  return (
    <Pressable 
      disabled={disabled}
      onPress={() => {
        if (!disabled) {
          onSelectChat?.(item.id, item.chatType);
        }
      }} 
      className='flex-row items-center'
      style={{ paddingVertical: 8 }}
    >
      <View className='w-10 h-10 relative mr-3'>
        {isOfficialChat ? (
          // Official KudiCall and KudiCall AI always show their logo
          <Image source={item.logo} className='h-10 w-10 rounded-full'/>
        ) : hasImage ? (
          // Other chats with real profile images show the image
          <Image source={item.logo} className='h-10 w-10 rounded-full'/>
        ) : (
          // Other chats without images show initials
          <LinearGradient
            colors={['#00B4A0', '#006C60']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Typography size={16} weight='600' color={Colors.white.mediumLight}>
              {initials || '?'}
            </Typography>
          </LinearGradient>
        )}
         <View className={`${item.isOnline?'bg-[#006C60]':'bg-[#292929]'} h-2.5 w-2.5 border border-white rounded-full absolute right-1`}/>
      </View>
      <View className={`flex-1 ${!isLast?'border-b-[0.3px] border-b-[#292929] pb-2':''}`}>
        <View className='flex-row items-center' style={{ minWidth: 0 }}>
           <View className='flex-row items-center' style={{ flex: 1, minWidth: 0, marginRight: 8 }}>
             <Typography 
               numberOfLines={1} 
               ellipsizeMode="tail"
               size={18} 
               weight='500' 
               style={{
                 textTransform: 'capitalize',
                 flexShrink: 1,
                 minWidth: 0
               }} 
               color={Colors.white.light}
             >
               {item.name}
             </Typography>
             {/* Unread count badge - next to name like WhatsApp */}
           
              {item.verified&&<Image source={Icons.verified} className='h-[18px] w-[18px] rounded-full ml-1.5' style={{ flexShrink: 0 }} />}
              {item.workedAt&&<View className='rounded-full py-[3px] px-[6px] ml-1.5' style={{backgroundColor: 'rgba(0, 108, 96, .3)', flexShrink: 0 }}>
                <Typography numberOfLines={1} size={10} weight='700' color={Colors.white.medium}>{item.workedAt}</Typography>
              </View>}
           <View className='' style={{ flexShrink: 0,marginLeft:"auto" }}>
             {item.timestamp && (
               <Typography  size={12} weight='400' color={Colors.gray.medium2}>
                 {formatTimestamp(item.timestamp)}
               </Typography>
             )}
           </View>
           </View>

        </View>
      <View className='flex-row items-center gap-x-5 justify-between'>

        <Typography numberOfLines={1} size={16} weight='400' style={{flexShrink: 1}} color={Colors.gray.medium2}>{item.lastMessage}</Typography>
        {!item.isOpen && (item.unreadCount || 0) > 0 && (
             <LinearGradient style={{   width: 21,
              height: 21, borderRadius: 10,alignItems: 'center', justifyContent: 'center' }} colors={["#1288FC", "#0B5297"]} start={{ x: 0.5, y: 0 }} end={{ x: 0, y: 0.5 }}
                 className='rounded-full justify-center items-center min-w-[20px] h-5 px-1.5 ml-2'
                //  style={{ backgroundColor: '#006C60' }}
               >
                 <Typography numberOfLines={1} size={12} weight='700' color={Colors.white.light}>
                   {(item.unreadCount || 0) > 99 ? '99+' : (item.unreadCount || 0)}
                 </Typography>
               </LinearGradient>
             )}
      </View>
      </View>
    </Pressable>
  )
}

export default ChatCard
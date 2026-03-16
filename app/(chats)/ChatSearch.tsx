import BackButton from '@/components/buttons/BackButton'
import Typography from '@/components/formatting/Typography'
import MessageIcon from '@/components/icons/MessageIcon'
import { SearchIcon } from '@/components/icons/SearchIcon'
import ChatCard from '@/components/ui/ChatCard'
import HeadLabelWithSeamore from '@/components/ui/HeadLabelWithSeamore'
import MainSearchBar from '@/components/ui/MainSearchBar'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import images from '@/constants/images'
import useGetConversations from '@/hooks/chat/useGetConversations'
import useStartChat from '@/hooks/chat/useStartChat'
import { useContactMatching } from '@/hooks/contacts/useContactMatching'
import { RootState } from '@/redux/store'
import { Ionicons } from '@expo/vector-icons'
import { router } from 'expo-router'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Animated, FlatList, Image, Keyboard, ScrollView, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native'
import { useSelector } from 'react-redux'

// const tabs = [
//     {id: 1, label: "All"},
//     {id: 2, label: "Unread"},
//     {id: 3, label: "Team"}
// ]

const ChatSearch = () => {
  const goBack = () => router.back()
  const searchRef = useRef<TextInput>(null);
  const [searchTerm, setSearchTerm] = useState('')
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const { conversations } = useGetConversations();
  const { userInfo } = useSelector((state: RootState) => state.user);
  const { matchedContacts } = useContactMatching();
  const { startChat } = useStartChat();

  // Fade-in animation on mount
  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, []);

  // Get all matched contacts from contact matching hook
  const allMatchedContacts = useMemo(() => {
    if (!matchedContacts || !Array.isArray(matchedContacts)) return [];
    return matchedContacts;
  }, [matchedContacts]);

  // Format conversations to match ChatCard expected format
  const formattedConversations = useMemo(() => {
    if (!conversations || !Array.isArray(conversations) || conversations.length === 0) {
      return [];
    }

    return conversations.map((conv: any, index: number) => {
      // Handle image URL
      let imageSource = images.avatar2;
      if (conv.other_participant_profile_image_url) {
        const imageUrl = conv.other_participant_profile_image_url;
        if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
          imageSource = { uri: imageUrl };
        } else if (imageUrl.startsWith('images/')) {
          imageSource = { uri: `https://api.kudicall.com/${imageUrl}` };
        } else {
          imageSource = { uri: `https://api.kudicall.com/${imageUrl}` };
        }
      }

      const unreadCount = conv.unread_count || 0;
      const isOpen = unreadCount === 0;

      return {
        id: 1000 + index,
        name: conv.other_participant_full_name || conv.other_participant_name || 'Unknown',
        logo: imageSource,
        chatType: conv.conversation_type || 'user',
        lastMessage: conv.last_message_preview || 'No messages yet',
        timestamp: conv.last_message_at || conv.last_message_created_at || conv.updated_at,
        isOnline: false,
        verified: false,
        workedAt: '',
        isOpen: isOpen,
        unreadCount: unreadCount,
        conversationId: conv.id,
        otherParticipantId: conv.other_participant_id,
        storeId: conv.store_id,
        otherParticipantName: conv.other_participant_full_name || conv.other_participant_name,
        otherParticipantProfileImageUrl: conv.other_participant_profile_image_url,
      } as any;
    });
  }, [conversations]);

  // Filter conversations based on search term
  const filteredChats = useMemo(() => {
    if (!searchTerm.trim()) return formattedConversations;
    const searchLower = searchTerm.toLowerCase();
    return formattedConversations.filter((chat: any) =>
      chat.name.toLowerCase().includes(searchLower)
    );
  }, [searchTerm, formattedConversations]);

  // Filter matched contacts based on search term
  const filteredContacts = useMemo(() => {
    if (!searchTerm.trim()) return [];
    const searchLower = searchTerm.toLowerCase();
    return allMatchedContacts.filter((contact: any) => {
      const contactName = (contact.name || '').toLowerCase();
      const firstName = (contact.first_name || '').toLowerCase();
      const lastName = (contact.last_name || '').toLowerCase();
      const fullName = `${firstName} ${lastName}`.trim().toLowerCase();
      
      return contactName.includes(searchLower) || 
             firstName.includes(searchLower) || 
             lastName.includes(searchLower) ||
             fullName.includes(searchLower);
    });
  }, [searchTerm, allMatchedContacts]);

  const selectChatAndNavigate = (chatId: string|number, chatType: string) => {
    router.push({
      pathname: "/(chats)/ChatBoard",
      params: { chatId: chatId, chatType: chatType }
    })
  }

  const handleStartChatWithUser = (contact: any) => {
    if (!contact.user_id) return;
    
    startChat(contact.user_id, {
      chatType: 'user',
      recipientName: contact.name || contact.first_name || 'User',
    });
  }

  const isSearching = searchTerm.trim().length > 0

  return (
     <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
          <Wrapper paddingH={0}>
            <View className="h-full w-full py-[10px] flex-1 bg-primary">
              <View className='px-4 '>

          
              <BackButton handlePress={goBack} />
                  </View>
              <View className='mt-4 px-4'/>
              <MainSearchBar 
                value={searchTerm} 
                onSearch={setSearchTerm} 
                ref={searchRef} 
                autoFocus={true} 
                searchable={true} 
                placeholder="Search users or conversations" 
                prefixElement={isSearching && (
                  <TouchableOpacity onPress={() => setSearchTerm('')} style={{ marginRight: 8 }}>
                    <Ionicons name="close-circle-sharp" size={24} color="#D92D20" />
                  </TouchableOpacity>
                )}
                sufixElement={<SearchIcon width={24} height={24} color={Colors.gray.medium} />}
              />
             
              <View className="my-4">
                {isSearching && (
                  <TouchableOpacity onPress={() => selectChatAndNavigate("0b76gffrdr", "user")} className='mb-3'>
                    <Typography size={18} weight='400' color={Colors.primary.darkBlue}>Click here to ask AI</Typography>
                  </TouchableOpacity>
                )}
              </View>

              {!isSearching ? (
                <FlatList
                  data={formattedConversations}
                  keyboardShouldPersistTaps="handled"
                  renderItem={({ item, index }) => {
                    const isLast = index === formattedConversations.length - 1
                    return (
                      <ChatCard 
                        item={item} 
                        isLast={isLast} 
                        onSelectChat={(chatId, chatType) => selectChatAndNavigate(chatId, chatType)}
                      />
                    )
                  }}
                  keyExtractor={(item, index) => `chat-${item.id}-${index}`}
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={{ paddingBottom: 40, marginTop: 8, paddingHorizontal: 14 }}
                  ListEmptyComponent={
                    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 100 }}>
                      <MessageIcon />
                      <Typography size={16} style={{ marginTop: 15, color: Colors.white.main }}>
                        No conversations yet
                      </Typography>
                    </View>
                  }
                />
              ) : (
                <ScrollView 
                  keyboardShouldPersistTaps="handled" 
                  showsVerticalScrollIndicator={false} 
                  contentContainerStyle={{ paddingBottom: 40, marginTop: 16, paddingHorizontal: 14 }}
                >
                  {filteredContacts.length > 0 && (
                    <View className="mb-5">
                      <HeadLabelWithSeamore title='Users' otherStyle={{marginBottom: 20}}/>
                      {filteredContacts.map((contact: any, index: number) => {
                        const isLast = index === filteredContacts.length - 1;
                        const contactName = contact.name || `${contact.first_name || ''} ${contact.last_name || ''}`.trim() || 'Unknown';
                        const contactImage = contact.profile_image_url 
                          ? { uri: contact.profile_image_url }
                          : images.avatar2;

                        return (
                          <TouchableOpacity
                            key={`contact-${contact.user_id || index}`}
                            onPress={() => handleStartChatWithUser(contact)}
                            activeOpacity={0.7}
                          >
                            <View style={{ 
                              flexDirection: 'row', 
                              alignItems: 'center', 
                              paddingVertical: 12,
                              borderBottomWidth: isLast ? 0 : 1,
                              borderBottomColor: Colors.gray.dark,
                            }}>
                              <Image
                                source={contactImage}
                                style={{ width: 50, height: 50, borderRadius: 25, marginRight: 12 }}
                                defaultSource={images.avatar2}
                              />
                              <View style={{ flex: 1 }}>
                                <Typography size={16} weight="500" style={{ color: Colors.white.main }}>
                                  {contactName}
                                </Typography>
                                {contact.first_name && contact.last_name && (
                                  <Typography size={14} style={{ color: Colors.gray.medium, marginTop: 2 }}>
                                    {contact.first_name} {contact.last_name}
                                  </Typography>
                                )}
                              </View>
                              <Ionicons name="chatbubble-outline" size={20} color={Colors.gray.medium} />
                            </View>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  )}

                  {filteredChats.length > 0 && (
                    <View>
                      <HeadLabelWithSeamore title='Conversations' otherStyle={{marginBottom: 20}}/>
                      {filteredChats.map((item: any, index: number) => {
                        const isLast = index === filteredChats.length - 1
                        return (
                          <ChatCard 
                            key={`chat-${item.id}-${index}`} 
                            item={item} 
                            isLast={isLast}
                            onSelectChat={(chatId, chatType) => selectChatAndNavigate(chatId, chatType)}
                          />
                        )
                      })}
                    </View>
                  )}

                  {filteredContacts.length === 0 && filteredChats.length === 0 && isSearching && (
                    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 100 }}>
                      <MessageIcon />
                      <Typography size={16} style={{ marginTop: 15, color: Colors.white.main }}>
                        No results found
                      </Typography>
                      <Typography size={14} style={{ marginTop: 8, color: Colors.gray.medium }}>
                        Try searching with a different term
                      </Typography>
                    </View>
                  )}
                </ScrollView>
              )}
            </View>
          </Wrapper>
        </Animated.View>
      </TouchableWithoutFeedback>
  )
}

export default ChatSearch
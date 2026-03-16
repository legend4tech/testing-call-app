import BackButton from '@/components/buttons/BackButton'
import Typography from '@/components/formatting/Typography'
import { SendIcon } from '@/components/icons/SendIcon'
import FloatingActionButton from '@/components/ui/homeModules/FloatingActionButton'
import { Keywords } from '@/components/ui/Keywords'
import MainSearchBar from '@/components/ui/MainSearchBar'
import MyCustomers from '@/components/ui/MyCustomers'
import { SwipeableTabs } from '@/components/ui/SwipeableTabs'
import { SearchIcon } from '@/components/icons/SearchIcon'
import UserContacts from '@/components/ui/UserContacts'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import Icons from '@/constants/Icons'
import images from '@/constants/images'
import { appData, customers } from '@/data/dummyData'
import { groupCustomersByAlphabet } from '@/helpers/utils/vendorsAlgorithm'
import { AntDesign, Ionicons } from '@expo/vector-icons'
import { router } from 'expo-router'
import React, { useCallback, useState } from 'react'
import { Image, ScrollView, TouchableOpacity, View } from 'react-native'

// Define interfaces for selected items
interface SelectedItem {
  id: string
  name: string
  type: 'keyword' | 'kudibook' | 'contact' | 'customer'
  featured?: any
  online?: boolean
}

// Component to display selected items
const SelectedItemChip = ({ item, onRemove }: { item: SelectedItem, onRemove: (id: string) => void }) => {
  return (
    <View className="mr-2 w-16">
      <View className='relative'>
        <Image source={{uri: appData.rawProfile}} className="w-12 h-12 rounded-full" />
        <TouchableOpacity onPress={() => onRemove(item.id)} className="absolute right-2">
          <Ionicons name="close-circle" size={20} color={Colors.white.light}/>
        </TouchableOpacity>
      </View>
      <Typography size={14} weight='400' color={Colors.white.dark} numberOfLines={1}>{item.name}</Typography>
      
    </View>
  )
}

// Component to display selected contacts section
const SelectedContactsDisplay = ({ selectedItems, onRemoveItem }: { 
  selectedItems: SelectedItem[], 
  onRemoveItem: (id: string) => void 
}) => {
  if (selectedItems.length === 0) return null

  return (
    <View className="px-4 mb-4">
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View className="flex-row flex-wrap">
          {selectedItems.map((item) => (
            <SelectedItemChip 
              key={item.id} 
              item={item} 
              onRemove={onRemoveItem} 
            />
          ))}
        </View>
      </ScrollView>
    </View>
  )
}

const tabs = [
    {id: 1, label: 'Keywords', key: 'keywords'},
    {id: 2, label: 'KudiBook', key: 'kudibook'},
    {id: 3, label: 'My Contacts', key: 'contacts'},
    {id: 4, label: 'My Customers', key: 'my_customers'},
]

const keywordTaxonomy = [
  {
    id: 1,
    category: 'Agriculture and Food',
    values: [
      { id: 'keyword_994nnjn747', name: 'Abacha', featured: images.abacha },
      { id: 'keyword_ujfnjmnvj', name: 'Beans', featured: Icons.beans },
      { id: 'keyword_9ujecjn747', name: 'Rice', featured: Icons.rice },
    ],
  },
  {
    id: 2,
    category: 'Home appliances',
    values: [
      { id: 'keyword_scsdfbm', name: 'Sofa', featured: Icons.sofa },
      { id: 'keyword_88urtdn', name: 'Television', featured: Icons.tv },
    ],
  },
  {
    id: 3,
    category: 'Phones and Tablets',
    values: [
      { id: 'keyword_olkhbvfdsa', name: 'Camera', featured: Icons.keycamera },
      { id: 'keyword_23hhykj7343', name: 'Candles', featured: Icons.candles },
    ],
  },
]

const kudiBookTaxonomy = [
  {
    id: 1,
    category: 'Agriculture',
    values: [
      { id: 'kudibook_994nnjn747', name: 'Chijioke Okeke', featured: images.abacha, online: true},
      { id: 'kudibook_ujfnjmnvj', name: 'Goinbo Werinipre', featured: Icons.beans, online: true},
      { id: 'kudibook_9ujecjn747', name: 'Adanma Kalio', featured: Icons.rice, online: false},
    ],
  },
  {
    id: 2,
    category: 'Beauty and skincare',
    values: [
      { id: 'kudibook_scsdfbm', name: 'Inengite Awolowo', featured: Icons.sofa, online: true},
      { id: 'kudibook_88urtdn', name: 'Kemi Babalola', featured: Icons.tv, online: true },
      { id: 'kudibook_88urthhdn', name: 'Kemi Babalola 2', featured: Icons.tv, online: true },
    ],
  },
  {
    id: 3,
    category: 'Phones and Tablets',
    values: [
      { id: 'kudibook_olkhbvfdsa', name: 'Adeola Akinyemi', featured: Icons.keycamera, online: false },
      { id: 'kudibook_23hhykj7343', name: 'Funke Jegede', featured: Icons.candles, online: true },
    ],
  },
]

const ForwardNumbers = () => {
    const goBack = () => router.back()
    const [active, setActive] = useState(1)
    const [selectedItems, setSelectedItems] = useState<SelectedItem[]>([])

    const groupedCustomers = groupCustomersByAlphabet(customers);

    const handleSelectItem = useCallback((item: any, type: SelectedItem['type']) => {
      const itemId = item.id || `${type}_${Date.now()}_${Math.random()}`
      const uniqueId = `${type}_${itemId}`
      
      const selectedItem: SelectedItem = {
        id: uniqueId,
        name: item.name,
        type,
        featured: item.featured,
        online: item.online
      }

      const isAlreadySelected = selectedItems.some(selected => 
        selected.id === uniqueId || 
        (selected.name.toLowerCase().trim() === item.name.toLowerCase().trim() && selected.type === type) ||
        (item.id && selected.id.includes(item.id))
      )
      
      if (isAlreadySelected) {
        setSelectedItems(prev => prev.filter(selected => 
          selected.id !== uniqueId && 
          !(selected.name.toLowerCase().trim() === item.name.toLowerCase().trim() && selected.type === type) &&
          !(item.id && selected.id.includes(item.id))
        ))
      } else {
        setSelectedItems(prev => [...prev, selectedItem])
      }
    }, [selectedItems])

    const handleRemoveItem = useCallback((id: string) => {
      setSelectedItems(prev => prev.filter(item => item.id !== id))
    }, [])

    const handleForward = useCallback(() => {
      if (selectedItems.length === 0) {
        alert('Please select at least one contact to forward to')
        return
      }

      const selectedNames = selectedItems.map(item => item.name).join(', ')
      const selectedIds = selectedItems.map(item => item.id).join(',')

      router.push({
        pathname: "/(chats)/ChatBoard", 
        params: { 
          chatId: 898, 
          chatType: 'user',
          forwardTo: selectedNames,
          forwardIds: selectedIds,
          forwardCount: selectedItems.length
        }
      })
    }, [selectedItems])

    const renderTabScene = useCallback((tabId: number) => {
        switch(tabId) {
           case 1:
                return <Keywords 
                  taxonomy={keywordTaxonomy} 
                  onSelectItem={(item) => handleSelectItem(item, 'keyword')} 
                  showIcons={false} 
                  dataSource='keyword'
                />
            case 2:
                return <Keywords 
                  taxonomy={kudiBookTaxonomy} 
                  onSelectItem={(item) => handleSelectItem(item, 'kudibook')} 
                  showIcons={false} 
                  dataSource="kudibook"
                />
            case 3:
                return <UserContacts 
                  showIcons={false} 
                  onSelectItem={(item) => handleSelectItem(item, 'contact')} 
                  notInfavorite={false} 
                />
            case 4:
              return <MyCustomers 
                customers={groupedCustomers} 
                showIcons={false} 
              />
            default:
              return null
        }
      }, [groupedCustomers, handleSelectItem]);

  return (
    <Wrapper paddingH={0}>
      <View className="h-full w-full py-[10px] flex-1 bg-primary">
        <View className="flex-row items-center px-3.5 mb-4">
            <BackButton handlePress={goBack} otherStyles="width: 10%" />
            <Typography size={20} weight="700" style={{ marginLeft: 10, color: Colors.white.dark }}>Forward to</Typography>
        </View>

        {/* Display selected contacts */}
        <SelectedContactsDisplay 
          selectedItems={selectedItems} 
          onRemoveItem={handleRemoveItem} 
        />

        <View className='px-4'>
          <MainSearchBar  
            searchable={false} 
            placeholder="Search by name, category, user id" 
            sufixElement={<SearchIcon width={24} height={24} color={Colors.gray.medium} />}
          />
        </View>

        <SwipeableTabs
          tabs={tabs}
          renderScene={renderTabScene}
          showSeeMore={false}
          activeColor={Colors.white.mediumLight}
          inactiveColor="#8F8F8F"
          indicatorColor="#ECECEC"
          height="100vh"
          onTabChange={setActive}
          activeTab={active}
        />
      </View>

      {/* Forward button - only show if items are selected */}
      {selectedItems.length > 0 ? (
        <FloatingActionButton 
          onPress={handleForward} 
          button={<SendIcon />} 
        />
      ) : <></>}
    </Wrapper>
  )
}

export default ForwardNumbers
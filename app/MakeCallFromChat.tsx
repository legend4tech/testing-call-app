import BackButton from '@/components/buttons/BackButton'
import Typography from '@/components/formatting/Typography'
import { ScanIcon } from '@/components/icons/ScanIcon'
import { SearchIcon } from '@/components/icons/SearchIcon'
import { Keywords } from '@/components/ui/Keywords'
import MainSearchBar from '@/components/ui/MainSearchBar'
import MyCustomers from '@/components/ui/MyCustomers'
import { SwipeableTabs } from '@/components/ui/SwipeableTabs'
import UserContacts from '@/components/ui/UserContacts'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import { customers } from '@/data/dummyData'
import { groupCustomersByAlphabet } from '@/helpers/utils/vendorsAlgorithm'
import useGetKudibook from '@/hooks/store/useGetKudibook'
import useGetKeywords from '@/hooks/useGetKeywords'
import { RootState } from '@/redux/store'
import { router, useLocalSearchParams } from 'expo-router'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Animated, Platform, TouchableOpacity, View } from 'react-native'
import { useSelector } from 'react-redux'

const tabs = [
    {id: 1, label: 'Keywords', key: 'keywords'},
    {id: 2, label: 'KudiBook', key: 'kudibook'},
    {id: 3, label: 'My Contacts', key: 'contacts'},
    {id: 4, label: 'My Customers', key: 'my_customers'},
]

const MakeCallFromChat = () => {
    const { longitude, latitude } = useSelector((state: RootState) => state.user);
    
    const { data: keyWord, isPending } = useGetKeywords({ longitude, latitude })
    const { getKudibook, isGettingKudibook } = useGetKudibook()
    
    const goBack = () => router.back()
    const [active, setActive] = useState(1)
    const [showSearchBar, setShowSearchBar] = useState(false)
    const searchBarOpacity = useRef(new Animated.Value(0)).current
    const searchBarTranslateY = useRef(new Animated.Value(-20)).current
    const searchBarHeight = useRef(new Animated.Value(0)).current
    const { routeName } = useLocalSearchParams()

    const groupedCustomers = groupCustomersByAlphabet(customers);

    useEffect(() => {
      if (routeName === 'favorite') {
        setActive(3)
      }
    }, [routeName])

    // Animate search bar appearance/disappearance
    useEffect(() => {
      if (showSearchBar) {
        // Show search bar - animate in
        Animated.parallel([
          Animated.timing(searchBarOpacity, {
            toValue: 1,
            duration: 300,
            useNativeDriver: false, // Use false to avoid mixing with height animation
          }),
          Animated.timing(searchBarTranslateY, {
            toValue: 0,
            duration: 300,
            useNativeDriver: false, // Use false to avoid mixing with height animation
          }),
          Animated.timing(searchBarHeight, {
            toValue: 60,
            duration: 300,
            useNativeDriver: false, // height doesn't support native driver
          }),
        ]).start()
      } else {
        // Hide search bar - animate out
        Animated.parallel([
          Animated.timing(searchBarOpacity, {
            toValue: 0,
            duration: 250,
            useNativeDriver: false, // Use false to avoid mixing with height animation
          }),
          Animated.timing(searchBarTranslateY, {
            toValue: -20,
            duration: 250,
            useNativeDriver: false, // Use false to avoid mixing with height animation
          }),
          Animated.timing(searchBarHeight, {
            toValue: 0,
            duration: 250,
            useNativeDriver: false, // height doesn't support native driver
          }),
        ]).start()
      }
    }, [showSearchBar, searchBarOpacity, searchBarTranslateY, searchBarHeight])

    const selectChatAndNavigate = useCallback((chatId: string|number, chatType: string) => {
        router.push({
          pathname: "/(chats)/ChatBoard",
          params: { chatId: chatId, chatType: chatType }
        })
      }, [])

    const renderTabScene = useCallback((tabId: number) => {
        switch(tabId) {
           case 1:
                return <Keywords loading={isPending} handleKeywordCallBtnClick={(keywordId) => selectChatAndNavigate(keywordId, 'user')} taxonomy={keyWord?.data?.categories || []} dataSource='keyword' />
            case 2:
                return <Keywords loading={isGettingKudibook} taxonomy={getKudibook?.data?.categories || []} dataSource="kudibook" />
            case 3:
                return <UserContacts notInfavorite={routeName === 'favorite' ? true : false} />
            case 4:
              return <MyCustomers customers={groupedCustomers} />
            default:
              return null
        }
      }, [groupedCustomers, keyWord?.data?.categories, getKudibook?.data?.categories, isPending, isGettingKudibook, routeName, selectChatAndNavigate]);

  return (
    <Wrapper paddingH={0} useTopSafeArea={Platform.OS === 'android' ? true : false} >
      <>

       {Platform.OS === 'ios' && (
          <View
            style={{
              width: '100%',
              alignItems: 'center',
              paddingTop: 8,
              paddingBottom: 4,
            }}
          >
            <View
              style={{
                width: 60,
                height: 5,
                backgroundColor: Colors.gray.medium,
                borderRadius: 3,
              }}
            />
          </View>
        )}
        </>
      <View className="h-full w-full pt-5 flex-1 bg-primary">
        <View className="flex-row w-full items-center px-3.5 justify-between mb-5">
            <View className="flex-row items-center">
           {Platform.OS==='android' &&     <BackButton handlePress={goBack} otherStyles="width: 10%" />}
                <Typography size={20} weight="700" style={{ marginLeft:Platform.OS==='android'? 10 : 0, color: Colors.white.dark }}>Select user</Typography>
            </View>
            <View className="flex-row items-center gap-x-2">
              <TouchableOpacity className='w-11 h-11 rounded-full bg-black-800 flex-row justify-center items-center' onPress={() => setShowSearchBar(!showSearchBar)}>
                <SearchIcon width={24} height={24} color={Colors.white.main} />
              </TouchableOpacity>
              <TouchableOpacity className='w-11 h-11 rounded-full bg-black-800 flex-row justify-center items-center' onPress={() => router.push('/(chats)/NewChatCodeScane')}>
                <ScanIcon/>
              </TouchableOpacity>
            </View>
        </View>

        <Animated.View 
          style={{
            opacity: searchBarOpacity,
            transform: [{ translateY: searchBarTranslateY }],
            height: searchBarHeight,
            overflow: 'hidden',
          }}
          pointerEvents={showSearchBar ? 'auto' : 'none'}
          className='px-4 '
        >
          <MainSearchBar  searchable={false} placeholder="Search by name, category, user id" sufixElement={<SearchIcon width={24} height={24} color={Colors.gray.medium} />}/>
        </Animated.View>

        <SwipeableTabs
          tabs={tabs}
          marginTop='mt-0'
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
    </Wrapper>
  )
}

export default MakeCallFromChat
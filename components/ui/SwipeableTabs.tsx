import { Colors } from '@/constants/Colors';

import React, { ReactNode, useEffect, useRef, useState } from 'react';

import { Dimensions, Platform, Pressable, ScrollView, StyleProp, View, ViewStyle, useWindowDimensions } from 'react-native';

import Typography from '@/components/formatting/Typography';



interface Tab {

  id: number;

  label: string;

  key: string;

}



interface SwipeableTabsProps {

  tabs: Tab[];

  customTab?: ReactNode

  renderScene: (tabId: number) => React.ReactNode;

  onSeeMore?: (activeTabId: number) => void | boolean;

  showSeeMore?: boolean;

  seeMoreText?: string | React.ReactNode;

  containerStyle?: any;

  activeColor?: string;

  inactiveColor?: string;

  indicatorColor?: string;

  getTabHeight?: (tabId: number) => number | string;

  defaultHeight?: number | string;

  height?: number | string;

  onTabChange?: (tabId: number) => void;

  activeTab?: number;

  sceneContainerStyle?: StyleProp<ViewStyle>;

  tabBarStyle?: string;

  seeMoreStyle?: number

  marginTop?: string;

  tabStyle?: boolean;

  weight?: "bold" | "normal" | "100" | "200" | "300" | "400" | "500" | "600" | "700" | "800" | "900"

  size?: number

  /** When at last tab and user swipes left, call this (e.g. go to next main tab) */
  onSwipePastEnd?: () => void;

  /** When at first tab and user swipes right, call this (e.g. go to prev main tab) */
  onSwipePastStart?: () => void;

  /** If true (default), only render active tab + adjacent scenes to reduce memory/CPU with many tabs */
  lazyScenes?: boolean;

}



export const SwipeableTabs: React.FC<SwipeableTabsProps> = ({

  tabs,

  renderScene,

  onSeeMore,

  tabStyle,

  weight,

  size,

  seeMoreStyle,

  customTab,

  showSeeMore = true,

  seeMoreText = "See more",

  containerStyle,

  activeColor = Colors.white.mediumLight,

  inactiveColor = "#8F8F8F",

  indicatorColor = "#ECECEC",

  getTabHeight,

  defaultHeight = 255,
  marginTop,
  onTabChange,

  activeTab,

  sceneContainerStyle,

  tabBarStyle,

  height,

  onSwipePastEnd,

  onSwipePastStart,

  lazyScenes = true,

}) => {

  const layout = useWindowDimensions();

  const screenHeight = Dimensions.get('window').height;

  const scrollViewRef = useRef<ScrollView>(null);

  const horizontalScrollViewRef = useRef<ScrollView>(null);

  const [currentIndex, setCurrentIndex] = useState(() => {

    return activeTab ? Math.max(0, tabs.findIndex(tab => tab.id === activeTab)) : 0;

  });



  // Sync with parent activeTab prop - only when it changes externally (not from internal state)

  const previousActiveTabRef = useRef(activeTab);

  const isInternalChangeRef = useRef(false);

  

  useEffect(() => {

    // Only sync if activeTab changed externally (not from our own onTabChange)

    if (activeTab !== undefined && activeTab !== previousActiveTabRef.current && !isInternalChangeRef.current) {

      const newIndex = Math.max(0, tabs.findIndex(tab => tab.id === activeTab));

      if (newIndex >= 0 && newIndex < tabs.length && newIndex !== currentIndex) {

        setCurrentIndex(newIndex);

        // Scroll to the new tab

        horizontalScrollViewRef.current?.scrollTo({ x: newIndex * layout.width, animated: true });

      }

      previousActiveTabRef.current = activeTab;

    }

    // Reset the flag after processing

    isInternalChangeRef.current = false;

  }, [activeTab, tabs, currentIndex, layout.width]);



  // Function to parse height values

  const parseHeight = (heightValue: number | string): number => {

    if (typeof heightValue === 'string') {

      if (heightValue === '100vh' || heightValue === '100svh') {

        return screenHeight;

      }

      if (heightValue.endsWith('%')) {

        const percentage = parseFloat(heightValue.replace('%', ''));

        return (screenHeight * percentage) / 100;

      }

      if (heightValue.endsWith('vh')) {

        const vhValue = parseFloat(heightValue.replace('vh', ''));

        return (screenHeight * vhValue) / 100;

      }

      if (heightValue.endsWith('px')) {

        return parseFloat(heightValue.replace('px', ''));

      }

      const parsed = parseFloat(heightValue);

      return isNaN(parsed) ? 255 : parsed;

    }

    return heightValue;

  };



  // Calculate height

  let calculatedHeight: number = 255;

  if (height !== undefined) {

    calculatedHeight = parseHeight(height);

  } else if (getTabHeight) {

    const currentTabId = tabs[currentIndex]?.id;

    const tabHeight = getTabHeight(currentTabId);

    calculatedHeight = parseHeight(tabHeight);

  } else {

    calculatedHeight = parseHeight(defaultHeight);

  }



  // Add effect to scroll tab bar when index changes

  useEffect(() => {

    if (scrollViewRef.current) {

      const tabWidth = 100; // Approximate width of each tab

      const scrollToX = Math.max(0, (currentIndex * tabWidth) - (layout.width / 4));

      scrollViewRef.current.scrollTo({ x: scrollToX, animated: true });

    }

  }, [currentIndex, layout.width]);



  const handleIndexChange = (newIndex: number) => {

    if (newIndex !== currentIndex && newIndex >= 0 && newIndex < tabs.length) {

      isInternalChangeRef.current = true; // Mark as internal change

      setCurrentIndex(newIndex);

      if (onTabChange && tabs[newIndex]) {

        onTabChange(tabs[newIndex].id);

      }

      // Update the ref to match the new activeTab

      previousActiveTabRef.current = tabs[newIndex].id;

    }

  };



  const renderTabBar = () => (

    <View className={`w-full ${marginTop ? marginTop : "mt-4"}`} style={[containerStyle]}>

      <View className={`flex-row items-center ${tabBarStyle ? tabBarStyle : "px-3"}  justify-start w-full`}>

        {customTab ? customTab : (

          <ScrollView

            ref={scrollViewRef}

            horizontal

            showsHorizontalScrollIndicator={false}

          >

            {tabs.map((tab, i) => {

              const isActive = i === currentIndex;

              return (

                <Pressable

                  key={tab.key}

                  onPress={() => {

                    handleIndexChange(i);

                    horizontalScrollViewRef.current?.scrollTo({ x: i * layout.width, animated: true });

                  }}

                  style={{

                    paddingVertical: 6,

                    borderBottomWidth: isActive ? 1 : 0,

                    borderBottomColor: indicatorColor,

                    marginRight: 12,

                  }}

                >

                  <Typography

                    size={size ? size : 17}

                    weight={isActive ? weight ? weight : "700" : "400"}

                    style={{

                      color: isActive ? activeColor : inactiveColor,

                      textAlign: 'center',

                    }}

                  >

                    {tab.label}

                  </Typography>

                </Pressable>

              );

            })}

          </ScrollView>

        )}



        {showSeeMore && onSeeMore && (

          <View style={{ marginLeft: 8 }}>

            <Pressable onPress={() => onSeeMore(tabs[currentIndex].id)}>

              <Typography

                size={seeMoreStyle ? seeMoreStyle : 16}

                weight="600"

                color={Colors.gray.medium2}

                style={{ fontFamily: "Nunito" }}

              >

                {seeMoreText}

              </Typography>

            </Pressable>

          </View>

        )}

      </View>

    </View>

  );



  // For tabStyle, use flex instead of fixed height to allow proper nesting

  const viewContainerStyle: ViewStyle = tabStyle 

    ? { flex: 1, width: '100%' as any } 

    : { height: calculatedHeight, width: '100%' as any };



  return (

    <View 

      style={viewContainerStyle}

      // Don't block parent FlashList from scrolling - allow vertical gestures to pass through

      onStartShouldSetResponder={() => false}

      onMoveShouldSetResponder={() => false}

      onStartShouldSetResponderCapture={() => false}

      onMoveShouldSetResponderCapture={() => false}

      collapsable={false}

    >

      {renderTabBar()}

      <ScrollView

        ref={horizontalScrollViewRef}

        horizontal

        pagingEnabled

        showsHorizontalScrollIndicator={false}

        onMomentumScrollEnd={(event) => {

          const offsetX = event.nativeEvent.contentOffset.x;

          const newIndex = Math.round(offsetX / layout.width);

          if (newIndex >= 0 && newIndex < tabs.length) {

            handleIndexChange(newIndex);

          }

        }}

        onScrollEndDrag={(event) => {

          const { contentOffset, velocity } = event.nativeEvent;

          const offsetX = contentOffset?.x ?? 0;

          const velocityX = velocity?.x ?? 0;

          const lastPageOffset = (tabs.length - 1) * layout.width;

          const isAtLastPage = offsetX >= lastPageOffset - 30;

          const isAtFirstPage = offsetX <= 30;

          if (onSwipePastEnd && isAtLastPage && velocityX < -400) {

            onSwipePastEnd();

          } else if (onSwipePastStart && isAtFirstPage && velocityX > 400) {

            onSwipePastStart();

          }

        }}

        // iOS: Disable bounces to prevent gesture conflicts

        bounces={false}

        // Allow nested scrolling on Android

        nestedScrollEnabled={Platform.OS === 'android'}

        // Disable scroll event throttling to reduce interference

        scrollEventThrottle={16}

        // Don't block vertical scrolling - let FlatList handle it

        scrollEnabled={true}

        // iOS: Use directional lock to only capture horizontal gestures

        directionalLockEnabled={Platform.OS === 'ios'}

        style={{ flex: 1 }}

        contentContainerStyle={{ width: layout.width * tabs.length }}

      >

        {tabs.map((tab, i) => {

          const tabId = tab.id;

          const shouldRenderScene = !lazyScenes || Math.abs(i - currentIndex) <= 1;

          return (

            <View

              key={tab.key}

              style={[

                {

                  width: layout.width,

                  flex: 1,

                  paddingHorizontal: 11,

                },

                sceneContainerStyle,

              ]}

              // Allow vertical scrolling to work properly in nested FlatList

            >

              {shouldRenderScene ? renderScene(tabId) : <View style={{ flex: 1, width: layout.width }} />}

            </View>

          );

        })}

      </ScrollView>

    </View>

  );

};



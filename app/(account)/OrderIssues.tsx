import Typography from '@/components/formatting/Typography';
import { BottomSheetModal } from '@/components/ui/CustomBottomSheet';
import GradientText from '@/components/ui/GradientText';
import { SwipeableTabs } from '@/components/ui/SwipeableTabs';
import TopHeader from '@/components/ui/TopHeader';
import Wrapper from '@/components/ui/Wrapper';
import { Colors } from '@/constants/Colors';
import { orderIssues, orderIssuesAgainst } from '@/data/dummyData';
import { Image } from 'expo-image';
import React, { useCallback, useState } from 'react';
import { Dimensions, FlatList, Pressable, TouchableOpacity, View } from 'react-native';
import Filter from "../../assets/svgs/filter.svg";
const tabs = [
  { id: 1, label: "By me", key: "calllog" },
  { id: 2, label: "Against me", key: "favourites" },

];
const filter = [
  { id: 1, label: "All", },
  { id: 2, label: "Pending", },
  { id: 3, label: "In progress", },
  { id: 4, label: "Resolved", },
  { id: 5, label: "Cacelled", },

];
type Item = {
  id: number;
  name: string;
  status: "Pending" | "In progress" | "Cancelled" | "in-progress" | "completed" | "Resolved";
};
function getStatusColor(status: Item["status"]): string[] {
  switch (status) {
    case "Pending":
      return ["#8F8F8F", "#8F8F8F"];
    case "In progress":
      return ["#D37A39", "#B45007"];
    case "Cancelled":
      return ["#F97066", "#B42318"];
    case "Resolved":
      return ["#00B4A0", "#006C60"];
    default:
      return ["gray", "gray"];
  }
}
const items = function ({ item }: any) {
  return <View className='bg-[#141414] mb-6 py-3 px-3 rounded-xl'>
    <View className='flex-row justify-between items-center'>


      <View className='flex-row'>

        <Typography size={15} color={Colors.white.medium}>Issues ID:</Typography>
        <Typography>{item.issueID}</Typography>
      </View>
      <View className={`${item.status === "Pending" ? "bg-[#8F8F8F0D]" : ""} p-1 px-4 rounded-lg`}>
        <GradientText text={item?.status} colors={getStatusColor(item.status)} size={16} />
      </View>
    </View>

    <View className='flex-row mt-3 gap-x-3'>
      <Image source={item.image} style={{ width: 25, height: 25, borderRadius: "50%" }} />

      <Typography>{item.kitchen}</Typography>
    </View>
    <View className='flex-row justify-between'>

      <View className='flex-row mt-2'>
        <Typography color='#6A6A6A'>Filed :</Typography>
        <Typography color='#6A6A6A'>{item.Filed}</Typography>
      </View>
      <View className='flex-row gap-x-2'>

        <Typography color='#6A6A6A'>Updated:</Typography>
        <Typography color='#6A6A6A'>{item.Updated}</Typography>
      </View>
    </View>
  </View>
}
const OrderIssues = () => {
  const [visible, setVisible] = useState(false)
  const { height } = Dimensions.get("window")
  const renderTabScene = useCallback((tabId: number) => {
    switch (tabId) {
      case 1:
        return (
          <View className="flex-1" style={{ flexGrow: 1 }}>
            <FlatList data={orderIssues} renderItem={items} contentContainerStyle={{ paddingBottom: 200, paddingHorizontal: 16, paddingTop: 16 }} showsVerticalScrollIndicator={false} />

          </View>
        );
      case 2:
        return (
          <View className=" flex-1">
            <FlatList data={orderIssuesAgainst} renderItem={items} contentContainerStyle={{ paddingBottom: 200, paddingHorizontal: 16, paddingTop: 16 }} showsVerticalScrollIndicator={false} />

          </View>
        );

      default:
        return null;
    }
  }, []);
  return (
    <Wrapper paddingH={0}>
      <View className='flex-row items-center justify-between px-4' >

        <TopHeader title='Issues with order ' otherStyle={{ paddingHorizontal: 0 }} />
        <Pressable onPress={() => setVisible((prev) => (!prev))}>

          <Filter />
        </Pressable>
      </View>

      <View className="px-0 " style={{ flexGrow: 1 }} >
        <SwipeableTabs
          tabs={tabs}
          tabStyle={true}
          renderScene={renderTabScene}
          tabBarStyle="px-5"
          showSeeMore={true}
          sceneContainerStyle={{ paddingHorizontal: 0 }}


          activeColor={Colors.white.mediumLight}
          inactiveColor="#8F8F8F"
          indicatorColor="#ECECEC"
          getTabHeight={(tabId: number) => {
            switch (tabId) {
              case 1: return height;
              case 2: return height;

              default: return 280;
            }
          }}
          defaultHeight={height}
        />
      </View>

      <BottomSheetModal scrollable={true} header={<Typography size={18} weight='700' color={Colors.white.medium2} style={{ paddingHorizontal: 8 }}>Filter by</Typography>
      } snapPoints={["35%"]} visible={visible} onClose={() => setVisible((prev) => (!prev))}>
        <View className='pb-16'>

        {filter.map((item, index) => (
          <TouchableOpacity
            className='mb-5 px-2'
            key={item.id}
            style={{
              // Conditionally apply border bottom style
              borderBottomWidth: index < filter.length - 1 ? 1 : 0,
              borderBottomColor: Colors.gray.light, // Use a suitable color for the border
              paddingBottom: index < filter.length - 1 ? 15 : 0, // Add padding to separate item from its border
            }}
          >
            <Typography
              weight='500'
              color={Colors.white.main}
              size={16}
            >
              {item.label}
            </Typography>
          </TouchableOpacity>
        ))}    
        </View>
          </BottomSheetModal>
    </Wrapper>
  )
}

export default OrderIssues
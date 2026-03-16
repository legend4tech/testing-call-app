import Transaction from "@/assets/svgs/transaction.svg";

 import Delivered from "@/assets/svgs/delivered.svg";
import Filter from "@/assets/svgs/filter.svg";
import NairaIcon from "@/assets/svgs/nairaBag.svg";
import Delivery from "@/assets/svgs/order status.svg";
import Typography from '@/components/formatting/Typography';
import { CallIcon } from "@/components/icons/CallIcon";
import { ChatSvg } from "@/components/icons/Chat";
import { Naira } from "@/components/icons/Naira";
import Dropdown from "@/components/ui/Dropdown";
import OrderItemSkeletonLoader from '@/components/ui/skeletonLoaders/OrderItemSkeletonLoader';
import { SwipeableTabs } from '@/components/ui/SwipeableTabs';
import TopHeader from '@/components/ui/TopHeader';
import Wrapper from '@/components/ui/Wrapper';
import { Colors } from '@/constants/Colors';
import showToast from '@/helpers/utils/showToast';
import useGetConversations from '@/hooks/chat/useGetConversations';
import useGetStoreSales from '@/hooks/orders/useGetStoreSales';
import useGetUserOrders from '@/hooks/orders/useGetUserOrders';
import { RootState } from '@/redux/store';
// import FastImage from "@d11/react-native-fast-image";
import { router } from "expo-router";
import React, { useCallback, useMemo, useState } from 'react';
import { Alert, Dimensions, FlatList, Image, Pressable, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useSelector } from 'react-redux';

const tabs = [
  { id: 1, label: "Sales", key: "Sales" },
  { id: 2, label: "Purchases", key: "Purchases" },
];

const MyOrders = () => {
  const { height } = Dimensions.get("window")
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const { userInfo } = useSelector((state: RootState) => state.user);
  
  // Fetch orders from API
  const { orders: storeSalesOrders, isPending: isLoadingSales } = useGetStoreSales();
  const { orders: userOrders, isPending: isLoadingPurchases } = useGetUserOrders();
  
  // Fetch conversations to check for existing chats
  const { conversations } = useGetConversations();

  // Map API status to UI status
  const mapStatusToUI = (status: string): string => {
    const statusMap: Record<string, string> = {
      'payment_confirmed': 'Payment confirmed',
      'packaged': 'Payment confirmed',
      'service_in_progress': 'Out for delivery',
      'ready_for_delivery': 'Out for delivery',
      'delivered': 'Delivered',
      'cancelled': 'Cancelled',
    };
    return statusMap[status] || status;
  };

  // Transform API orders to UI format
  const transformOrderToUI = (order: any) => {
    // Get first product image or store image
    // Try multiple possible image fields
    const productImage = order.items?.[0]?.product_image_url || 
                        order.items?.[0]?.product_image || 
                        order.items?.[0]?.image_url ||
                        order.items?.[0]?.image ||
                        order.store_image || 
                        '';
    
    // Format order ID (use last 8 characters for display)
    const orderIdDisplay = order.order_id 
      ? `#${order.order_id.slice(-8).toUpperCase()}` 
      : '#UNKNOWN';
    
    return {
      orderId: orderIdDisplay,
      amount: order.total_amount?.toLocaleString('en-NG') || '0',
      store: order.store_name || 'Unknown Store',
      image: productImage || order.store_image || '',
      orderStatus: mapStatusToUI(order.status),
      orderData: order, // Keep full order data for navigation
    };
  };

  // Transform orders for UI
  const sales = useMemo(() => {
    return storeSalesOrders.map(transformOrderToUI);
  }, [storeSalesOrders]);

  const purchases = useMemo(() => {
    return userOrders.map(transformOrderToUI);
  }, [userOrders]);

  const statusIcons: Record<string, any> = {
    "Payment confirmed": NairaIcon,
    "Out for delivery": Delivery,
    "Delivered": Delivered,
  };

  // Handle call button press - navigate to BeforeYouCall for questionnaire/intent flow
  const handleCallPress = useCallback((storeId: string, storeName?: string) => {
    if (!storeId || !userInfo?.id) {
      showToast('error', 'Unable to initiate call. Missing store information.');
      return;
    }
    
    // Prevent calling your own store
    if (userInfo?.store_id && storeId === userInfo.store_id) {
      Alert.alert('Error', 'Cannot call your own store');
      return;
    }

    router.push({
      pathname: '/(buy)/BeforeYouCall',
      params: {
        callee_id: storeId,
        call_type: 'audio',
        call_ui_type: 'store',
        id_type: 'store_id',
        ...(storeName && { callee_name: storeName }),
      },
    });
  }, [userInfo]);

  // Handle chat button press - navigate to existing chat or create new one
  const handleChatPress = useCallback((storeId: string, storeName: string) => {
    if (!storeId || !userInfo?.id) {
      showToast('error', 'Unable to open chat. Missing store information.');
      return;
    }
    
    // Find existing conversation with this store
    const existingChat = conversations?.find((conv: any) => 
      conv.store_id === storeId
    );
    
    if (existingChat) {
      // Existing chat found - navigate with conversationId
      router.push({
        pathname: "/(chats)/ChatBoard",
        params: {
          chatId: existingChat.other_participant_id || storeId,
          chatType: existingChat.conversation_type || 'user',
          conversationId: existingChat.id,
          recipientId: existingChat.other_participant_id,
          recipientName: existingChat.other_participant_name || storeName,
          storeId: storeId,
          data: JSON.stringify({
            id: existingChat.other_participant_id,
            name: existingChat.other_participant_name || storeName,
            profile_image_url: existingChat.other_participant_profile_image_url,
          })
        },
      });
    } else {
      // No existing chat - create new one (ChatBoard will create conversation on first message)
      router.push({
        pathname: "/(chats)/ChatBoard",
        params: {
          chatId: storeId,
          chatType: 'user',
          recipientId: storeId,
          storeId: storeId,
          recipientName: storeName,
        },
      });
    }
  }, [conversations, userInfo]);

interface RenderItemProps {
    item: { orderId: string, amount: string, image: string, orderStatus: string, store: string, orderData?: any };
    index: number;
    data: any[];
    onCallPress: (storeId: string, storeName?: string) => void;
    onChatPress: (storeId: string, storeName: string) => void;
    isSale?: boolean;
}

const items = ({ item, index, data, onCallPress, onChatPress, isSale = false }: RenderItemProps) => {
    const Icon = statusIcons[item.orderStatus];
    const isLastItem = index === data?.length - 1;

    // console.log("item",JSON.stringify(item, null, 2))
  

    // Get store_id and store name from orderData
    const storeId = item.orderData?.store_id;
    const storeName = item.store || item.orderData?.store_name || 'Store';
    
    // Determine navigation path based on whether it's a sale or purchase
    const navigationPath = isSale ? "/VendorOrderTracking" : "/OrderTracking";
    
    return (
        <TouchableOpacity 
            onPress={() => router.push({
                pathname: navigationPath,
                params: {
                    orderId: item.orderId,
                    orderIdFull: item.orderData?.order_id || '',
                    deliveryAddress: item.orderData?.delivery_address || '',
                    orderData: JSON.stringify(item.orderData || {})
                }
            })} 
            style={!isLastItem ? styles.itemWithBorder : null} 
            className={`flex-row border-b  justify-between items-center relative py-5`}
        >
            <View className="gap-y-1">
                <View className="flex-row gap-x-2 items-center">
                    <Typography size={14} weight="500" color={item.orderStatus === "Delivered" ? "#727272" : Colors.white.medium2}>
                        {item.orderId}
                    </Typography>
                    <Typography
                        size={18}
                        weight="800"
                        color={item.orderStatus === "Delivered" ? "#949494" : ""}
                    >
                        <Naira
                            color={item.orderStatus === "Delivered" ? "#949494" : "#F7F7F7"}
                        />{" "}
                        {item.amount}
                    </Typography>
                </View>
                <View className="flex-row gap-x-4 items-center">
                    <View className="relative">
                        <Image
                            source={{ uri: item?.orderData?.store_image_url }}
                            style={{ height: 30, width: 30, borderRadius: 15 }}
                        />
                        {item.orderStatus === "Delivered" && (
                            <View
                                style={{
                                    ...StyleSheet.absoluteFillObject,
                                    backgroundColor: "rgba(0,0,0,0.4)",
                                    borderRadius: 15,
                                }}
                                pointerEvents="none"
                            />
                        )}
                    </View>
                    <Typography
                        color={item.orderStatus === "Delivered" ? "#565656" : "#8F8F8F"}
                    >
                        {item.store}
                    </Typography>
                </View>
                <View className="flex-row gap-x-2 items-center">
                    <View className="relative">
                        <Icon />
                        {item.orderStatus === "Delivered" && (
                            <View
                                style={{
                                    ...StyleSheet.absoluteFillObject,
                                    backgroundColor: "rgba(0,0,0,0.4)",
                                    borderRadius: 50,
                                }}
                                pointerEvents="none"
                            />
                        )}
                    </View>
                    <Typography color={item.orderStatus === "Delivered" ? "#404040" : "#6A6A6A"}>
                        {item.orderStatus}
                    </Typography>
                </View>
            </View>
            <View className="flex-row gap-x-3">
                <TouchableOpacity 
                    onPress={(e) => {
                        e.stopPropagation(); // Prevent triggering parent TouchableOpacity
                        if (storeId) {
                            onChatPress(storeId, storeName);
                        } else {
                            showToast('error', 'Store information not available');
                        }
                    }}
                    disabled={!storeId}
                >
                    <ChatSvg 
                        strokeColor={item.orderStatus === "Delivered" ? "#565656" : "#8F8F8F"} 
                        fillColor={item.orderStatus === "Delivered" ? "#565656" : "#8F8F8F"} 
                    />
                </TouchableOpacity>
                <TouchableOpacity 
                    onPress={(e) => {
                        e.stopPropagation(); // Prevent triggering parent TouchableOpacity
                        if (storeId) {
                            onCallPress(storeId, storeName);
                        } else {
                            showToast('error', 'Store information not available');
                        }
                    }}
                    disabled={!storeId}
                >
                    <CallIcon fillColor={item.orderStatus === "Delivered" ? "#565656" : "#8F8F8F"} />
                </TouchableOpacity>
            </View>
        </TouchableOpacity>
    );
};
  
  const handleSelect = function () {
    console.log("first");
  };

  const options = [
    { value: "All", label: "All" },
    { value: "Open", label: "Open" },
    { value: "Closed", label: "Closed" },
  ];

const renderTabScene = useCallback((tabId: number) => {
    switch (tabId) {
      case 1:
        return (
          <View className="flex-1 pb-10">
            {isLoadingSales ? (
              <View style={{ paddingTop: 16, paddingHorizontal: 16 }}>
                <OrderItemSkeletonLoader count={4} />
              </View>
            ) : (
              <FlatList
                data={sales}
                ListEmptyComponent={<View className="flex-1 mt-40 items-center justify-center">
                  <Transaction />
                  <Typography size={16} weight='400' color={Colors.white.medium}>No records found</Typography>
                </View>}
                showsVerticalScrollIndicator={false}
                renderItem={({ item, index }) => items({ item, index, data: sales, onCallPress: handleCallPress, onChatPress: handleChatPress, isSale: true })}
                keyExtractor={(item, index) => item?.orderId + index}
                contentContainerStyle={{ paddingBottom: 200,paddingTop:16, paddingHorizontal: 16 }}
              />
            )}
          </View>
        );
      case 2:
        return (
          <View className=" flex-1 ">
            {isLoadingPurchases ? (
              <View style={{ paddingTop: 16, paddingHorizontal: 16 }}>
                <OrderItemSkeletonLoader count={4} />
              </View>
            ) : (
              <FlatList
                data={purchases}
                renderItem={({ item, index }) => items({ item, index, data: purchases, onCallPress: handleCallPress, onChatPress: handleChatPress, isSale: false })}
                keyExtractor={(item, index) => item.orderId + index}
                contentContainerStyle={{ paddingBottom: 200,paddingTop:16,  paddingHorizontal: 16 }}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={<View className="flex-1 mt-40 items-center justify-center">
                  <Transaction />
                  <Typography size={16} weight='400' color={Colors.white.medium}>No records found</Typography>
                </View>}
              />
            )}
          </View>
        );
      default:
        return null;
    }
}, [sales, purchases, isLoadingSales, isLoadingPurchases]);

  return (
    <Wrapper paddingH={0} >
      <>
        {isDropdownOpen && (
          <Pressable onPress={() => setIsDropdownOpen(false)} style={[
            StyleSheet.absoluteFill,
            { zIndex: 3, }
          ]}
          >
            <View style={{ flex: 1, }} />
          </Pressable>
        )}
      </>
      <TopHeader title='Orders' otherStyle={{ paddingHorizontal: 16 }} />
      <View className="relative">
        <SwipeableTabs
          tabs={tabs}
          tabBarStyle="px-5"
          renderScene={renderTabScene}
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
          defaultHeight={"100%"}
        />
        <View style={{ position: 'absolute', top: -20, right: 5, zIndex: 20 }}>
          <Dropdown
            customIcon={<Filter />}
            containerStyle="bg-[#141414]"
            otherStyles="w-[120px]"
            bgStyle={"transparent"}
            btnStyle="px-2"
            showRadioBtn={false}
            isOpen={isDropdownOpen}
            setIsOpen={setIsDropdownOpen}
            placeholderColor='#8F8F8F'
            handleSelect={handleSelect}
            options={options}
            placeholder=""
          />
        </View>
      </View>
    </Wrapper>
  )
}

export default MyOrders;

const styles = StyleSheet.create({
  itemWithBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray.light, // Define your desired gray color
  },
});
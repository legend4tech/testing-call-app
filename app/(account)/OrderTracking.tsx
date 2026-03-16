import AppButton from '@/components/buttons/AppButton'
import Typography from '@/components/formatting/Typography'
import { CallIcon } from '@/components/icons/CallIcon'
import { ChatSvg } from '@/components/icons/Chat'
import { Naira } from '@/components/icons/Naira'
import StarIcon from '@/components/icons/StarIcon'
import Delivered from "@/assets/svgs/delivered.svg";
import NairaIcon from "@/assets/svgs/nairaBag.svg";
import Delivery from "@/assets/svgs/order status.svg";
import { MaterialIcons } from '@expo/vector-icons';
import { BottomSheetModal } from '@/components/ui/CustomBottomSheet'
import TextDescription from '@/components/ui/TextDescription'
import TopHeader from '@/components/ui/TopHeader'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import showToast from '@/helpers/utils/showToast'
import useGetConversations from '@/hooks/chat/useGetConversations'
import { RootState } from '@/redux/store'
// import FastImage from '@d11/react-native-fast-image'
import { router, useLocalSearchParams } from 'expo-router'
import React, { useCallback, useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { useForm } from 'react-hook-form'
import { Alert, Image, Keyboard, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

const OrderTracking = () => {
    const { control } = useForm();
    const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
    const insets = useSafeAreaInsets();
    const { userInfo } = useSelector((state: RootState) => state.user);
    const { conversations } = useGetConversations();
    
    // Get order data from route params
    const { orderId, orderIdFull, deliveryAddress, orderData: orderDataString } = useLocalSearchParams<{
        orderId?: string;
        orderIdFull?: string;
        deliveryAddress?: string;
        orderData?: string;
    }>();
    
    // Parse order data if provided (with error handling)
    let orderData = null;
    if (orderDataString) {
        try {
            orderData = JSON.parse(orderDataString);
        } catch (error) {
            console.error('Failed to parse order data:', error);
        }
    }

    // Use params or fallback to orderData or defaults
    const displayOrderId = orderId || orderIdFull || orderData?.order_id;
    const displayAddress = deliveryAddress || orderData?.delivery_address;
    
    // Get store information from order data
    const storeId = orderData?.store_id || '';
    const storeName = orderData?.store_name || 'Store';
    const storeImage = orderData?.store_image || orderData?.store_image_url || "https://res.cloudinary.com/dlmrfu7uw/image/upload/c_fill,g_auto,e_sepia,f_auto,q_auto/v1756488569/jollof_fp4ixm.jpg";
    
    // Format dates from order data
    const orderDate = orderData?.created_at 
        ? new Date(orderData.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
        : 'N/A';
    
    const paidAt = orderData?.paid_at 
        ? new Date(orderData.paid_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
        : 'On Delivery';
    
    // Handle call button press - navigate to BeforeYouCall for questionnaire/intent flow
    const handleCallPress = useCallback(() => {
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
    }, [storeId, userInfo]);

    // Handle chat button press - navigate to existing chat or create new one
    const handleChatPress = useCallback(() => {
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
    }, [conversations, userInfo, storeId, storeName]);

   useEffect(() => {
    const showEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow"
    const hideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide"

    const showSub = Keyboard.addListener(showEvent, () => {
      setIsKeyboardVisible(true)   // fires immediately on iOS, near-instant on Android
    })
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setIsKeyboardVisible(false)
    })

    return () => {
      showSub.remove()
      hideSub.remove()
    }
  }, [])
    const [modalVisible,setModalVisible]=useState(false)
    return (
        <Wrapper useBottomSafeArea={false}>
            <View style={{ justifyContent: "space-between", flexDirection: "row" }}>
                <TopHeader title={displayOrderId} otherStyle={{ paddingHorizontal: 0 }} />
                <AppButton variant="danger" title="Report issues" handlePress={()=>router.push("/ReportOrderIssue")} style={{ width: 150 }} height={48} />
            </View>
            <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 200 }} showsVerticalScrollIndicator={false}>
                <View>
                    <Typography color={Colors.white.dark} size={16} style={{ marginBottom: 8 }}>Delivery data</Typography>
                    <Typography color={Colors.gray.medium2}>Address</Typography>
                    <Typography color={Colors.white.main} size={16}>{displayAddress}</Typography>
                </View>
                <View className='flex-row items-center gap-x-5 mt-5'>
                    <View>
                        <Typography color={Colors.gray.medium2} weight='600'>Order date</Typography>
                        <Typography size={16} weight='500'>{orderDate}</Typography>
                    </View>
                    <View>
                        <Typography color={Colors.gray.medium2} weight='600'>Est. Delivery date</Typography>
                        <Typography size={16} weight='500'>N/A</Typography>
                    </View>
                    <View>
                        <Typography color={Colors.gray.medium2} weight='600'>Payment date</Typography>
                        <Typography size={16} weight='500'>{paidAt}</Typography>
                    </View>
                </View>

                <Typography color={Colors.white.dark} style={{ marginVertical: 8, marginTop: 18 }} size={16}>Store</Typography>
                <View className='flex-row justify-between items-center'>

                    <View className='flex-row items-center gap-x-2'>
                           <View className=' relative mb-3'>
                        <Image source={{ uri: storeImage }} style={{ height: 40, width: 40, borderRadius: 20 }} />
                                    <View className='bg-[#006C60] h-2.5 w-2.5 border border-white rounded-full absolute right-[-2px] bottom-[28px]'/>
                                </View>
                        <Typography size={16} color={Colors.white.mediumLight}>{storeName}</Typography>
                    </View>
                    <View className="flex-row gap-x-5">
                        <TouchableOpacity onPress={handleChatPress}>
                            <ChatSvg strokeColor={"#8F8F8F"} fillColor={"#8F8F8F"} />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={handleCallPress}>
                            <CallIcon fillColor={"#8F8F8F"} />
                        </TouchableOpacity>
                    </View>
                </View>
              
                <TouchableOpacity onPress={() => setModalVisible(true)} disabled={orderData?.status !== 'delivered' }>
                    <Typography color={orderData?.status === 'delivered' || orderData?.status === 'cancelled' ? "#DC6803" : '#582a01'} style={{ marginTop: 14 }} size={16}>Rate vendor</Typography>
                </TouchableOpacity>

                <View>
                    <Typography color={Colors.white.dark} style={{ marginTop: 17 }} size={16}>Track progress</Typography>
                    <View style={{ paddingTop: 10 }}>
                        {(() => {
                            const statuses = [
                                { key: 'payment_confirmed', label: 'Payment confirmed', icon: NairaIcon },
                                { key: 'packaged', label: 'Packaged and out for delivery', icon: Delivery },
                                { key: 'delivered', label: 'Delivered', icon: Delivered },
                            ];
                            
                            const currentStatus = orderData?.status || 'payment_confirmed';
                            const statusHistory = orderData?.status_history || [];
                            
                            // Determine which statuses are completed based on status_history
                            return statuses.map((status, index) => {
                                // Check if this status exists in status_history (completed)
                                let statusEntry = statusHistory.find((h: any) => {
                                    // Handle ready_for_delivery mapping to packaged
                                    if (h.status === 'ready_for_delivery' && status.key === 'packaged') {
                                        return true;
                                    }
                                    return h.status === status.key;
                                });
                                
                                // If not in history but matches current status, consider it completed
                                if (!statusEntry) {
                                    if (currentStatus === status.key || 
                                        (currentStatus === 'ready_for_delivery' && status.key === 'packaged')) {
                                        // Use current timestamp for the current status
                                        statusEntry = { status: status.key, timestamp: new Date().toISOString() };
                                    }
                                }
                                
                                const isCompleted = !!statusEntry;
                                
                                // Format timestamp if available
                                const timestamp = statusEntry?.timestamp 
                                    ? new Date(statusEntry.timestamp).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) + 
                                      ' • ' + new Date(statusEntry.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
                                    : 'Date • Time';
                                const Icon = status.icon;
                                
                                return (
                                    <View key={index} style={styles.timelineItem}>
                                        <View style={styles.lineContainer}>
                                            <View style={[styles.circle, isCompleted && styles.completedCircle]}>
                                                {isCompleted && (
                                                    <MaterialIcons name="done" size={16} color="white" />
                                                )}
                                            </View>
                                            {index < statuses.length - 1 && (
                                                <View style={
                                                    isCompleted && statuses[index + 1] && statusHistory.find((h: any) => {
                                                        if (h.status === 'ready_for_delivery' && statuses[index + 1].key === 'packaged') return true;
                                                        return h.status === statuses[index + 1].key;
                                                    })
                                                        ? styles.completedLine 
                                                        : isCompleted 
                                                            ? styles.completedLine 
                                                            : styles.dashedLine
                                                } />
                                            )}
                                        </View>
                                        <View style={styles.content}>
                                            <View style={!isCompleted && { opacity: 0.5 }}>
                                                <Icon />
                                            </View>
                                            <View>
                                                <Typography 
                                                    color={isCompleted ? Colors.white.main : "#949494"} 
                                                    size={16}
                                                    weight={isCompleted ? "600" : "400"}
                                                >
                                                    {status.label}
                                                </Typography>
                                                <Typography 
                                                    color={isCompleted ? "#6A6A6A" : "#404040"} 
                                                    style={{ paddingBottom: 13 }} 
                                                    size={12}
                                                >
                                                    {timestamp}
                                                </Typography>
                                            </View>
                                        </View>
                                    </View>
                                );
                            });
                        })()}
                    </View>
                </View>
                <Typography color={Colors.white.dark} style={{ marginBottom: 7 }} size={16}>Items in order</Typography>
                {orderData?.items?.map((item: any, index: number) => (
                    <View key={index} className='flex-row justify-between items-center mb-4'>
                        <View className='flex-row items-center gap-x-3'>
                            <Image 
                                source={{ 
                                    uri: item.product_image_url || item.product_image || item.image_url || 
                                    "https://res.cloudinary.com/dlmrfu7uw/image/upload/f_auto,q_auto/v1756488569/jollof_fp4ixm.jpg" 
                                }} 
                                style={{ height: 60, width: 60, borderRadius: 3 }} 
                            />
                            <View className='gap-y-2'>
                                <Typography size={16} weight='600'>{item.product_name || 'Product'}</Typography>
                                <Typography size={16} weight='600' color={Colors.white.dark}>{item.quantity || 1}</Typography>
                            </View>
                        </View>
                        <Typography size={16} weight='600'>
                            <Naira /> {item.line_total?.toLocaleString('en-NG') || item.price?.toLocaleString('en-NG') || '0'}
                        </Typography>
                    </View>
                )) || (
                    <View className='flex-row justify-between items-center'>
                        <View className='flex-row items-center gap-x-3'>
                            <Image 
                                source={{ uri: "https://res.cloudinary.com/dlmrfu7uw/image/upload/f_auto,q_auto/v1756488569/jollof_fp4ixm.jpg" }} 
                                style={{ height: 60, width: 60, borderRadius: 3 }} 
                            />
                            <View className='gap-y-2'>
                                <Typography size={16} weight='600'>No items</Typography>
                                <Typography size={16} weight='600' color={Colors.white.dark}>0</Typography>
                            </View>
                        </View>
                        <Typography size={16} weight='600'><Naira /> 0</Typography>
                    </View>
                )}
                
                {orderData?.additional_notes && (
                    <>
                        <Typography size={16} weight='600' color={"#6A6A6A"} style={{ marginTop: 9 }}>Additional note</Typography>
                        <Typography size={16} style={{ marginVertical: 9 }}>{orderData.additional_notes}</Typography>
                    </>
                )}
               
                <Typography size={16} weight='600' color={Colors.white.dark}>Payment data</Typography>
                <View className='flex-row justify-between mt-4'>
                    <Typography size={16} weight='600' color={Colors.gray.medium2}>Amount</Typography>
                    <Typography size={16} weight='600' color={Colors.white.main}>
                        <Naira /> {orderData?.total_amount?.toLocaleString('en-NG') || '0'}
                    </Typography>
                </View>
                <View className='flex-row justify-between mt-4'>
                    <Typography size={16} weight='600' color={Colors.gray.medium2}>Payment method</Typography>
                    <Typography size={16} weight='600' color={Colors.white.main}>
                        {orderData?.paystack_reference ? 'Paid with Paystack' : 'Paid with wallet balance'}
                    </Typography>
                </View>
                <View className='flex-row justify-between mt-4'>
                    <Typography size={16} weight='600' color={Colors.gray.medium2}>Payment terms</Typography>
                    <Typography size={16} weight='600' color={Colors.white.main}>Pay vendor on delivery</Typography>
                </View>
            </ScrollView>
 
     <BottomSheetModal
     isKeyboardVisible={isKeyboardVisible}
  footer={
    <View className="flex-row mb-5 gap-x-2">
      <View className="flex-1">
        <AppButton height={56} title="Later" variant="secondary" />
      </View>
      <View className="flex-1">
        <AppButton height={56} title="Rate" />
      </View>
    </View>
  }
  backdropOpacity={0.5}
  visible={modalVisible}
  onClose={() => setModalVisible(false)}
   snapPoints={isKeyboardVisible ? ["90%"] : ["60%"]}
>
  {/* 👇 Wrap everything with this */}
       <TouchableWithoutFeedback onPress={() => { Keyboard.dismiss() }} accessible={false} style={{flex:1}}>

      
 
  <KeyboardAvoidingView
    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          

  >
    <View style={{flex:1}}>

 
    <View className="flex-row gap-x-2">
      <StarIcon />
      <Typography size={20} weight="700" color={Colors.white.mediumLight}>
        Rate seller
      </Typography>
    </View>

    <Typography
      size={16}
      weight="500"
      color={Colors.white.dark}
      style={{ marginTop: 13, marginBottom: 15 }}
    >
      Your order with{" "}
      <Typography weight="700" color={Colors.white.dark}>
        {storeName}{" "}
      </Typography>
      has been delivered, rate them!
    </Typography>

    <View className="flex-row items-center gap-x-2 mt-3">
      <Image
        source={{
          uri: storeImage,
        }}
        style={{ width: 32, height: 32, borderRadius: 16 }}
      />
      <Typography
        size={16}
        weight="400"
        color={Colors.white.dark}
        style={{ marginTop: 5 }}
      >
        {storeName}
      </Typography>
    </View>

    <TextDescription
      placeHolder="Enter text here"
      control={control}
      maxChar={150}
      name="rateDesc"
      title="Write a review"
    />
       </View>

   
  </KeyboardAvoidingView>
   </TouchableWithoutFeedback>
</BottomSheetModal>
<View className=' absolute right-5 left-5' style={{bottom:insets.bottom}}>

                    <AppButton title="Re-order" />
                </View>
        </Wrapper>
    )
}

export default OrderTracking

const styles = StyleSheet.create({
    timelineItem: {
        flexDirection: 'row',
        marginBottom: 20,
    },
    lineContainer: {
        alignItems: 'center',
        marginRight: 15,
    },
    circle: {
        width: 20,
        height: 20,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#454545',
        zIndex: 1,
    },
    completedCircle: {
        backgroundColor: '#0B5297', 
    },
    dashedLine: {
        width: 2,
        flex: 1,
        borderWidth: 1,
        borderColor: '#454545',
        borderStyle: 'dashed',
        marginTop: -10, 
        marginBottom: -25,
    },
    completedLine: {
        width: 2,
        flex: 1,
        borderWidth: 1,
        borderColor: '#0B5297', 
        borderStyle: 'solid',
        marginTop: -10,
        marginBottom: -25,
    },
    content: {
        flex: 1,
        flexDirection: "row",
        columnGap: 6
    },
})

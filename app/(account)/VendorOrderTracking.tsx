import AppButton from '@/components/buttons/AppButton'
import Typography from '@/components/formatting/Typography'
import { CallIcon } from '@/components/icons/CallIcon'
import { ChatSvg } from '@/components/icons/Chat'
import { Naira } from '@/components/icons/Naira'
import StarIcon from '@/components/icons/StarIcon'
import { BottomSheetModal } from '@/components/ui/CustomBottomSheet'
import TextDescription from '@/components/ui/TextDescription'
import TopHeader from '@/components/ui/TopHeader'
import Wrapper from '@/components/ui/Wrapper'
import OrderStatusModal from '@/components/modals/OrderStatusModal'
import { Colors } from '@/constants/Colors'
import showToast from '@/helpers/utils/showToast'
import useGetConversations from '@/hooks/chat/useGetConversations'
import useUpdateOrderStatus, { OrderStatus } from '@/hooks/orders/useUpdateOrderStatus'
import useGetStoreSales from '@/hooks/orders/useGetStoreSales'
import { RootState } from '@/redux/store'
import WebSocketManager from '@/services/websocketManager'
import Delivered from "@/assets/svgs/delivered.svg";
import NairaIcon from "@/assets/svgs/nairaBag.svg";
import Delivery from "@/assets/svgs/order status.svg";
import { MaterialIcons } from '@expo/vector-icons';
import Entypo from '@expo/vector-icons/Entypo';
import { router, useLocalSearchParams } from 'expo-router'
import React, { useCallback, useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { useForm } from 'react-hook-form'
import { Alert, Image, Keyboard, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native'

const VendorOrderTracking = () => {
    const { control } = useForm();
    const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
    const [isStatusModalVisible, setIsStatusModalVisible] = useState(false);
    const { userInfo } = useSelector((state: RootState) => state.user);
    const { conversations } = useGetConversations();
    const { updateStatus, isUpdating } = useUpdateOrderStatus();
    const { refetch: refetchOrders } = useGetStoreSales();
    
    // Get order data from route params
    const { orderId, orderIdFull, deliveryAddress, orderData: orderDataString } = useLocalSearchParams<{
        orderId?: string;
        orderIdFull?: string;
        deliveryAddress?: string;
        orderData?: string;
    }>();
    
    // Parse order data if provided (with error handling)
    const initialOrderData = (() => {
        if (orderDataString) {
            try {
                return JSON.parse(orderDataString);
            } catch (error) {
                console.error('Failed to parse order data:', error);
                return null;
            }
        }
        return null;
    })();
    
    // Use state to track order data so we can update it after status changes
    const [orderData, setOrderData] = useState(initialOrderData);


    // console.log("orderData",JSON.stringify(initialOrderData, null, 2))
    
    // Use params or fallback to orderData or defaults
    const displayOrderId = orderId || orderIdFull || orderData?.order_id; 
    const displayAddress = deliveryAddress || orderData?.delivery_address;
    
    // Parse customer info from delivery address (format: "Name, Phone, Address")
    const parseCustomerInfo = (address: string) => {
        const parts = address.split(',').map(p => p.trim());
        return {
            name: parts[0] ,
            phone: parts[1] ,
            address: parts.slice(2).join(', ') 
        };
    };
    
    const customerInfo = parseCustomerInfo(displayAddress);
    
    // Get customer information from order data (fallback to parsed address)
    const customerId = orderData?.customer_id || orderData?.user_id || '';
    const customerName = orderData?.customer_name || orderData?.buyer_name || customerInfo.name;
    const customerImage = orderData?.customer_image_url || orderData?.buyer_image_url || orderData?.customer_profile_image_url || "https://res.cloudinary.com/dlmrfu7uw/image/upload/c_fill,g_auto,e_sepia,f_auto,q_auto/v1756488569/jollof_fp4ixm.jpg";
    
    // Get order status and order ID
    const orderStatus = orderData?.status || 'payment_confirmed';
    const fullOrderId = orderData?.order_id || orderIdFull || '';
    
    // Handle status selection from modal
    const handleStatusSelect = (status: OrderStatus) => {
        if (!fullOrderId) {
            showToast('error', 'Order ID is missing');
            return;
        }

        if (status === 'delivered') {
            Alert.alert(
                'Confirm Delivery',
                'Are you sure the customer has received this order? This will release payment from escrow.',
                [
                    { text: 'Cancel', style: 'cancel' },
                    {
                        text: 'Confirm',
                        onPress: () => {
                            updateStatus(
                                { orderId: fullOrderId, status },
                                {
                                    onSuccess: () => {
                                        // Update local order data immediately for UI feedback
                                        if (orderData) {
                                            setOrderData({
                                                ...orderData,
                                                status: status,
                                                status_history: [
                                                    ...(orderData.status_history || []),
                                                    {
                                                        status: status,
                                                        timestamp: new Date().toISOString(),
                                                    },
                                                ],
                                            });
                                        }
                                        refetchOrders();
                                        // Navigate back after a short delay
                                        setTimeout(() => {
                                            router.back();
                                        }, 1500);
                                    },
                                }
                            );
                        },
                    },
                ]
            );
        } else {
            // For other statuses (packaged, ready_for_delivery), update immediately
            updateStatus(
                { orderId: fullOrderId, status },
                {
                    onSuccess: () => {
                        // Update local order data immediately for UI feedback
                        if (orderData) {
                            setOrderData({
                                ...orderData,
                                status: status,
                                status_history: [
                                    ...(orderData.status_history || []),
                                    {
                                        status: status,
                                        timestamp: new Date().toISOString(),
                                    },
                                ],
                            });
                        }
                        refetchOrders();
                    },
                }
            );
        }
    };
    
    // Handle call button press - call customer
    const handleCallPress = useCallback(async () => {
        if (!customerId || !userInfo?.id) {
            showToast('error', 'Unable to initiate call. Missing customer information.');
            return;
        }
        
        // Check WebSocket connection
        const ws = WebSocketManager;
        if (!ws.isConnected()) {
            console.log('⚠️ WebSocket not connected. Reconnecting...');
            if (userInfo.id) {
                ws.reconnect(userInfo.id);
                await new Promise(resolve => setTimeout(resolve, 1000));
                if (!ws.isConnected()) {
                    showToast('error', 'Failed to connect. Please try again.');
                    return;
                }
            } else {
                showToast('error', 'User ID is required to connect.');
                return;
            }
        }

        // Prepare call message for customer call
        // Use callee_id (not recipient_id) as per WebSocket API specification
        const callMessage = {
            type: 'start_call' as const,
            caller_id: userInfo.id,
            call_type: 'audio' as const,
            callee_id: customerId, // Changed from recipient_id to callee_id
        };

        console.log('📤 Sending call request to customer:', callMessage);
        
        try {
            ws.send(callMessage);
            console.log('✅ Call request sent');
        } catch (error) {
            console.error('❌ Error sending call request:', error);
            showToast('error', 'Failed to initiate call. Please try again.');
        }
    }, [customerId, userInfo]);

    // Handle chat button press - navigate to existing chat or create new one with customer
    const handleChatPress = useCallback(() => {
        if (!customerId || !userInfo?.id) {
            showToast('error', 'Unable to open chat. Missing customer information.');
            return;
        }
        
        // Find existing conversation with this customer
        const existingChat = conversations?.find((conv: any) => 
            conv.other_participant_id === customerId || conv.user_id === customerId
        );
        
        if (existingChat) {
            router.push({
                pathname: "/(chats)/ChatBoard",
                params: {
                    chatId: existingChat.other_participant_id || customerId,
                    chatType: existingChat.conversation_type || 'user',
                    conversationId: existingChat.id,
                    recipientId: existingChat.other_participant_id,
                    recipientName: existingChat.other_participant_name || customerName,
                    data: JSON.stringify({
                        id: existingChat.other_participant_id,
                        name: existingChat.other_participant_name || customerName,
                        profile_image_url: existingChat.other_participant_profile_image_url,
                    })
                },
            });
        } else {
            router.push({
                pathname: "/(chats)/ChatBoard",
                params: {
                    chatId: customerId,
                    chatType: 'user',
                    recipientId: customerId,
                    recipientName: customerName,
                },
            });
        }
    }, [conversations, userInfo, customerId, customerName]);

    // Handle cancel order button press
    const handleCancelOrder = () => {
        if (!fullOrderId) {
            showToast('error', 'Order ID is missing');
            return;
        }

        Alert.alert(
            'Cancel Order',
            'Are you sure you want to cancel this order? This action may affect your store ratings.',
            [
                { text: 'No', style: 'cancel' },
                {
                    text: 'Yes, Cancel',
                    style: 'destructive',
                    onPress: () => {
                        updateStatus(
                            { orderId: fullOrderId, status: 'cancelled' },
                            {
                                onSuccess: () => {
                                    refetchOrders();
                                    setTimeout(() => {
                                        router.back();
                                    }, 1500);
                                },
                            }
                        );
                    },
                },
            ]
        );
    };

    useEffect(() => {
        const showEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow"
        const hideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide"

        const showSub = Keyboard.addListener(showEvent, () => {
            setIsKeyboardVisible(true)
        })
        const hideSub = Keyboard.addListener(hideEvent, () => {
            setIsKeyboardVisible(false)
        })

        return () => {
            showSub.remove()
            hideSub.remove()
        }
    }, [])

    const [modalVisible, setModalVisible] = useState(false);
    
    // Format date from order data
    const orderDate = orderData?.created_at 
        ? new Date(orderData.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
        : 'May 14, 2024';
    
    const paidAt = orderData?.paid_at 
        ? new Date(orderData.paid_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
        : 'On Delivery';
    
    // Order status timeline data
    const getStatusTimeline = () => {
        const statuses = [
            { key: 'payment_confirmed', label: 'Payment confirmed', icon: NairaIcon },
            { key: 'packaged', label: 'Packaged and out for delivery', icon: Delivery },
            { key: 'delivered', label: 'Delivered', icon: Delivered },
        ];
        
        const statusHistory = orderData?.status_history || [];
        
        // Determine which statuses are completed
        // A status is completed if:
        // 1. It exists in status_history, OR
        // 2. It matches the current order status (for the current status)
        return statuses.map((status, index) => {
            // Check if this status exists in status_history
            let statusEntry = statusHistory.find((h: any) => {
                // Handle ready_for_delivery mapping to packaged
                if (h.status === 'ready_for_delivery' && status.key === 'packaged') {
                    return true;
                }
                return h.status === status.key;
            });
            
            // If not in history but matches current status, consider it completed
            if (!statusEntry) {
                if (orderStatus === status.key || 
                    (orderStatus === 'ready_for_delivery' && status.key === 'packaged')) {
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
            
            return {
                ...status,
                isCompleted,
                timestamp,
            };
        });
    };
    
    const timelineData = getStatusTimeline();
    
    return (
        <Wrapper useBottomSafeArea={false}>
            <View style={{ justifyContent: "space-between", flexDirection: "row", alignItems: "center" }}>
                <TopHeader title={displayOrderId} otherStyle={{ paddingHorizontal: 0 }} />
                <AppButton 
                    variant="danger" 
                    title="Cancel order" 
                    handlePress={handleCancelOrder} 
                    style={{ width: 150 }} 
                    height={48} 
                    disabled={orderStatus === 'delivered' || orderStatus === 'cancelled'}
                />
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

                <Typography color={Colors.white.dark} style={{ marginVertical: 8, marginTop: 18 }} size={16}>Customer</Typography>
                <View className='flex-row justify-between items-center'>
                    <View className='flex-row items-center gap-x-2'>
                        <View className='relative mb-3'>
                            <Image source={{ uri: customerImage }} style={{ height: 40, width: 40, borderRadius: 20 }} />
                            <View className='bg-[#006C60] h-2.5 w-2.5 border border-white rounded-full absolute right-[-2px] bottom-[28px]'/>
                        </View>
                        <Typography size={16} color={Colors.white.mediumLight}>{customerName}</Typography>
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
                    <Typography color={orderData?.status === 'delivered' || orderData?.status === 'cancelled' ? "#DC6803" : '#582a01'} style={{ marginTop: 14 }} size={16}>Rate customer</Typography>
                </TouchableOpacity>

                {/* Update Order Status Section */}
                <View style={{ marginTop: 18 }}>
                    <Typography color={Colors.white.dark} size={16} style={{ marginBottom: 8 }}>
                        Update the status of this order
                    </Typography>
                    <TouchableOpacity
                        onPress={() => setIsStatusModalVisible(true)}
                        disabled={isUpdating || orderStatus === 'delivered' || orderStatus === 'cancelled'}
                        style={[
                            styles.statusButton,
                            (isUpdating || orderStatus === 'delivered' || orderStatus === 'cancelled') && styles.statusButtonDisabled
                        ]}
                    >
                        <Typography 
                            size={16} 
                            weight="500" 
                            color={(isUpdating || orderStatus === 'delivered' || orderStatus === 'cancelled') ? Colors.gray.medium2 : Colors.white.mediumLight}
                        >
                            {isUpdating ? 'Updating...' : 'Select status'}
                        </Typography>
                        <Entypo 
                            name="chevron-down" 
                            size={24} 
                            color={(isUpdating || orderStatus === 'delivered' || orderStatus === 'cancelled') ? Colors.gray.medium2 : Colors.gray.medium2} 
                        />
                    </TouchableOpacity>
                </View>

                {/* Order Status Timeline */}
                <View style={{ marginTop: 18 }}>
                    <Typography color={Colors.white.dark} size={16} style={{ marginBottom: 8 }}>
                        Order status
                    </Typography>
                    <View style={{ paddingTop: 10 }}>
                        {timelineData.map((item, index) => {
                            const Icon = item.icon;
                            return (
                                <View key={index} style={styles.timelineItem}>
                                    <View style={styles.lineContainer}>
                                        <View style={[
                                            styles.circle, 
                                            item.isCompleted && styles.completedCircle
                                        ]}>
                                            {item.isCompleted && (
                                                <MaterialIcons name="done" size={16} color="white" />
                                            )}
                                        </View>
                                        {index < timelineData.length - 1 && (
                                            <View style={
                                                item.isCompleted && timelineData[index + 1]?.isCompleted
                                                    ? styles.completedLine 
                                                    : item.isCompleted 
                                                        ? styles.completedLine 
                                                        : styles.dashedLine
                                            } />
                                        )}
                                    </View>
                                    <View style={styles.content}>
                                        <View style={!item.isCompleted && { opacity: 0.5 }}>
                                            <Icon />
                                        </View>
                                        <View>
                                            <Typography 
                                                color={item.isCompleted ? Colors.white.main : "#949494"} 
                                                size={16}
                                                weight={item.isCompleted ? "600" : "400"}
                                            >
                                                {item.label}
                                            </Typography>
                                            <Typography 
                                                color={item.isCompleted ? "#6A6A6A" : "#404040"} 
                                                style={{ paddingBottom: 13 }} 
                                                size={12}
                                            >
                                                {item.timestamp}
                                            </Typography>
                                        </View>
                                    </View>
                                </View>
                            );
                        })}
                    </View>
                </View>

                <Typography color={Colors.white.dark} style={{ marginBottom: 7, marginTop: 18 }} size={16}>Items in order</Typography>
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
                                <Typography size={16} weight='600'>{item.product_name || 'Egusi'}</Typography>
                                <Typography size={16} weight='600' color={Colors.white.dark}>{item.quantity || 1}</Typography>
                            </View>
                        </View>
                        <Typography size={16} weight='600'>
                            <Naira /> {item.line_total?.toLocaleString('en-NG') || item.price?.toLocaleString('en-NG') || '4,000'}
                        </Typography>
                    </View>
                ))}
                
                {orderData?.items?.some((item: any) => item.additional_items) && (
                    <>
                        <Typography size={16} weight='600' color={"#6A6A6A"} style={{ marginTop: 9 }}>Additional items</Typography>
                        {orderData.items.map((item: any) => 
                            item.additional_items?.map((addItem: any, idx: number) => (
                                <View key={idx} className='flex-row justify-between items-center mb-2'>
                                    <Typography size={16} weight='600' color={Colors.white.main}>
                                        {addItem.name} ({addItem.quantity})
                                    </Typography>
                                    <Typography size={16} weight='600' color={Colors.white.main}>
                                        <Naira /> {addItem.price?.toLocaleString('en-NG') || '0'}
                                    </Typography>
                                </View>
                            ))
                        )}
                    </>
                )}
                
                {orderData?.additional_notes && (
                    <>
                        <Typography size={16} weight='600' color={"#6A6A6A"} style={{ marginTop: 9 }}>Additional note</Typography>
                        <Typography size={16} style={{ marginVertical: 9 }}>{orderData.additional_notes}</Typography>
                    </>
                )}
               
                <Typography size={16} weight='600' color={Colors.white.dark} style={{ marginTop: 18 }}>Payment data</Typography>
                <View className='flex-row justify-between mt-4'>
                    <Typography size={16} weight='600' color={Colors.gray.medium2}>Amount paid</Typography>
                    <Typography size={16} weight='600' color={Colors.white.main}>
                        <Naira /> {orderData?.total_amount?.toLocaleString('en-NG') || '5,080'}
                    </Typography>
                </View>
                <View className='flex-row justify-between mt-4'>
                    <Typography size={16} weight='600' color={Colors.gray.medium2}>Amount to receive</Typography>
                    <Typography size={16} weight='600' color={Colors.white.main}>
                        <Naira /> {orderData?.total_amount ? (orderData.total_amount * 0.97).toLocaleString('en-NG') : '4,920'}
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
                            <AppButton 
                                height={56} 
                                title="Later" 
                                variant="secondary" 
                                handlePress={() => setModalVisible(false)}
                            />
                        </View>
                        <View className="flex-1">
                            <AppButton 
                                height={56} 
                                title="Rate" 
                                handlePress={() => {
                                    // TODO: Implement rating API call
                                    setModalVisible(false);
                                    showToast('success', 'Customer rated successfully');
                                }}
                            />
                        </View>
                    </View>
                }
                backdropOpacity={0.5}
                visible={modalVisible}
                onClose={() => setModalVisible(false)}
                snapPoints={isKeyboardVisible ? ["90%"] : ["60%"]}
            >
                <TouchableWithoutFeedback onPress={() => { Keyboard.dismiss() }} accessible={false} style={{flex:1}}>
                    <KeyboardAvoidingView
                        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    >
                        <View style={{flex:1}}>
                            <View className="flex-row gap-x-2">
                                <StarIcon />
                                <Typography size={20} weight="700" color={Colors.white.mediumLight}>
                                    Rate customer
                                </Typography>
                            </View>

                            <Typography
                                size={16}
                                weight="500"
                                color={Colors.white.dark}
                                style={{ marginTop: 13, marginBottom: 15 }}
                            >
                                Rate your experience with this customer
                            </Typography>

                            <View className="flex-row items-center gap-x-2 mt-3">
                                <Image
                                    source={{ uri: customerImage }}
                                    style={{ width: 32, height: 32, borderRadius: 16 }}
                                />
                                <Typography
                                    size={16}
                                    weight="400"
                                    color={Colors.white.dark}
                                    style={{ marginTop: 5 }}
                                >
                                    {customerName}
                                </Typography>
                            </View>

                            <TextDescription
                                placeHolder="I had a great experience with this customer."
                                control={control}
                                maxChar={150}
                                name="rateDesc"
                                title="Write a review"
                            />
                        </View>
                    </KeyboardAvoidingView>
                    </TouchableWithoutFeedback>
                </BottomSheetModal>

                {/* Order Status Modal */}
                <OrderStatusModal
                    visible={isStatusModalVisible}
                    onClose={() => setIsStatusModalVisible(false)}
                    currentStatus={orderStatus}
                    onSelectStatus={handleStatusSelect}
                    isLoading={isUpdating}
                />
        </Wrapper>
    )
}

export default VendorOrderTracking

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
    statusButton: {
        backgroundColor: '#2A2A2A',
        borderRadius: 200,
        paddingHorizontal: 16,
        paddingVertical: 14,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'transparent',
    },
    statusButtonDisabled: {
        opacity: 0.5,
    },
});

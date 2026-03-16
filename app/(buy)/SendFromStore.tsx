import AppTabs from '@/components/ui/AppTabs';
import EmptyStateDetails from '@/components/ui/homeModules/EmptyStateDetails';
import ProductCardWithoutCart from '@/components/ui/homeModules/ProductCardWithoutCart';
import TopHeader from '@/components/ui/TopHeader';
import Wrapper from '@/components/ui/Wrapper';
import { Colors } from '@/constants/Colors';
import images from '@/constants/images';
import showToast from '@/helpers/utils/showToast';
import { sendExistingProductInCall } from '@/services/callServices';
import useGetServices from '@/hooks/services/useGetServices';
import useGetStoreProducts from '@/hooks/products/useGetStoreProducts';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    FlatList,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = (SCREEN_WIDTH - 48) / 2;
const HEIGHTS = [173, 220, 190, 250, 200];

const SendFromStore = () => {
    const insets = useSafeAreaInsets();
    const { channel_id, call_id, recipient_id, store_id } = useLocalSearchParams<{
        channel_id?: string;
        call_id?: string;
        recipient_id?: string;
        store_id?: string;
    }>();

    const [activeTab, setActiveTab] = useState(0);
    const [sendingId, setSendingId] = useState<string | number | null>(null);

    const channelId = channel_id ?? call_id;
    const storeId = store_id;

 

    const { storeProducts, isGettingProducts, isFetching, fetchNextPage, hasNextPage } = useGetStoreProducts({
        storeId,
        enabled: !!storeId,
    });

    const { storeServices, isGettingServices, isFetching: isFetchingServices, fetchNextPage: fetchNextPageServices, hasNextPage: hasNextPageServices } = useGetServices({
        storeId,
        enabled: !!storeId,
    });

    const products = useMemo(
        () => storeProducts?.pages?.flatMap((p) => p?.data?.products ?? []) ?? [],
        [storeProducts]
    );

    const services = useMemo(() => {
        const raw = storeServices?.pages?.flatMap((p) => p?.data?.services ?? []) ?? [];
        return raw.map((item: any) => {
            if (item?.service?.service) {
                return {
                    service: item.service.service,
                    images: item.service.images || item.images,
                    ...item,
                };
            }
            return item;
        });
    }, [storeServices]);

    const items = activeTab === 0 ? products : services;
    const isProduct = activeTab === 0;
    const isLoading = isProduct ? isGettingProducts : isGettingServices;
    const hasNext = isProduct ? hasNextPage : hasNextPageServices;
    const fetchNext = isProduct ? fetchNextPage : fetchNextPageServices;

    const handleSend = async (item: any) => {
        if (!channelId || !recipient_id) {
            showToast('error', 'Missing call context');
            return;
        }
        const itemId = item?.product?.id ?? item?.id ?? item?.service?.id;
        if (!itemId) return;

        setSendingId(itemId);
        try {
            if (isProduct) {
                const payload = {
                    channel_id: channelId,
                    call_id: call_id ?? channelId,
                    recipient_id: recipient_id,
                    store_id: storeId ?? undefined,
                    existing_product_id: Number(itemId),
                };
                if (__DEV__) console.log('Send product payload:', payload);
                await sendExistingProductInCall(payload);
                showToast('success', 'Sent to buyer');
                router.back();
            } else {
                showToast('success', 'Service sending coming soon');
            }
        } catch (error: any) {
            const res = error?.response?.data;
            const msg =
                (typeof res?.message === 'string' ? res.message : null) ??
                res?.error ??
                error?.message ??
                'Failed to send';
            console.error('Send product error:', { res, error });
            showToast('error', String(msg));
        } finally {
            setSendingId(null);
        }
    };

    const renderItem = ({ item, index }: { item: any; index: number }) => {
        const itemId = item?.product?.id ?? item?.id ?? item?.service?.id;
        const itemHeight = HEIGHTS[index % HEIGHTS.length];
        const isSending = sendingId === itemId;

        // console.log('🔑 item:', JSON.stringify(item, null, 2));

        return (
            <View style={{ width: CARD_WIDTH, marginVertical: 8, marginHorizontal: 8 }}>
                <ProductCardWithoutCart
                    data={item}
                    onPress={() => !isSending && handleSend(item)}
                    customHeight={itemHeight}
                    width="w-full"
                    showProfile={true}
                    storeInfo={{ name: '' }}
                    type={isProduct ? undefined : 'service'}
                />
                {isSending && (
                    <View
                        pointerEvents="auto"
                        style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            backgroundColor: 'rgba(0,0,0,0.5)',
                            borderRadius: 8,
                            justifyContent: 'center',
                            alignItems: 'center',
                        }}
                    >
                        <ActivityIndicator size="small" color={Colors.primary.darkBlue} />
                    </View>
                )}
            </View>
        );
    };

    const tabList = [
        { label: 'Products', value: 0 },
        { label: 'Services', value: 1 },
    ];

    return (
        <Wrapper useBottomSafeArea={false}>
            <TopHeader title={'Send to buyer'} />
            <View style={{ flex: 1,  }}>
                <AppTabs
                    tabList={tabList}
                    selectedTab={activeTab}
                    setSelectedTab={setActiveTab}
                    contentContainerStyle={{ marginBottom: 12 }}
                />
                {!storeId ? (
                    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32, marginTop: -36 }}>
                        <EmptyStateDetails
                            img={images.emptyProduct}
                            message="No store found. Set up your store first."
                        />
                    </View>
                ) : isLoading && items.length === 0 ? (
                    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                        <ActivityIndicator size="large" color={Colors.primary.darkBlue} />
                    </View>
                ) : items.length === 0 ? (
                    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32, marginTop: -1200 }}>
                        {isProduct ? (
                            <EmptyStateDetails
                                img={images.emptyProduct}
                                message="Your product list is empty"
                                actionText="Add product"
                                onAction={() => router.push('/(product)/AddProduct')}
                            />
                        ) : (
                            <EmptyStateDetails
                                img={images.emptyService}
                                message="Your service list is empty"
                                actionText="Add service"
                                onAction={() => router.push('/(product)/AddServices')}
                            />
                        )}
                    </View>
                ) : (
                    <FlatList
                        data={items}
                        renderItem={renderItem}
                        keyExtractor={(item) => String(item?.product?.id ?? item?.id ?? item?.service?.id ?? Math.random())}
                        numColumns={2}
                        columnWrapperStyle={{ justifyContent: 'flex-start' }}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
                        onEndReached={() => hasNext && fetchNext()}
                        ListFooterComponent={
                            isFetching && hasNext ? (
                                <View style={{ alignItems: 'center', paddingVertical: 12 }}>
                                    <ActivityIndicator size="small" color={Colors.primary.darkBlue} />
                                </View>
                            ) : null
                        }
                    />
                )}
            </View>
        </Wrapper>
    );
};

export default SendFromStore;

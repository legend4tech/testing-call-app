import AppTabs from '@/components/ui/AppTabs';
import ProductCardWithoutCart from '@/components/ui/homeModules/ProductCardWithoutCart';
import { BottomSheetModal } from '@/components/ui/CustomBottomSheet';
import { Colors } from '@/constants/Colors';
import showToast from '@/helpers/utils/showToast';
import { sendExistingProductInCall } from '@/services/callServices';
import useGetServices from '@/hooks/services/useGetServices';
import useGetStoreProducts from '@/hooks/products/useGetStoreProducts';
import React, { useMemo, useState } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    FlatList,
    View,
} from 'react-native';
import Typography from '@/components/formatting/Typography';

interface SendExistingProductSheetProps {
    visible: boolean;
    onClose: () => void;
    storeId: string | undefined;
    channelId: string | undefined;
    recipientId: string | undefined;
    storeInfo?: { name?: string } | null;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = (SCREEN_WIDTH - 48) / 2;
const HEIGHTS = [173, 220, 190, 250, 200];

const SendExistingProductSheet: React.FC<SendExistingProductSheetProps> = ({
    visible,
    onClose,
    storeId,
    channelId,
    recipientId,
    storeInfo,
}) => {
    const [activeTab, setActiveTab] = useState(0); // 0 = products, 1 = services
    const [sendingId, setSendingId] = useState<string | number | null>(null);

    const { storeProducts, isGettingProducts, isFetching, fetchNextPage, hasNextPage } = useGetStoreProducts({
        storeId,
        enabled: visible && !!storeId,
    });

    const { storeServices, isGettingServices, isFetching: isFetchingServices, fetchNextPage: fetchNextPageServices, hasNextPage: hasNextPageServices } = useGetServices({
        storeId,
        enabled: visible && !!storeId,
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
        if (!channelId || !recipientId) {
            showToast('error', 'Missing call context');
            return;
        }
        const itemId = item?.product?.id ?? item?.id ?? item?.service?.id;
        if (!itemId) return;

        setSendingId(itemId);
        try {
            if (isProduct) {
                await sendExistingProductInCall({
                    channel_id: channelId,
                    recipient_id: recipientId,
                    existing_product_id: Number(itemId),
                });
            } else {
                showToast('success', 'Service sending coming soon');
                setSendingId(null);
                return;
            }
            showToast('success', 'Sent to buyer');
            onClose();
        } catch (error: any) {
            showToast('error', error?.response?.data?.message || 'Failed to send');
        } finally {
            setSendingId(null);
        }
    };

    const renderItem = ({ item, index }: { item: any; index: number }) => {
        const itemId = item?.product?.id ?? item?.id ?? item?.service?.id;
        const itemHeight = HEIGHTS[index % HEIGHTS.length];
        const isSending = sendingId === itemId;

        return (
            <View
                style={{
                    width: CARD_WIDTH,
                    marginVertical: 8,
                    marginHorizontal: 8,
                }}
            >
                <ProductCardWithoutCart
                    data={item}
                    onPress={() => !isSending && handleSend(item)}
                    customHeight={itemHeight}
                    width="w-full"
                    showProfile={true}
                    storeInfo={storeInfo as any}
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
        <BottomSheetModal
            visible={visible}
            onClose={onClose}
            snapPoints={['75%']}
            backdropOpacity={0.5}
        >
            <Typography size={20} weight="700" color={Colors.white.dark} style={{ marginBottom: 12 }}>
                Send to buyer
            </Typography>
            <AppTabs
                tabList={tabList}
                selectedTab={activeTab}
                setSelectedTab={setActiveTab}
                contentContainerStyle={{ marginBottom: 12 }}
            />
            {!storeId ? (
                <Typography size={14} color={Colors.gray.medium}>
                    No store found. Set up your store first.
                </Typography>
            ) : isLoading && items.length === 0 ? (
                <View className="py-12 items-center">
                    <ActivityIndicator size="large" color={Colors.primary.darkBlue} />
                </View>
            ) : items.length === 0 ? (
                <Typography size={14} color={Colors.gray.medium}>
                    No {isProduct ? 'products' : 'services'} in your store yet.
                </Typography>
            ) : (
                <FlatList
                    data={items}
                    renderItem={renderItem}
                    keyExtractor={(item) => String(item?.product?.id ?? item?.id ?? item?.service?.id ?? Math.random())}
                    numColumns={2}
                    columnWrapperStyle={{ justifyContent: 'flex-start' }}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 24 }}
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
        </BottomSheetModal>
    );
};

export default SendExistingProductSheet;

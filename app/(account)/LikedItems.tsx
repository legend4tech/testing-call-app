import AppButton from '@/components/buttons/AppButton';
import BackButton from '@/components/buttons/BackButton';
import Typography from '@/components/formatting/Typography';
import AppTabs from '@/components/ui/AppTabs';
import { BottomSheetModal } from '@/components/ui/CustomBottomSheet';

import ProductCardWithoutCart from '@/components/ui/homeModules/ProductCardWithoutCart';
import MainSearchBar from '@/components/ui/MainSearchBar';
import { SwipeableTabs } from '@/components/ui/SwipeableTabs';
import TopHeader from '@/components/ui/TopHeader';
import Wrapper from '@/components/ui/Wrapper';
import { Colors } from '@/constants/Colors';
import useCheckLikeStatus from '@/hooks/products/useCheckLikeStatus';
import useGetLikedProducts from '@/hooks/products/useGetLikedProducts';
import useLikeProduct from '@/hooks/products/useLikeProduct';
import { extractProductId } from '@/utils/productUtils';
import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Dimensions, FlatList, Pressable, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Circle from "../../assets/svgs/circle.svg";
import Filter from "../../assets/svgs/filter.svg";
import Box from "../../assets/svgs/Group.svg";
import Hand from "../../assets/svgs/hand.svg";
import Info from "../../assets/svgs/info-circle.svg";
import LikedEmpty from "../../assets/svgs/likeEmptySate.svg";
import Love from "../../assets/svgs/love.svg";
const item = [
    { label: "All" },
    { label: "Trending" },
    { label: "Property" },
    { label: "Phones & Tablets" },
    { label: "Electronics" },
    { label: "Home Appliances" },
    { label: "Health & Beauty" },
    { label: "Fashion" },
    { label: "Sports, Arts & Outdoors" },
    { label: "Jobs" },

]
const tabList = [
    { label: "All", value: 1, },
    // { label: "Food", value: 2, },
    // { label: "Personal care", value: 3, },
    // { label: "Phone", value: 4, },
];

const tabs = [
    { id: 1, label: "All", key: "All" },
    // { id: 2, label: "Food", key: "Food" },
    // { id: 3, label: "Personal", key: "Personal" },
    // { id: 4, label: "Phone", key: "Phone" },
]
const LikedItems = () => {
    const [searchText, setSearchText] = useState("")
    const [visible, setVisible] = useState(false)
    const {data, fetchNextPage, hasNextPage, isFetchingNextPage} = useGetLikedProducts()
    const [filerVisible, setFilterVisible] = useState(false)
    const [value, setValue] = useState("")
    const [active, setActive] = useState(1)

    // Like/unlike product functionality
    const { mutate: likeProduct } = useLikeProduct();
    const handleLikeProduct = useCallback((id: string) => {
        likeProduct(id);
        // The useLikeProduct hook already handles invalidation and refetching
        // No need to duplicate it here - removing duplicate invalidation fixes unlike not updating the list
    }, [likeProduct]);
    
    // Check if data is empty - safely handle undefined
    const products = useMemo(() => {
        return (data?.products && Array.isArray(data.products)) ? data.products : [];
    }, [data?.products]);
    
    const hasData = products.length > 0
    
    // Handle load more when scrolling to bottom
    const handleLoadMore = useCallback(() => {
        if (hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
        }
    }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

    const insets = useSafeAreaInsets();
    const { height } = Dimensions.get("window")

    const translateY = useSharedValue(-30);
    const translateX = useSharedValue(-15);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [
            { translateX: translateX.value },
            { translateY: translateY.value },
        ],
    }));

    const handleSelect = function (item: string): void {
        setValue(item)
    }
  
    // Memoized Product Item Component with like functionality
    const ProductItem = React.memo(({ item, index, onLikeProduct }: { item: any; index: number; onLikeProduct?: (id: string) => void }) => {
        // Use consistent ID extraction utility
        const productId = extractProductId(item);
        const { data: likedStatus } = useCheckLikeStatus(productId);
  
        const handleLike = useCallback(() => {
            if (onLikeProduct && productId) {
                onLikeProduct(productId);
            }
        }, [onLikeProduct, productId]);
        
        const handlePress = useCallback(() => {
            if (!productId) return;
            router.push({
                pathname: '/(call)/VendorProfileProductView',
                params: { 
                    id: productId,
                    product: JSON.stringify(item)
                }
            });
        }, [productId, item]);
 
        // Don't render if no valid product ID
        if (!productId) {
            return null;
        }

        return (
            <View style={{ width: (Dimensions.get('window').width - 48) / 2, marginVertical: 8, marginHorizontal: 8 }}>
                <ProductCardWithoutCart
                    likedStatus={(likedStatus as any)?.data?.is_liked}
                    onLikeProduct={handleLike}
                    onPress={handlePress}
                    data={item}
                    index={index}
                    width={"w-full"}
                />
            </View>
        );
    }, (prevProps, nextProps) => {
        // Use consistent ID extraction for comparison
        const prevProductId = extractProductId(prevProps.item);
        const nextProductId = extractProductId(nextProps.item);
        
        return prevProductId === nextProductId &&
               prevProps.index === nextProps.index &&
               prevProps.onLikeProduct === nextProps.onLikeProduct;
    });
    
    ProductItem.displayName = "ProductItem";
    
    const renderTabScene = useCallback((tabId: number) => {
        switch (tabId) {
            case 1:
                return (
                    <FlatList 
                        data={products}
                        numColumns={2}
                        keyExtractor={(item: any, index: number) => {
                            const productId = extractProductId(item);
                            return productId || `product-${index}`;
                        }}
                        contentContainerStyle={{ 
                            flexGrow: 1, 
                            paddingBottom: 300,
                            paddingHorizontal: 8,
                        }}
                        columnWrapperStyle={{
                            justifyContent: 'space-between',
                            alignItems: 'flex-start',
                        }}
                        onEndReached={handleLoadMore}
                        onEndReachedThreshold={0.5}
                        ListFooterComponent={
                            isFetchingNextPage ? (
                                <View style={{ paddingVertical: 20, alignItems: 'center', width: '100%' }}>
                                    <ActivityIndicator size="small" color={Colors.white.main} />
                                </View>
                            ) : null
                        }
                        ListEmptyComponent={
                            <View style={{ flex: 1, marginBottom: 100, paddingHorizontal: 16, justifyContent: 'center', alignItems: 'center', gap: 12 }}>
                                <LikedEmpty />
                                <View className='items-center justify-center'>
                                    <Typography size={16} >You have no products here, browse products, </Typography>
                                <Typography size={16} >like them to see them here.</Typography>
                                </View>
                            </View>
                        }
                        renderItem={({ item, index }: any) => (
                            <ProductItem 
                                item={item} 
                                    index={index}
                                onLikeProduct={handleLikeProduct}
                                />
                        )}
                    />
                );
            case 2:
                return (
                    <View className="mt-4 justify-center items-center flex-1">
                        <View><Typography >No Food products yet</Typography></View>
                    </View>
                );
            case 3:
                return (
                    <View className="mt-4 justify-center items-center flex-1">
                        <View><Typography >No Personal care products yet</Typography></View>
                    </View>
                );
            case 4:
                return (
                    <View className="mt-4 justify-center items-center flex-1">
                        <View><Typography >No Phone products yet</Typography></View>
                    </View>
                );

            default:
                return null;
        }
    }, [products, handleLikeProduct, handleLoadMore, isFetchingNextPage, ProductItem]);
    return (
        <Wrapper useBottomSafeArea={false} paddingH={0}>
            <View className='flex-row justify-between items-center mb-1 px-4' >

                <TopHeader title='Liked items' otherStyle={{ paddingHorizontal: 0 }} />
                <View className='flex-row gap-x-9 items-center'>
                    <Pressable onPress={() => setVisible((prev) => (!prev))}>

                        <Info />
                    </Pressable>
                    <Pressable onPress={() => setFilterVisible(true)}>

                        <Filter />
                    </Pressable>

                </View>
            </View>
            <View className='py-2 px-4'>
                <MainSearchBar onSearch={setSearchText} placeholder='Search' searchable={true} value={searchText} />
            </View>
            {/* <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1, paddingBottom: 200, }} stickyHeaderIndices={[0]}>
                <View className='py-2 px-4'>
                    <MainSearchBar onSearch={setSearchText} placeholder='Search' searchable={true} value={searchText} />
                </View>
                <View className="pt-3">

                    <AppTabs tabList={tabList} selectedTab={selectedTab} setSelectedTab={setSelectedTab} />
                </View>
                <View className='px-4'>


                    <View className="flex-row w-full mt-6 " style={{ columnGap: 17 }}>
                        <View className="flex-1">
                            {leftColumn.map((item, idx) => (
                                <ProductCardWithoutCart
                                    onPress={() => router.push('/(call)/VendorProfileProductView')}
                                    key={idx}
                                    data={item}
                                    index={item.index}
                                    width={"w-full"}

                                />
                            ))}
                        </View>
                        <View className="flex-1">
                            {rightColumn.map((item, idx) => (
                                <ProductCardWithoutCart
                                    onPress={() => router.push('/(call)/VendorProfileProductView')}
                                    key={idx}
                                    data={item}
                                    index={item.index}
                                    width={"w-full"}

                                />
                            ))}
                        </View>
                    </View>
                </View>

            </ScrollView> */}
            <View className="px-0" style={{ flexGrow: 1 }}>
                {hasData ? (
                    <SwipeableTabs
                        tabs={tabs}
                        activeTab={active}  // 🔥 control TabView
                        onTabChange={(tabId) => setActive(tabId)} // 🔥 sync state
                        customTab={
                            <View className='pb-2'>

                                <AppTabs tabList={tabList} selectedTab={active} contentContainerStyle={{ paddingHorizontal: 6 }} setSelectedTab={(val) => setActive(val)} />
                            </View>

                        }
                        tabStyle={true}
                        renderScene={renderTabScene}

                        tabBarStyle="0"
                        sceneContainerStyle={{
                            paddingHorizontal: 0, paddingBottom: 0,
                            marginBottom: 0
                        }}
                        activeColor={Colors.white.mediumLight}
                        inactiveColor="#8F8F8F"
                        indicatorColor="#ECECEC"
                        getTabHeight={(tabId: number) => {
                            switch (tabId) {
                                case 1:
                                case 2:
                                    return height;
                                default:
                                    return 280;
                            }
                        }}
                        defaultHeight={height}
                    />
                ) : (
                    <View style={{ flex: 1, marginBottom: 100, paddingHorizontal: 16, justifyContent: 'center', alignItems: 'center', gap: 12 }}>
                        <LikedEmpty />
                        <View className='items-center justify-center'>
                            <Typography size={16} >You have no products here, browse products, </Typography>
                            <Typography size={16} >like them to see them here.</Typography>
                        </View>
                    </View>
                )}
            </View>
            <BottomSheetModal snapPoints={["50%"]} visible={visible} onClose={() => setVisible((prev) => (!prev))}>
                <Typography size={20} weight='700' color={Colors.white.medium}>About liked products</Typography>
                <View className='items-center justify-center mt-40 relative'>
                    <Animated.View
                        style={[animatedStyle, { position: "absolute", top: -40, left: "38%" }]}
                    >
                        <Love />
                    </Animated.View>
                    <View className='absolute bottom-16 right-[35%]'>
                        <Circle />
                    </View>
                    <View className='absolute bottom-0 z-40 right-[45%]'>
                        <Hand />
                    </View>
                    <Box />
                </View>
                <Typography style={{ marginTop: 22 }} size={16} weight='600'>This page is a collection of all the products or services you liked from your favourite vendors. Save them here until you are ready to order them</Typography>
            </BottomSheetModal>
            <BottomSheetModal header={<View className='items-center flex-row gap-x-3 '>
                <BackButton />
                <Typography size={20} weight='700' color={Colors.white.medium2}>Filter by category</Typography>
            </View>} footer={<View className='flex-row items-center gap-x-3 '><AppButton title="Discard" disabled style={{ flex: 1 }} /> <AppButton title="save" style={{ flex: 1 }} /></View>} scrollable={true} visible={filerVisible} snapPoints={["60%"]} onClose={() => setFilterVisible(false)}>
                <View className='pb-[200px]'>



                    {item.map((val) => {
                        const isSelected = value === val.label;
                        return (

                            <Pressable onPress={() => handleSelect(val.label)} key={val.label} className="flex-row  items-center justify-between mb-9">
                                <Typography size={18} weight="400" style={{ color: "#DADADA" }} color='#B5B5B5'> {val.label} </Typography>
                                <View className={`h-6 w-6 rounded-[4px] mr-3 items-center justify-center ${isSelected ? "bg-[#0B5297]" : "border border-[#292929]"}`} >
                                    {isSelected && <MaterialIcons name="done" size={16} color="white" />}
                                </View>
                            </Pressable>
                        );
                    })}
                </View>
            </BottomSheetModal>
            <View className='absolute right-5 left-5' style={{ bottom: insets.bottom }}>

                <AppButton title="Go to cart" disabled={true} />
            </View>
        </Wrapper>
    )
}

export default LikedItems

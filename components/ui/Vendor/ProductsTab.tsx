import ProductEmpty from '@/assets/svgs/productempty.svg';
import AppButton from '@/components/buttons/AppButton';
import Typography from '@/components/formatting/Typography';
import { SearchIcon } from '@/components/icons/SearchIcon';
import AppTabs from '@/components/ui/AppTabs';
import MainSearchBar from '@/components/ui/MainSearchBar';
import NetworkError from '@/components/ui/NetworkError';
import ProductCardSkeleton from '@/components/ui/skeletonLoaders/ProductCardSkeleton';
import { Colors } from '@/constants/Colors';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Dimensions, FlatList, Text, View } from 'react-native';

import ProductCardWithoutCart from '@/components/ui/homeModules/ProductCardWithoutCart';
import useCheckLikeStatus from '@/hooks/products/useCheckLikeStatus';
import MasonryList from '@react-native-seoul/masonry-list';
import { TabSkeletonLoader } from '../skeletonLoaders/TabSkeletonLoader';

interface ProductsTabProps {
  // Data
  products?: any[];
  categories?: any[];
  
  // Loading & Error states
  isPending?: boolean;
  isFetching?: boolean;
  hasNextPage?: boolean;
  isOffline?: boolean;
  shouldShowError?: boolean;
  displayError?: any;
  
  // Callbacks
  onLikeProduct?: (id: string) => void;
  onRefetch?: () => void;
  onInviteVendor?: () => void;
  navigate?: any;
  storeInfo?: any;
  
  // Features
  showSearchBar?: boolean;
  showCategoryTabs?: boolean;
  showInviteButton?: boolean;
  useMasonryList?: boolean; // Use MasonryList for KeywordDetails, FlatList for UsersProfile
  
  // Styling
  emptyStateMarginTop?: number;
  contentContainerStyle?: any;
  
  // For ScrollableTabView compatibility
  forwardRef?: React.Ref<any>;
}

const ProductsTab: React.FC<ProductsTabProps> = ({
  products = [],
  categories = [],
  isPending = false,
  isFetching = false,
  hasNextPage = false,
  isOffline = false,
  shouldShowError = false,
  displayError = null,
  onLikeProduct,
  onRefetch,
  onInviteVendor,
  navigate,
  storeInfo,
  showSearchBar = false,
  showCategoryTabs = true,
  showInviteButton = true,
  useMasonryList = false,
  emptyStateMarginTop = 100,
  contentContainerStyle,
  forwardRef,
}) => {
  const [searchText, setSearchText] = useState("");
  const [selectedTab, setSelectedTab] = useState(1);
  const flatListRef = useRef<FlatList>(null);
  
  // Animation for search bar
  const [searchBarVisible, setSearchBarVisible] = useState(showSearchBar);
  const searchBarOpacity = useRef(new Animated.Value(showSearchBar ? 1 : 0)).current;
  const searchBarTranslateY = useRef(new Animated.Value(showSearchBar ? 0 : -20)).current;

  useEffect(() => {
    if (showSearchBar) {
      Animated.parallel([
        Animated.timing(searchBarOpacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(searchBarTranslateY, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
      setSearchBarVisible(true);
    } else {
      Animated.parallel([
        Animated.timing(searchBarOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(searchBarTranslateY, {
          toValue: -20,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(() => setSearchBarVisible(false));
    }
  }, [showSearchBar]);

  // Filter products based on selected tab and search text
  const filteredProducts = useMemo(() => {
    if (!Array.isArray(products) || products.length === 0) {
      return [];
    }

    let filtered = products;

    // Filter by category (tab selection)
    if (selectedTab !== 1) {
      filtered = filtered.filter((product: any) =>
        product?.product?.category_id === selectedTab
      );
    }

    // Filter by search text
    if (searchText?.trim()) {
      const searchLower = searchText.toLowerCase().trim();
      filtered = filtered.filter((product: any) => {
        const name = product?.product?.name?.toLowerCase() || '';
        const description = product?.product?.description?.toLowerCase() || '';
        return name.includes(searchLower) || description.includes(searchLower);
      });
    }

    return filtered;
  }, [products, selectedTab, searchText]);

  const renderSkeletonLoader = () => {
    const skeletonHeight = 173;
    const skeletonItems = Array.from({ length: 4 }, (_, i) => i);
    const leftColumn = skeletonItems.filter((_, index) => index % 2 === 0);
    const rightColumn = skeletonItems.filter((_, index) => index % 2 === 1);

    return (
      <View style={{ flexDirection: 'row', paddingHorizontal: 8 }}>
        <View style={{ flex: 1, marginRight: 8 }}>
          {leftColumn?.map((index) => (
            <View key={`left-${index}`} style={{ marginVertical: 8 }}>
              <ProductCardSkeleton
                width="w-full"
                customHeight={skeletonHeight}
                index={index}
                showProfile={true}
              />
            </View>
          ))}
        </View>
        <View style={{ flex: 1, marginLeft: 8 }}>
          {rightColumn.map((index) => (
            <View key={`right-${index}`} style={{ marginVertical: 8 }}>
              <ProductCardSkeleton
                width="w-full"
                customHeight={skeletonHeight}
                index={index}
                showProfile={true}
              />
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderTabSkeletonLoader = () => (
    <View style={{ flexDirection: 'row', paddingHorizontal: 8, alignItems: "center" }}>
      <View style={{ marginRight: 16, backgroundColor: "#1C1C1C", borderRadius: 300, paddingHorizontal: 10, paddingVertical: 8 }}>
        <View className="flex-row gap-x-4" style={{ paddingHorizontal: 12, justifyContent: 'center', alignItems: 'center' }}>
          <Typography style={{ fontSize: 14, fontWeight: "500", color: Colors.gray.medium2, textTransform: "capitalize" }}>
            All
          </Typography>
        </View>
      </View>
      {[...Array(3)].map((_, index) => (
        <View key={index}>
          <TabSkeletonLoader />
        </View>
      ))}
    </View>
  );

  const stableCategories = useMemo(() => categories || [], [categories]);

  return (
    <View
      style={{ flex: 1 }}
      onStartShouldSetResponder={() => false}
      onMoveShouldSetResponder={() => false}
    >
      <View className={searchBarVisible ? "my-4" : "mb-4"} style={searchBarVisible ? {} : { marginTop: 0 }}>
        {searchBarVisible && (
          <Animated.View
            style={{
              opacity: searchBarOpacity,
              transform: [{ translateY: searchBarTranslateY }],
            }}
          >
            <View className="px-4 pb-4">
              <MainSearchBar
                onSearch={setSearchText}
                sufixElement={<SearchIcon />}
                placeholder='Search products'
                searchable={true}
                value={searchText}
              />
            </View>
          </Animated.View>
        )}
        {isPending && !isOffline && !categories ? renderTabSkeletonLoader() : (
          showCategoryTabs && (
            <View className="">
              <AppTabs
                tabList={useMemo(
                  () => {
                    const tabs = stableCategories.length > 0
                      ? [{ label: "All", value: 1 }]
                      : [];
                    return [
                      ...tabs,
                      ...(stableCategories.map((item: any) => ({
                        label: item?.category?.name,
                        value: item?.category?.id,
                        image: item?.category?.image,
                      }))),
                    ];
                  },
                  [stableCategories]
                )}
                selectedTab={selectedTab}
                setSelectedTab={setSelectedTab}
              />
            </View>
          )
        )}
      </View>

      {useMasonryList ? (
        <MasonryList
          nestedScrollEnabled={true}
          scrollEnabled={false}
          containerStyle={{ flex: 1 }}
          data={filteredProducts}
          keyExtractor={(item, index) => item?.product?.id || item?.id || index.toString()}
          showsVerticalScrollIndicator={false}
          numColumns={2}
          renderItem={({ item, i }: { item: any; i: number }) => {
            const ProductItem = React.memo(({ item, onLikeProduct, navigate }: any) => {
              const productId = item?.product?.id || item?.id || item?.product_id;
              const { data: likedStatus } = useCheckLikeStatus(productId);
              
              const handleLike = useCallback(() => {
                if (onLikeProduct && productId) {
                  onLikeProduct(productId);
                }
              }, [onLikeProduct, productId]);

              const storeName = item?.store?.name || 
                               item?.product?.store?.name || 
                               item?.store_name || 
                               item?.product?.store_name ||
                               item?.storeName ||
                               '';

              const handlePress = useCallback(() => {
                navigate?.({
                  pathname: "/(call)/VendorProfileProductView",
                  params: { 
                    id: productId, 
                    product: JSON.stringify(item), 
                    storeName: storeName 
                  }
                });
              }, [navigate, item, productId, storeName]);

              return (
                <View style={{ marginVertical: 8, marginHorizontal: 8 }}>
                  <ProductCardWithoutCart
                    width={"w-full"}
                    onPress={handlePress}
                    data={item}
                    likedStatus={likedStatus?.data?.is_liked}
                    onLikeProduct={handleLike}
                    index={i}
                  />
                </View>
              );
            });

            return (
              <ProductItem
                item={item}
                onLikeProduct={onLikeProduct}
                navigate={navigate}
              />
            );
          }}
          ListEmptyComponent={
            shouldShowError && isPending === false && displayError ? (
              <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32, paddingVertical: 40 }}>
                <NetworkError
                  error={displayError}
                  onRetry={() => {
                    if (isOffline) {
                      onRefetch?.();
                    } else {
                      onRefetch?.();
                    }
                  }}
                  compact={false}
                />
              </View>
            ) : isPending && !isOffline ? (
              renderSkeletonLoader()
            ) : (
              <View style={{ alignItems: 'center', marginTop: emptyStateMarginTop, gap: 12 }}>
                <ProductEmpty />
                <View style={{ alignItems: 'center', gap: 4 }}>
                  <Typography size={16}>No products yet. Check back soon or </Typography>
                  <Typography size={16}>invite a vendor. </Typography>
                </View>
                {showInviteButton && (
                  <AppButton 
                    title="Invite vendor" 
                    style={{ width: 160 }} 
                    handlePress={onInviteVendor}
                  />
                )}
              </View>
            )
          }
          contentContainerStyle={[
            {
              paddingBottom: 100,
            },
            contentContainerStyle,
          ]}
        />
      ) : (
        <FlatList
          ref={flatListRef}
          nestedScrollEnabled={true}
          scrollEnabled={false}
          data={filteredProducts}
          keyExtractor={(item: any) => item?.product?.id || item?.id}
          showsVerticalScrollIndicator={false}
          numColumns={2}
          removeClippedSubviews={false}
          style={{ flex: 1 }}
          refreshControl={undefined}
          renderItem={({ item, index }: any) => {
            const ProductItem = React.memo(({ item, index, onLikeProduct, storeInfo, navigate }: any) => {
              const productId = item?.product?.id || item?.id || item?.product_id;
              const { data: likedStatus } = useCheckLikeStatus(productId);
              const heights = [173, 220, 190, 250, 200];
              const itemHeight = heights[index % heights.length];
              
              const handleLike = useCallback(() => {
                if (onLikeProduct && productId) {
                  onLikeProduct(productId);
                }
              }, [onLikeProduct, productId]);

              const handlePress = useCallback(() => {
                navigate?.({
                  pathname: "/(call)/VendorProfileProductView",
                  params: { 
                    id: productId, 
                    product: JSON.stringify(item), 
                    storeName: storeInfo?.name || item?.store?.name || item?.store_name || ''
                  }
                });
              }, [navigate, item, productId, storeInfo?.name]);

              return (
                <View style={{ width: (Dimensions.get('window').width - 48) / 2, marginVertical: 8, marginHorizontal: 8 }}>
                  <ProductCardWithoutCart
                    width="w-full"
                    customHeight={itemHeight}
                    likedStatus={likedStatus?.data?.is_liked}
                    onLikeProduct={handleLike}
                    onPress={handlePress}
                    data={item}
                    storeInfo={storeInfo}
                    index={index}
                  />
                </View>
              );
            });

            return (
              <ProductItem
                item={item}
                index={index}
                onLikeProduct={onLikeProduct}
                storeInfo={storeInfo}
                navigate={navigate}
              />
            );
          }}
          ListFooterComponent={isFetching && hasNextPage ? (
            <View style={{ alignItems: "center", justifyContent: "center", paddingHorizontal: 8, marginTop: 12 }}>
              <ActivityIndicator size="small" color={Colors.white.main} />
            </View>
          ) : null}
          ListEmptyComponent={
            shouldShowError && isPending === false && displayError ? (
              <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32, paddingVertical: 40 }}>
                <NetworkError
                  error={displayError}
                  onRetry={() => {
                    if (isOffline) {
                      onRefetch?.();
                    } else {
                      onRefetch?.();
                    }
                  }}
                  compact={false}
                />
              </View>
            ) : isPending && !isOffline ? (
              renderSkeletonLoader()
            ) : (
              <View style={{ alignItems: 'center', marginTop: emptyStateMarginTop, paddingHorizontal: 32 }}>
                {searchText?.trim() || selectedTab !== 1 ? (
                  <Text style={{ color: Colors.gray.medium, fontSize: 16, textAlign: 'center' }}>
                    {searchText?.trim()
                      ? `No products found for "${searchText}"`
                      : 'No products in this category'}
                  </Text>
                ) : (
                  <View style={{ alignItems: 'center', gap: 12 }}>
                    <ProductEmpty />
                    <View style={{ alignItems: 'center', gap: 4 }}>
                      <Typography size={16}>No products yet. Check back soon or </Typography>
                      <Typography size={16}>invite a vendor. </Typography>
                    </View>
                    {showInviteButton && (
                      <AppButton 
                        title="Invite vendor" 
                        style={{ width: 160 }} 
                        height={48}
                        handlePress={onInviteVendor}
                      />
                    )}
                  </View>
                )}
              </View>
            )
          }
          contentContainerStyle={[
            {
              flexGrow: 1,
              paddingBottom: 100,
            },
            contentContainerStyle,
          ]}
          onEndReachedThreshold={0.5}
        />
      )}
    </View>
  );
};

export default React.memo(React.forwardRef<any, ProductsTabProps>((props, ref) => (
  <ProductsTab {...props} forwardRef={ref} />
)));


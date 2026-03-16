import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
  FlatList,
  Text,
  View,
  Animated,
  useWindowDimensions,
} from "react-native";
import { Colors } from "@/constants/Colors";
import Typography from "@/components/formatting/Typography";
import AppButton from "@/components/buttons/AppButton";
import ServicesEmpty from "@/assets/svgs/serviceEmpty.svg";
import NetworkError from "@/components/ui/NetworkError";
import MainSearchBar from "@/components/ui/MainSearchBar";
import { SearchIcon } from "@/components/icons/SearchIcon";
import AppTabs from "@/components/ui/AppTabs";
import { SwipeableTabs } from "@/components/ui/SwipeableTabs";
import ProductCardSkeleton from "@/components/ui/skeletonLoaders/ProductCardSkeleton";
import { TabSkeletonLoader } from "@/components/ui/skeletonLoaders/TabSkeletonLoader";
import ProductCardWithoutCart from "@/components/ui/homeModules/ProductCardWithoutCart";
import MasonryList from "@react-native-seoul/masonry-list";

interface ServicesTabProps {
  // Data
  services?: any[];
  serviceCategories?: any[];

  // Loading & Error states
  isPending?: boolean;
  isFetching?: boolean;
  isFetchingNextPage?: boolean;
  hasNextPage?: boolean;
  isOffline?: boolean;
  shouldShowError?: boolean;
  displayError?: any;

  // Callbacks
  onRefetch?: () => void;
  onInviteVendor?: () => void;
  navigate?: any;
  storeInfo?: any;

  // Features
  showSearchBar?: boolean;
  searchText?: string; // Search text from parent (for API search)
  onSearchTextChange?: (text: string) => void; // Callback to update search text in parent
  showCategoryTabs?: boolean;
  showInviteButton?: boolean;
  useMasonryList?: boolean; // Use MasonryList for KeywordDetails, FlatList for UsersProfile

  // Styling
  emptyStateMarginTop?: number;
  contentContainerStyle?: any;

  // For ScrollableTabView compatibility
  forwardRef?: React.Ref<any>;
}

const ServicesTab: React.FC<ServicesTabProps> = ({
  services = [],
  serviceCategories = [],
  isPending = false,
  isFetching = false,
  isFetchingNextPage = false,
  hasNextPage = false,
  isOffline = false,
  shouldShowError = false,
  displayError = null,
  onRefetch,
  onInviteVendor,
  navigate,
  storeInfo,
  showSearchBar = false,
  searchText: externalSearchText,
  onSearchTextChange,
  showCategoryTabs = true,
  showInviteButton = true,
  useMasonryList = false,
  emptyStateMarginTop = 100,
  contentContainerStyle,
  forwardRef,
}) => {
  // Use external searchText if provided, otherwise use internal state
  const [internalSearchText, setInternalSearchText] = useState("");
  const searchText =
    externalSearchText !== undefined ? externalSearchText : internalSearchText;
  const setSearchText = onSearchTextChange || setInternalSearchText;

  const [selectedTab, setSelectedTab] = useState(1);
  const flatListRef = useRef<FlatList>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const { width: screenWidth } = useWindowDimensions();
  const productCardWidth = (screenWidth - 48) / 2;

  // Animation for search bar
  const [searchBarVisible, setSearchBarVisible] = useState(showSearchBar);
  const searchBarOpacity = useRef(
    new Animated.Value(showSearchBar ? 1 : 0)
  ).current;
  const searchBarTranslateY = useRef(
    new Animated.Value(showSearchBar ? 0 : -20)
  ).current;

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

  // Filter services based on selected tab and search text (client-side for services)
  const filteredServices = useMemo(() => {
    if (!Array.isArray(services) || services.length === 0) {
      return [];
    }

    let filtered = services;

    // Filter by category (tab selection)
    if (selectedTab !== 1) {
      filtered = filtered.filter(
        (service: any) => service?.service?.category_id === selectedTab
      );
    }

    // Filter by search text (client-side filtering for services)
    if (searchText?.trim()) {
      const searchLower = searchText.toLowerCase().trim();
      filtered = filtered.filter((service: any) => {
        const name = service?.service?.name?.toLowerCase() || "";
        const description = service?.service?.description?.toLowerCase() || "";
        return name.includes(searchLower) || description.includes(searchLower);
      });
    }

    return filtered;
  }, [services, selectedTab, searchText]);

  const renderSkeletonLoader = () => {
    const skeletonHeight = 173;
    const skeletonItems = Array.from({ length: 4 }, (_, i) => i);
    const leftColumn = skeletonItems.filter((_, index) => index % 2 === 0);
    const rightColumn = skeletonItems.filter((_, index) => index % 2 === 1);

    return (
      <View style={{ flexDirection: "row", paddingHorizontal: 8 }}>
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
    <View
      style={{
        flexDirection: "row",
        paddingHorizontal: 8,
        alignItems: "center",
      }}
    >
      <View
        style={{
          marginRight: 16,
          backgroundColor: "#1C1C1C",
          borderRadius: 300,
          paddingHorizontal: 10,
          paddingVertical: 8,
        }}
      >
        <View
          className="flex-row gap-x-4"
          style={{
            paddingHorizontal: 12,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Typography
            style={{
              fontSize: 14,
              fontWeight: "500",
              color: Colors.gray.medium2,
              textTransform: "capitalize",
            }}
          >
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

  const stableServiceCategories = useMemo(
    () => serviceCategories || [],
    [serviceCategories]
  );

  // Memoize tab list to prevent conditional hook call
  const tabListMemo = useMemo(() => {
    const tabs =
      stableServiceCategories.length > 0
        ? [{ label: "All", value: 1 }]
        : [];
    return [
      ...tabs,
      ...stableServiceCategories.map((item: any) => ({
        label: item?.category?.name,
        value: item?.category?.id,
        image: item?.category?.image,
      })),
    ];
  }, [stableServiceCategories]);

  const swipeableTabs = useMemo(
    () =>
      tabListMemo.map((t: any) => ({
        id: t.value,
        label: t.label,
        key: t.value === 1 ? "all" : `cat-${t.value}`,
      })),
    [tabListMemo]
  );

  const renderServiceItem = useCallback(
    ({ item, i }: { item: any; i: number }) => {
      const itemId =
        item?.service?.id || item?.product?.id || item?.id || item?.product_id;
      const storeName =
        item?.store?.name ||
        item?.product?.store?.name ||
        item?.store_name ||
        item?.product?.store_name ||
        item?.storeName ||
        "";

      return (
        <View style={{ marginVertical: 8, marginHorizontal: 8 }}>
          <ProductCardWithoutCart
            width={"w-full"}
            type="service"
            onPress={() =>
              navigate?.({
                pathname: "/(call)/VendorProfileProductView",
                params: {
                  id: itemId,
                  product: JSON.stringify(item),
                  storeName: storeName,
                },
              })
            }
            key={i}
            data={item}
            index={i}
            storeInfo={storeInfo}
            customHeight={173}
          />
        </View>
      );
    },
    [navigate, storeInfo]
  );

  const emptyComponent =
    shouldShowError && isPending === false && displayError ? (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          paddingHorizontal: 32,
          paddingVertical: 40,
        }}
      >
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
      <View
        style={{
          alignItems: "center",
          marginTop: emptyStateMarginTop,
          paddingHorizontal: 32,
        }}
      >
        {searchText?.trim() || selectedTab !== 1 ? (
          <Text
            style={{
              color: Colors.gray.medium,
              fontSize: 16,
              textAlign: "center",
            }}
          >
            {searchText?.trim()
              ? `No services found for "${searchText}"`
              : "No services in this category"}
          </Text>
        ) : (
          <View style={{ alignItems: "center", gap: 12 }}>
            <ServicesEmpty />
            <View style={{ alignItems: "center", gap: 4 }}>
              <Typography color={Colors.white.main} size={16}>
                No services yet. Check back soon{showInviteButton ? " or" : ""}
              </Typography>
              {showInviteButton && (
                <Typography color={Colors.white.main} size={16}>
                  invite a vendor.
                </Typography>
              )}
            </View>
            {showInviteButton && (
              <AppButton
                title="Invite Vendor"
                style={{ width: 160 }}
                handlePress={onInviteVendor}
              />
            )}
          </View>
        )}
      </View>
    );

  if (useMasonryList) {
    return (
      <View style={{ flex: 1 }}>
        <MasonryList
          nestedScrollEnabled={true}
          scrollEnabled={false}
          containerStyle={{ flex: 1 }}
          data={filteredServices}
          keyExtractor={(item, index) =>
            item?.service?.id || item?.id || `service-${index}`
          }
          showsVerticalScrollIndicator={false}
          numColumns={2}
          renderItem={renderServiceItem}
          ListEmptyComponent={emptyComponent}
          contentContainerStyle={[
            {
              paddingBottom: 100,
            },
            contentContainerStyle,
          ]}
        />
      </View>
    );
  }

  return (
    <View
      style={{ flex: 1 }}
      onStartShouldSetResponder={() => false}
      onMoveShouldSetResponder={() => false}
    >
      <View className="my-2">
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
                placeholder="Search services"
                searchable={true}
                value={searchText}
              />
            </View>
          </Animated.View>
        )}
        {isPending && !isOffline && !serviceCategories
          ? renderTabSkeletonLoader()
          : showCategoryTabs && swipeableTabs.length > 0 ? (
              <SwipeableTabs
                tabs={swipeableTabs}
                activeTab={selectedTab}
                onTabChange={(tabId) => setSelectedTab(tabId)}
                marginTop="mt-0"
                customTab={
                  <View className="pb-1 w-full">
                    <AppTabs
                      contentContainerStyle={{ paddingHorizontal: 12 }}
                      tabList={tabListMemo}
                      selectedTab={selectedTab}
                      setSelectedTab={setSelectedTab}
                    />
                  </View>
                }
                tabStyle={true}
                showSeeMore={false}
                renderScene={(tabId) => {
                  const servicesForTab =
                    !Array.isArray(services) || services.length === 0
                      ? []
                      : tabId === 1
                        ? services
                        : services.filter(
                            (service: any) =>
                              service?.service?.category_id === tabId
                          );
                  const filteredBySearch = searchText?.trim()
                    ? servicesForTab.filter((service: any) => {
                        const searchLower = searchText.toLowerCase().trim();
                        const name =
                          service?.service?.name?.toLowerCase() || "";
                        const description =
                          service?.service?.description?.toLowerCase() || "";
                        return (
                          name.includes(searchLower) ||
                          description.includes(searchLower)
                        );
                      })
                    : servicesForTab;
                  return (
                    <View style={{ paddingHorizontal: 12, flex: 1 }}>
                      <FlatList
                        ref={tabId === selectedTab ? flatListRef : undefined}
                        nestedScrollEnabled={true}
                        scrollEnabled={false}
                        data={filteredBySearch}
                        keyExtractor={(item: any) =>
                          item?.service?.id || item?.id
                        }
                        showsVerticalScrollIndicator={false}
                        numColumns={2}
                        removeClippedSubviews={false}
                        initialNumToRender={12}
                        maxToRenderPerBatch={10}
                        windowSize={5}
                        style={{ flex: 1 }}
                        refreshControl={undefined}
                        renderItem={({ item, index }: any) => (
                          <View
                            style={{
                              width: productCardWidth,
                              marginVertical: 8,
                              marginHorizontal: 8,
                            }}
                          >
                            <ProductCardWithoutCart
                              width="w-full"
                              type="service"
                              data={item}
                              index={index}
                              storeInfo={storeInfo}
                              customHeight={173}
                            />
                          </View>
                        )}
                        ListFooterComponent={
                          isFetchingNextPage || isLoadingMore ? (
                            <View
                              style={{
                                alignItems: "center",
                                justifyContent: "center",
                                paddingHorizontal: 8,
                                marginTop: 12,
                              }}
                            >
                              <ActivityIndicator
                                size="small"
                                color={Colors.white.main}
                              />
                            </View>
                          ) : null
                        }
                        ListEmptyComponent={emptyComponent}
                        contentContainerStyle={[
                          {
                            flexGrow: 1,
                            paddingBottom: 100,
                          },
                          contentContainerStyle,
                        ]}
                        onEndReachedThreshold={0.5}
                      />
                    </View>
                  );
                }}
                tabBarStyle="0"
                sceneContainerStyle={{
                  paddingHorizontal: 0,
                  paddingBottom: 0,
                  marginBottom: 0,
                  flex: 1,
                }}
                activeColor={Colors.white.mediumLight}
                inactiveColor="#8F8F8F"
                indicatorColor="#ECECEC"
                defaultHeight="100%"
              />
            )
          : null}
      </View>
      {!(showCategoryTabs && swipeableTabs.length > 0) && (
        <View style={{ paddingHorizontal: 12, flex: 1 }}>
          <FlatList
            ref={flatListRef}
            nestedScrollEnabled={true}
            scrollEnabled={false}
            data={filteredServices}
            keyExtractor={(item: any) => item?.service?.id || item?.id}
            showsVerticalScrollIndicator={false}
            numColumns={2}
            removeClippedSubviews={false}
            initialNumToRender={12}
            maxToRenderPerBatch={10}
            windowSize={5}
            style={{ flex: 1 }}
            refreshControl={undefined}
            renderItem={({ item, index }: any) => (
              <View
                style={{
                  width: productCardWidth,
                  marginVertical: 8,
                  marginHorizontal: 8,
                }}
              >
                <ProductCardWithoutCart
                  width="w-full"
                  type="service"
                  data={item}
                  index={index}
                  storeInfo={storeInfo}
                  customHeight={173}
                />
              </View>
            )}
            ListFooterComponent={
              isFetchingNextPage || isLoadingMore ? (
                <View
                  style={{
                    alignItems: "center",
                    justifyContent: "center",
                    paddingHorizontal: 8,
                    marginTop: 12,
                  }}
                >
                  <ActivityIndicator size="small" color={Colors.white.main} />
                </View>
              ) : null
            }
            ListEmptyComponent={emptyComponent}
            contentContainerStyle={[
              {
                flexGrow: 1,
                paddingBottom: 100,
              },
              contentContainerStyle,
            ]}
            onEndReachedThreshold={0.5}
          />
        </View>
      )}
    </View>
  );
};

export default React.memo(
  React.forwardRef<any, ServicesTabProps>((props, ref) => (
    <ServicesTab {...props} forwardRef={ref} />
  ))
);

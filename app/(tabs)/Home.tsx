// React & React Native
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Platform, RefreshControl, View } from "react-native";
import { FlashList } from "@shopify/flash-list";

// Expo
import * as Location from "expo-location";
import { useFocusEffect } from "expo-router";

// Redux
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { setState } from "@/redux/reducers/userSlice";

// React Query
import { useQueryClient } from "@tanstack/react-query";

// Contexts
import { useCall } from "@/contexts/CallContext";

// Hooks
import useGetConversations from "@/hooks/chat/useGetConversations";
import { useCallLogs } from "@/hooks/useCallLogs";
import useGetKeywords from "@/hooks/useGetKeywords";
import useGetStoresNearYou from "@/hooks/useGetStoresNearYou";
import useGetTopVendor from "@/hooks/useGetTopVendor";
import useNewStores from "@/hooks/useNewStores";
import { useSafeNavigation } from "@/hooks/useSafeNavigation";
import useVendorUnder10k from "@/hooks/useVendorUnder10k";
import useGetLikedProducts from "@/hooks/products/useGetLikedProducts";
import useLikeProduct from "@/hooks/products/useLikeProduct";
import useGetTrendingProducts from "@/hooks/products/useGetTrendingProducts";
import useGetFastSellingProducts from "@/hooks/products/useGetFastSellingProducts";
import useGetFlashSalesProducts from "@/hooks/products/useGetFlashSalesProducts";
import useGetBuyAgainProducts from "@/hooks/products/useGetBuyAgainProducts";
import useGetSpotlightVendors from "@/hooks/useGetSpotlightVendors";
import useGetCuratedVendors from "@/hooks/useGetCuratedVendors";
import useGetSimilarVendors from "@/hooks/useGetSimilarVendors";
import useGetSpecialOffersVendors from "@/hooks/useGetSpecialOffersVendors";
import useGetYouMayLikeVendors from "@/hooks/useGetYouMayLikeVendors";
import useGetWallet from "@/hooks/wallet/useGetWallet";

// Components - Bottom Sheets & Modals
import AccountBottomSheet from "@/components/bottomsheet/AccountBottomSheet";
import DefaultSearch from "@/components/HomeSearchAnything/DefaultSearch";
import NotificationModal from "@/components/modals/NotificationModal";

// Components - UI
import Wrapper from "@/components/ui/Wrapper";
import FloatingActionButton from "@/components/ui/homeModules/FloatingActionButton";

// Components - Home Sections
import HeaderSection from "@/components/ui/homeSections/HeaderSection";
import SearchSection from "@/components/ui/homeSections/SearchSection";
import CategoriesSection from "@/components/ui/homeSections/CategoriesSection";
import LocationSection from "@/components/ui/homeSections/LocationSection";
import TabsSection from "@/components/ui/homeSections/TabsSection";
import SectionHeader from "@/components/ui/homeSections/SectionHeader";
import VendorSection from "@/components/ui/homeSections/VendorSection";
import HorizontalProductsSection from "@/components/ui/homeSections/HorizontalProductsSection";
import CategoriesGridSection from "@/components/ui/homeSections/CategoriesGridSection";
import QuickLinksSection from "@/components/ui/homeSections/QuickLinksSection";
import HomeStickyHeader from "@/components/ui/homeSections/HomeStickyHeader";

// Types & Hooks
import { ListItem } from "@/components/ui/homeSections/types";
import { useHomeData } from "@/components/ui/homeSections/useHomeData";

const Home = () => {
	// Redux State
	const { userInfo, longitude, latitude, userAccounts } = useSelector((state: RootState) => state.user);
	const dispatch = useDispatch();

	// Navigation & Query
	const { navigate } = useSafeNavigation();
	const queryClient = useQueryClient();

	// Local State
	const [showAllAccount, setShowAllAccount] = useState(false);
	const [showModal, setShowModal] = useState(false);
	const [active, setActive] = useState(1);
	const [changeAccountNotification, setChangeAccountNotification] = useState(false);
	const [refreshing, setRefreshing] = useState(false);

	// Track if location has been initialized
	const locationInitializedRef = useRef(false);

	// Hooks - Data Fetching
	useGetWallet();
	const { callLogs, refreshLogs } = useCallLogs();

	// Refresh call logs when Home is focused (e.g. after returning from a call)
	useFocusEffect(
		useCallback(() => {
			refreshLogs();
		}, [refreshLogs])
	);
	const { conversations } = useGetConversations();
	const { data: keyWord, isPending: isGettingKeywords } = useGetKeywords();
	const { data: topVendors, isPending: isGettingTopVendors } = useGetTopVendor({
		lat: latitude as number,
		lng: longitude as number,
	});
	const { data: vendorUnder10k, isPending: isGettingVendorUnder10k } = useVendorUnder10k({
		lat: latitude as number,
		lng: longitude as number,
	});
	const { data: vendorNear, isPending: isGettingVendorNear } = useGetStoresNearYou({
		lat: latitude as number,
		lng: longitude as number,
	});
	const { data: newStores, isPending: isGettingNewStores } = useNewStores({
		lat: latitude as number,
		lng: longitude as number,
	});
	const { data: likedProducts, isPending: isGettingLikedProducts } = useGetLikedProducts();
	
	// New Product Sections
	const { data: trendingProducts, isPending: isGettingTrendingProducts } = useGetTrendingProducts({
		lat: latitude as number,
		lng: longitude as number,
	});
	const { data: fastSellingProducts, isPending: isGettingFastSellingProducts } = useGetFastSellingProducts({
		lat: latitude as number,
		lng: longitude as number,
	});
	const { data: flashSalesProducts, isPending: isGettingFlashSalesProducts } = useGetFlashSalesProducts({
		lat: latitude as number,
		lng: longitude as number,
	});
	const { data: buyAgainProducts, isPending: isGettingBuyAgainProducts } = useGetBuyAgainProducts();
	
	// New Vendor Sections
	const { data: spotlightVendors, isPending: isGettingSpotlightVendors } = useGetSpotlightVendors({
		lat: latitude as number,
		lng: longitude as number,
	});
	const { data: curatedVendors, isPending: isGettingCuratedVendors } = useGetCuratedVendors({
		lat: latitude as number,
		lng: longitude as number,
	});
	const { data: similarVendors, isPending: isGettingSimilarVendors } = useGetSimilarVendors({
		lat: latitude as number,
		lng: longitude as number,
		storeId: topVendors?.data?.items?.[0]?.id, // Use first top vendor as reference
	});
	const { data: specialOffersVendors, isPending: isGettingSpecialOffersVendors } = useGetSpecialOffersVendors({
		lat: latitude as number,
		lng: longitude as number,
	});
	const { data: youMayLikeVendors, isPending: isGettingYouMayLikeVendors } = useGetYouMayLikeVendors({
		lat: latitude as number,
		lng: longitude as number,
	});

	// Derived Data
	const keywords = keyWord?.data?.categories.flatMap((item: any) => item.keywords) || [];

	// Debug: People are calling for - available count vs actual vendors
	// useEffect(() => {
	// 	const kw = keyWord?.data?.categories?.flatMap((item: any) => item.keywords) || [];
	// 	if (kw.length > 0) {
	// 		const peopleCallingForData = kw.slice(0, 5);
	// 		// console.log("📊 People are calling for - raw keyWord from API:", JSON.stringify(keyWord?.data, null, 2));
	// 		// console.log("📊 People are calling for - flattened keywords:", JSON.stringify(kw, null, 2));
	// 		console.log("📊 People are calling for - displayed items (first 5):", JSON.stringify(
	// 			peopleCallingForData.map((k: any) => ({
	// 				id: k?.id,
	// 				name: k?.name,
	// 				total_stores: k?.total_stores,
	// 				store_category_id: k?.store_category_id,
	// 			})),
	// 			null,
	// 			2
	// 		));
	// 	}
	// }, [keyWord]);
	const hasMoreCallLogs = callLogs.length > 5;
	const { callActive } = useCall();

	// Like Product Handler
	const { mutate: likeProduct } = useLikeProduct();
	const handleLikeProduct = useCallback(
		(id: string) => {
			likeProduct(id);
		},
		[likeProduct]
	);

	// Location Setup - Only request location if not already set in Redux
	useEffect(() => {
		// Skip if location is already initialized or if we already have coordinates
		if (locationInitializedRef.current || (latitude && longitude)) {
			return;
		}

		const getUserLocation = async () => {
			// Mark as initialized to prevent multiple requests
			locationInitializedRef.current = true;

			try {
				const { status } = await Location.requestForegroundPermissionsAsync();

				if (status === "granted") {
					const location = await Location.getCurrentPositionAsync({});
					dispatch(setState({ key: "latitude", value: location.coords.latitude }));
					dispatch(setState({ key: "longitude", value: location.coords.longitude }));

					// Address fetched but not currently used
					// const fetchedAddress = await Location.reverseGeocodeAsync({
					// 	latitude: location.coords.latitude,
					// 	longitude: location.coords.longitude,
					// });
					// const formattedAddress = `${fetchedAddress[0].name || ""}, ${fetchedAddress[0].city || ""}, ${fetchedAddress[0].region || ""}`;
				} else {
					if (userInfo?.city) {
						try {
							const geocoded = await Location.geocodeAsync(userInfo.city);

							if (geocoded.length > 0) {
								const cityLat = geocoded[0].latitude;
								const cityLng = geocoded[0].longitude;

								dispatch(setState({ key: "latitude", value: cityLat }));
								dispatch(setState({ key: "longitude", value: cityLng }));

								console.log(`Location permission denied. Using city fallback: ${userInfo.city} (${cityLat}, ${cityLng})`);
							} else {
								console.warn(`Could not geocode city: ${userInfo.city}`);
							}
						} catch (geocodeError) {
							console.error("Error geocoding city:", geocodeError);
						}
					} else {
						console.warn("Location permission denied and no city available in userInfo");
					}
				}
			} catch (error) {
				console.error("Error getting location:", error);
				// Reset ref on error so it can retry
				locationInitializedRef.current = false;
			}
		};
		getUserLocation();
	}, [dispatch, userInfo?.city, latitude, longitude]);

	// Reset location initialization ref when location changes (user manually changed location)
	// This allows the location to be updated when user changes it via FilterLocation
	useEffect(() => {
		if (latitude && longitude) {
			// Location exists, mark as initialized
			locationInitializedRef.current = true;
		}
	}, [latitude, longitude]);

	// Home Data Hook
	const flatListData = useHomeData({
		keywords,
		isGettingKeywords,
		topVendors: topVendors || undefined,
		newStores: newStores || undefined,
		vendorUnder10k: vendorUnder10k || undefined,
		vendorNear: vendorNear || undefined,
		likedProducts,
		isGettingLikedProducts,
		isGettingTopVendors,
		isGettingNewStores,
		isGettingVendorUnder10k,
		isGettingVendorNear,
		// New Product Sections
		trendingProducts: trendingProducts || undefined,
		fastSellingProducts: fastSellingProducts || undefined,
		flashSalesProducts: flashSalesProducts || undefined,
		buyAgainProducts: buyAgainProducts || undefined,
		isGettingTrendingProducts,
		isGettingFastSellingProducts,
		isGettingFlashSalesProducts,
		isGettingBuyAgainProducts,
		// New Vendor Sections
		spotlightVendors: spotlightVendors || undefined,
		curatedVendors: curatedVendors || undefined,
		similarVendors: similarVendors || undefined,
		specialOffersVendors: specialOffersVendors || undefined,
		youMayLikeVendors: youMayLikeVendors || undefined,
		isGettingSpotlightVendors,
		isGettingCuratedVendors,
		isGettingSimilarVendors,
		isGettingSpecialOffersVendors,
		isGettingYouMayLikeVendors,
	});

	// Navigation Handlers
	const navToVendor = useCallback(
		(data: any) => {
			navigate({
				pathname: "/(call)/UsersProfile",
				params: {
					id: data.id,
					vendor: JSON.stringify(data),
				},
			});
		},
		[navigate]
	);

	const selectItem = useCallback(
		(value: any) => {
			navigate({
				pathname: "/(call)/KeywordDetails",
				params: {
					id: value.id,
					keywordData: JSON.stringify(value),
					...(value.store_category_id && { category_id: String(value.store_category_id) }),
				},
			});
		},
		[navigate]
	);

	const handleSeeMore = useCallback(
		(activeTabId: number) => {
			switch (activeTabId) {
				case 1:
					navigate("/(call)/CallLogScreen");
					break;
				case 2:
					navigate("/(call)/Favourite");
					break;
				case 3:
					console.log("Team");
					break;
				default:
					break;
			}
		},
		[navigate]
	);

	// Modal & Sheet Handlers
	const openModal = useCallback(() => setShowModal(true), []);
	const closeModal = useCallback(() => setShowModal(false), []);
	const openAccountSheet = useCallback(() => setShowAllAccount(true), []);
	const closeAccountSheet = useCallback(() => setShowAllAccount(false), []);

	// Navigation Actions
	const goToCategories = useCallback(() => navigate("/(product)/Categories"), [navigate]);
	const goToDefaultCall = useCallback(() => navigate("/DefaultCall"), [navigate]);
	const goToPhoneNumber = useCallback(
		() =>
			navigate({
				pathname: "/(auth)/phoneNumber/[action]",
				params: { action: "phone" },
			}),
		[navigate]
	);

	// Pull to Refresh Handler
	const onRefresh = useCallback(async () => {
		setRefreshing(true);
		try {
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: ["topVendors"] }),
				queryClient.invalidateQueries({ queryKey: ["vendorunder10k"] }),
				queryClient.invalidateQueries({ queryKey: ["nearbyVendor"] }),
				queryClient.invalidateQueries({ queryKey: ["newStores"] }),
				queryClient.invalidateQueries({ queryKey: ["wallet"] }),
				queryClient.invalidateQueries({ queryKey: ["keywords"] }),
				queryClient.invalidateQueries({ queryKey: ["trendingProducts"] }),
				queryClient.invalidateQueries({ queryKey: ["fastSellingProducts"] }),
				queryClient.invalidateQueries({ queryKey: ["flashSalesProducts"] }),
				queryClient.invalidateQueries({ queryKey: ["buyAgainProducts"] }),
				queryClient.invalidateQueries({ queryKey: ["spotlightVendors"] }),
				queryClient.invalidateQueries({ queryKey: ["curatedVendors"] }),
				queryClient.invalidateQueries({ queryKey: ["similarVendors"] }),
				queryClient.invalidateQueries({ queryKey: ["specialOffersVendors"] }),
				queryClient.invalidateQueries({ queryKey: ["youMayLikeVendors"] }),
			  ]);
		} catch {
			// Error refreshing data
		} finally {
			setRefreshing(false);
		}
	}, [queryClient]);

	// Navigation Handlers
	const handleSeeMoreAction = useCallback(
		(action?: string) => {
		  switch (action) {
			case "TOP_VENDORS":
			  navigate("/(call)/TopVendors");
			  break;
			case "POPULAR_KEYWORDS":
			  navigate("/(call)/PopularKeywords");
			  break;
			case "UNDER_10K":
			  navigate("/(call)/Under10kVendors");
			  break;
			default:
			  break;
		  }
		},
		[navigate]
	  );
	  

	// Render Item Handler
	const renderItem = useCallback(
		({ item }: { item: ListItem }) => {
			switch (item.type) {
				case "header":
					return <HeaderSection onAccountPress={openAccountSheet} />;

				case "search":
					return <SearchSection onPress={openModal} />;

				case "categories":
					return (
						<CategoriesSection
							data={item.data || []}
							seeMoreAction={item.seeMoreAction ? () => handleSeeMoreAction(item.seeMoreAction) : undefined}
							onSelectItem={selectItem}
							isLoading={item.isLoading}
						/>
					);

				case "location":
					return <LocationSection />;

				case "tabs":
					return (
						<TabsSection
							active={active}
							onTabChange={setActive}
							hasMoreCallLogs={hasMoreCallLogs}
							onSeeMore={handleSeeMore}
							navigate={navigate}
						/>
					);

				case "sectionHeader":
					return <SectionHeader title={item.title!} seeMoreAction={
						item.seeMoreAction
						  ? () => handleSeeMoreAction(item.seeMoreAction)
						  : undefined
					  } />;

				case "vendor":
					return <VendorSection vendor={item.data} isLast={item.isLast || false} onPress={navToVendor} conversations={conversations} />;

				case "products":
					return (
						<HorizontalProductsSection
							title={item.title!}
							data={item.data || []}
							sectionId={item.id}
							navigate={navigate}
							onLikeProduct={handleLikeProduct}
							isLoading={item.isLoading}
						/>
					);

				case "categoriesGrid":
					return <CategoriesGridSection onClickShowMore={goToCategories} />;

				case "quicklinks":
					return <QuickLinksSection />;

				default:
					return null;
			}
		},
		[active, hasMoreCallLogs, handleSeeMore, handleSeeMoreAction, navigate, selectItem, navToVendor, conversations, handleLikeProduct, goToCategories, openModal, openAccountSheet]
	);

	// Key Extractor
	const keyExtractor = useCallback((item: ListItem, index: number) => {
		const uniqueId = item.id || `item-${index}`;
		return `${item.type}-${uniqueId}-idx${index}`;
	}, []);


	// console.log("flatListData",JSON.stringify(flatListData, null, 2))

	return (
		<Wrapper paddingH={0} useBottomSafeArea={false} useTopSafeArea={callActive ? false : true}>
			<View className="h-full w-full flex-1 bg-primary">
				<HomeStickyHeader
					userInfo={userInfo ? { profile_image_url: userInfo.profile_image_url || undefined } : undefined}
					onAccountPress={openAccountSheet}
					callActive={callActive}
				/>

				<FlashList
					data={flatListData}
					keyExtractor={keyExtractor}
					bounces={true}
					renderItem={renderItem}
					maintainVisibleContentPosition={{ disabled: true }}
					scrollEventThrottle={16}
					refreshControl={
						<RefreshControl
							refreshing={refreshing}
							onRefresh={onRefresh}
							tintColor={"#ECECEC"}
							colors={["#ECECEC"]}
							progressViewOffset={Platform.OS === "ios" ? 60 : 0}
							progressBackgroundColor="transparent"
						/>
					}
					showsVerticalScrollIndicator={false}
					contentContainerStyle={{ paddingBottom: 100 }}
					drawDistance={250}
					removeClippedSubviews={false}
					// estimatedItemSize={120}
					
				/>

				<FloatingActionButton onPress={goToDefaultCall} />

				<NotificationModal
					visible={changeAccountNotification}
					bgColor={"#141414"}
					onClose={() => setChangeAccountNotification(false)}
					desc={"Switched to Georgina Joshua"}
				/>
				<DefaultSearch onClose={closeModal} visible={showModal} />
				<AccountBottomSheet
					data={userAccounts}
					height={327}
					onAddNewAccount={goToPhoneNumber}
					onClose={closeAccountSheet}
					visible={showAllAccount}
					selectedId={userInfo?.id}
					onSelectUser={(user) => {
						// Handle account selection if needed
						console.log("Selected user:", user.id);
					}}
					snapPoints={["35"]}
				/>
			</View>
		</Wrapper>
	);
};

export default Home;

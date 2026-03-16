/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react/display-name */

// import CategoryIcon from "@/assets/svgs/category icon.svg";
// import Cuate2 from "@/assets/svgs/cuate 2.svg";
// import AppButton from "@/components/buttons/AppButton";
import BackButton from "@/components/buttons/BackButton";
import Typography from "@/components/formatting/Typography";
import BagIcon from "@/components/icons/BagIcon";
import { ColoredStar } from "@/components/icons/ColoredStar";
import { SearchIcon } from "@/components/icons/SearchIcon";
import TrashFullIcon from "@/components/icons/TrashFullIcon";
import BlockUserModal from "@/components/modals/BlockUserModal";
import BusinessProfile from "@/components/screen-components/BusinessProfile";
import AppTabs from "@/components/ui/AppTabs";
import { SwipeableTabs } from "@/components/ui/SwipeableTabs";
import { VendorProfileMainTabs } from "@/components/ui/VendorProfileMainTabs";
import EmptyStateDetails from "@/components/ui/homeModules/EmptyStateDetails";
import MainSearchBar from "@/components/ui/MainSearchBar";
import NetworkError from "@/components/ui/NetworkError";
import ProfileImage from "@/components/ui/ProfileImage";
import ProductsGridSkeletonLoader from "@/components/ui/skeletonLoaders/ProductsGridSkeletonLoader";
import TabsSkeletonLoader from "@/components/ui/skeletonLoaders/TabsSkeletonLoader";
import { Colors } from "@/constants/Colors";
import Icons from "@/constants/Icons";
import images from "@/constants/images";
import showToast from "@/helpers/utils/showToast";
import * as ImagePicker from "expo-image-picker";

import { useStore } from "@/hooks/store/useStore";
import { globalProfileImage } from "@/hooks/useImage";
import { RootState } from "@/redux/store";
import { uploadStoreProfileImage } from "@/services/storeServices";
import { FontAwesome5 } from "@expo/vector-icons";
import MasonryList from "@react-native-seoul/masonry-list";
import { useQueryClient } from "@tanstack/react-query";
import * as ImageManipulator from "expo-image-manipulator";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

import CalculatorPage from "@/components/CalculatorPage";
// import Calculator from "@/components/icons/Calculator";
import CalculatorIcon from "@/components/icons/CalculatorIcon";
import VendorStoreMap from "@/components/screen-components/VendorStoreMap";
import { BottomSheetModal } from "@/components/ui/CustomBottomSheet";
import ProductCard from "@/components/ui/homeModules/ProductCard";
// import ToggleSwitch from "@/components/ui/ToggleSwitch";
import TopHeader from "@/components/ui/TopHeader";
// import { useCall } from "@/contexts/CallContext";
import useGetStoreProducts from "@/hooks/products/useGetStoreProducts";
import useDeleteServices from "@/hooks/services/useDeleteServices";
import useGetServices from "@/hooks/services/useGetServices";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import {
	ActivityIndicator,
	Animated,
	Dimensions,
	Easing,
	Image,
	PanResponder,
	Platform,
	Pressable,
	ScrollView,
	StyleSheet,
	TouchableOpacity,
	View,
} from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Modal from "react-native-modal";
import AnimatedReanimated, { runOnJS, useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { shallowEqual, useSelector } from "react-redux";
import Analytics from "../../assets/svgs/store/analytics.svg";
import Escrow from "../../assets/svgs/store/escrow.svg";
// import Groups from "../../assets/svgs/store/groups.svg";
import Items from "../../assets/svgs/store/items.svg";
// import CallSettings from "../../assets/svgs/store/settings.svg";
import settings from "../../assets/svgs/store/storeSettings.svg";
import Verification from "../../assets/svgs/store/verification.svg";
import Team from "../../assets/svgs/store/teams.svg";
import Agreement from "../../assets/svgs/store/agreement.svg";
import calculator from "../../assets/svgs/store/calculator.svg";

const { width, height } = Dimensions.get("window");

const styles = StyleSheet.create({
	container: {
		flex: 1,
		// backgroundColor: Colors.primary.main,
	},
	// Header styles

	headerBg: {
		width: "100%",
		height: 185,
		justifyContent: "center",
		alignItems: "center",
	},
	headerButtons: {
		flexDirection: "row",
		position: "absolute",
		right: 20,
		top: 40,
	
	},
	navPosition: {
		top: Platform.OS === "android" ? height * 0.047 : height * 0.051,
		zIndex: 100,
	},
	headerButton: {
		opacity: 0.5,
		backgroundColor: "#000000",
		height: 30,
		width: 30,
		borderRadius: 15,
		marginLeft: 15,
		justifyContent: "center",
		alignItems: "center",
	},
	userInfoSection: {
		paddingHorizontal: 15,
		marginTop: -15,
		width: "100%",
		borderTopLeftRadius: 15,
		borderTopRightRadius: 15,
		backgroundColor: "#151723",
	},
	userInfoRow1: {
		flexDirection: "row",
		marginTop: -20,
		alignItems: "center",
	},
	profileImage: {
		width: 100,
		height: 100,
		borderRadius: 50,
		borderWidth: 3,
		borderColor: "#141c22",
	},
	statsContainer: {
		flexDirection: "row",
		flex: 1,
		justifyContent: "space-around",
	},
	statItem: {
		width: 120,
		justifyContent: "center",
		alignItems: "center",
		borderRightColor: "#1d202b",
		borderRightWidth: 1,
	},
	statLabel: {
		color: "#83848e",
		fontSize: 12,
	},
	statValue: {
		color: "#ffffff",
		marginTop: 3,
	},
	userInfoRow2: {
		paddingVertical: 10,
		borderBottomWidth: 2,
		borderBottomColor: "#21232e",
	},
	username: {
		color: "#ffffff",
		fontSize: 18,
		fontWeight: "bold",
	},
	douyinId: {
		color: "#83848e",
		fontSize: 10,
		marginTop: 5,
	},
	userInfoRow3: {
		paddingVertical: 5,
	},
	bioText: {
		color: "#b4b7c2",
		fontSize: 13,
		marginTop: 5,
	},
	tagsContainer: {
		flexDirection: "row",
		marginTop: 5,
	},
	tag: {
		backgroundColor: "#222430",
		borderRadius: 3,
		paddingVertical: 2,
		paddingHorizontal: 4,
		marginLeft: 5,
	},
	tagText: {
		color: "#83848e",
		fontSize: 10,
	},
	userInfoRow4: {
		flexDirection: "row",
		paddingVertical: 5,
	},
	shopItem: {
		flexDirection: "row",
		marginLeft: 30,
	},
	imageWrapper: {
		width: 140, // Match the profile image dimensions
		height: 140, // Match the profile image dimensions
		borderRadius: 70, // Half of width/height for a perfect circle
		overflow: "hidden", // Crucial for containing the image and overlay
	},
	shopIcon: {
		backgroundColor: "#222430",
		borderRadius: 5,
		height: 40,
		width: 40,
		marginRight: 10,
	},
	shopTextContainer: {
		justifyContent: "center",
	},
	shopTitle: {
		color: "#ffffff",
		fontSize: 12,
	},
	shopSubtitle: {
		color: "#83848e",
		fontSize: 10,
		marginTop: 5,
	},
	userInfoRow5: {
		flexDirection: "row",
		paddingVertical: 5,
		marginBottom: 5,
	},
	profileButton: {
		flex: 1,
		height: 40,
		backgroundColor: "#3a3a44",
		borderRadius: 2,
		alignItems: "center",
		justifyContent: "center",
	},
	starButton: {
		flex: 1,
		height: 40,
		backgroundColor: "#3a3a44",
		borderRadius: 2,
		alignItems: "center",
		justifyContent: "center",
		marginLeft: 10,
	},
	profileButtonText: {
		color: "#ffffff",
	},
	profileButtonSubtext: {
		color: "#73737f",
	},
	// TabView styles
	tabsStyle: {
		height: 40,
		fontFamily: "Nunito-SemiBold",
		backgroundColor: Colors.primary.main,
		columnGap: 16, // Match ItemSection gap={16}
		// paddingRight: 56, // Base padding for search icon
		marginBottom: 0, // Removed spacing between tabs and content
		marginTop: Platform.OS === "android" ? 70 : -20, // Clear gap below store menu so tabs don't cover it
	},
	searchIconContainer: {
		position: "absolute" as const,
		right: 0,
		top: 0,
		width: 40,
		height: 40,
		justifyContent: "center" as const,
		alignItems: "center" as const,
		zIndex: 1000,
		backgroundColor: Colors.primary.main,
	},
	profileImagee: {
		width: 140,
		height: 140,
		borderRadius: 100,
		overflow: "hidden",
	},
	imageContainer: {
		position: "absolute",
		right: 0,
		left: 0,
		top: 180, // 250 (header end) - 70 (half image height) = 180
		alignItems: "center",
		overflow: "visible",
		zIndex: 10,
	},
	cameraIcon: {
		position: "absolute",
		right: width * 0.37,
		top: 4,
	},
	loadingOverlay: {
		...StyleSheet.absoluteFillObject,
		justifyContent: "center",
		alignItems: "center",
		backgroundColor: "rgba(0, 0, 0, 0.45)", //Correctly apply the opacity
		borderRadius: 100, // Match the parent's border radius
	},
	tabStyle: {
		backgroundColor: Colors.primary.main,
		borderBottomColor: "#22242f",
		borderBottomWidth: 0.01,
		width: "auto", // Match ItemSection tabStyle width: "auto"
		paddingHorizontal: 0, // Match ItemSection paddingHorizontal: 0
		paddingVertical: 0, // Match ItemSection paddingVertical: 0
		fontFamily: "Nunito-SemiBold",
	},

	tabUnderlineStyle: {
		backgroundColor: "#fff",
		height: 1,
	},
	textStyle: {
		color: "#787a84",
		fontFamily: "Nunito-SemiBold",
		fontSize: 17, // Match ItemSection Typography size={17}
		fontWeight: "400",
	},
	textActiveStyle: {
		color: "#ffffff",
		fontFamily: "Nunito-SemiBold",
		fontSize: 17, // Match ItemSection Typography size={17}
		fontWeight: "700",
	},
	titleContainer: {
		flex: 1,
		backgroundColor: Colors.primary.main,
		paddingTop: height * 0.05,
		paddingHorizontal: 16,
		justifyContent: "space-between",
		flexDirection: "row",
	},

	tabContentContainer: {
		flex: 1,
		minHeight: height - 55,
		backgroundColor: Colors.primary.main,
		
		// paddingHorizontal: 12
	},

	itemText: {
		color: "#ffffff",
		bottom: 10,
		left: 10,
		position: "absolute",
		fontSize: 12,
	},
	functionalComponentView: {
		flex: 1,
		backgroundColor: Colors.primary.main,
		justifyContent: "center",
		alignItems: "center",
	},
	backgroundMapWrapper: {
		position: "absolute",
		top: 0,
		left: 0,
		right: 0,
		bottom: 0,
		zIndex: 0,
		backgroundColor: Colors.primary.main,
		flex: 1,
	},
	bottomKitchenCard: {
		backgroundColor: "#141414",
		borderTopLeftRadius: 20,
		borderTopRightRadius: 20,
		paddingHorizontal: 16,
		paddingTop: 12,
		paddingBottom: 12,
		borderTopWidth: 1,
		borderTopColor: "#333",
		shadowColor: "#000",
		shadowOffset: { width: 0, height: -2 },
		shadowOpacity: 0.3,
		shadowRadius: 8,
		elevation: 10,
	},
	bottomKitchenCardContent: {
		flexDirection: "row",
		alignItems: "center",
	},
	bottomKitchenCardImage: {
		width: 50,
		height: 50,
		borderRadius: 25,
		marginRight: 12,
	},
	bottomKitchenCardInfo: {
		flex: 1,
	},
});
// ...existing code...

// product Component (memoized + forwardRef)
const Product = React.memo(
	React.forwardRef(
		(
			{
				items,
				isFetching,
				isFetchingNextPage,
				hasNextPage,
				fetchNextPage,
				isError,
				error,
				refetch,
				isOffline,
				shouldShowErrorProducts,
				displayErrorProducts,
				refetchProducts,
				showSearch,
				onSwipeToNextMainTab,
			}: any,
			ref
		) => {
			const [searchText, setSearchText] = useState("");
			const [openDeletetModal, setOpenDeleteModal] = useState(false);
			const [selectedTab, setSelectedTab] = React.useState(1);
			const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
			const [isLoadingMore, setIsLoadingMore] = useState(false);
			// const { callActive } = useCall();
			const { deleteProducts: deleteProductsFromHook, isDeletingProducts } = useStore();

			const handleDeleteProduct = useCallback(
				(id: string) => {
					deleteProductsFromHook(id);
				},
				[deleteProductsFromHook]
			);

			// Use refs to store latest values to avoid dependency issues
			const hasNextPageRef = React.useRef(hasNextPage);
			const isFetchingRef = React.useRef(isFetching);
			const isFetchingNextPageRef = React.useRef(isFetchingNextPage ?? false);
			const fetchNextPageRef = React.useRef(fetchNextPage);
			const isLoadingMoreRef = React.useRef(isLoadingMore);

			// Update refs when values change
			React.useEffect(() => {
				hasNextPageRef.current = hasNextPage;
				isFetchingRef.current = isFetching;
				isFetchingNextPageRef.current = isFetchingNextPage ?? false;
				fetchNextPageRef.current = fetchNextPage;
				isLoadingMoreRef.current = isLoadingMore;
			}, [hasNextPage, isFetching, isFetchingNextPage, fetchNextPage, isLoadingMore]);

			React.useImperativeHandle(ref, () => {
				return {
					onEndReached: async () => {
						// This is called by ScrollableTabView when user scrolls to bottom
						if (
							hasNextPageRef.current &&
							!isFetchingRef.current &&
							!isFetchingNextPageRef.current &&
							!isLoadingMoreRef.current &&
							fetchNextPageRef.current
						) {
							setIsLoadingMore(true);
							try {
								await fetchNextPageRef.current();
							} finally {
								// Small delay to ensure loader is visible
								setTimeout(() => setIsLoadingMore(false), 500);
							}
						}
					},
				};
			}, []);

			// Extract unique categories from products data
			const productCats = useMemo(() => {
				if (!items || !Array.isArray(items)) return [];

				const categoryMap = new Map();

				items.forEach((item: any) => {
					const categoryId = item?.product?.category_id;
					const categoryName = item?.product?.category_name;

					if (categoryId && categoryName && !categoryMap.has(categoryId)) {
						categoryMap.set(categoryId, {
							id: categoryId,
							name: categoryName,
						});
					}
				});


				// Convert map to array and sort by name
				return Array.from(categoryMap.values()).sort((a, b) => a.name.localeCompare(b.name));
			}, [items]);

			// Reset selectedTab if "All" is selected but there are no items
			React.useEffect(() => {
				if ((!items || items.length === 0) && selectedTab === 1) {
					if (productCats.length > 0) {
						setSelectedTab(productCats[0].id);
					}
				}
			}, [items, productCats, selectedTab]);

			// Filter products by selected category and search text
			const filteredItems = useMemo(() => {
				if (!items || !Array.isArray(items)) return [];

				let filtered = items;

				// Filter by category if not "All" (value 1)
				if (selectedTab !== 1) {
					filtered = filtered.filter((item: any) => {
						const categoryId = item?.product?.category_id;
						return categoryId === selectedTab;
					});
				}

				// Filter by search text if provided
				if (searchText && searchText?.trim()) {
					const searchLower = searchText.toLowerCase().trim();
					filtered = filtered.filter((item: any) => {
						const productName = item?.product?.product_name?.toLowerCase() || "";
						const description = item?.product?.description?.toLowerCase() || "";
						return productName.includes(searchLower) || description.includes(searchLower);
					});
				}

				return filtered;
			}, [items, selectedTab, searchText]);

			const renderItem = useCallback(({ item, i }: any) => {
				const heights = [173, 220, 190, 250, 200];
				const itemHeight = heights[i % heights.length];
				const itemId = item.product?.id;
				const onDelete = () => {
					if (itemId) {
						setSelectedProductId(itemId);
						setOpenDeleteModal(true);
					}
				};

				return (
					<ProductCard
						data={item}
						onDelete={onDelete}
						otherStyles={{ marginRight: 16 }}
						customHeight={itemHeight}
						quantity={0}
						type="vendorProduct"
					/>
				);
			}, []);

			// Show loader when loading more pages
			const showLoader = isFetchingNextPage || isLoadingMore;

			// Memoize tab list - must be called unconditionally to follow Rules of Hooks
			const tabList = useMemo(() => {
				const categoryTabs = productCats.map((item: any) => ({ label: item?.name, value: item?.id }));
				// Only show "All" tab if there are products
				if (items && items.length > 0) {
					return [{ label: "All", value: 1 }, ...categoryTabs];
				}
				return categoryTabs;
			}, [productCats, items]);

			const swipeableTabs = useMemo(
				() =>
					tabList.map((t: any, index: number) => ({
						id: t.value,
						label: t.label,
						key: index === 0 ? "all" : `cat-${t.value}-${index}`,
					})),
				[tabList]
			);

			// Show error if there's a network error and no data
			if (isError && (!items || items.length === 0) && !isFetching) {
				return (
					<View style={{ backgroundColor: Colors.primary.main, flex: 1, justifyContent: "center", alignItems: "center", padding: 24 }}>
						<NetworkError error={error} onRetry={() => refetch?.()} compact={false} />
					</View>
				);
			}

			return (
				<View style={styles.tabContentContainer} onStartShouldSetResponder={() => false} onMoveShouldSetResponder={() => false}>
					{showSearch && (
						<View className="px-4" style={{ paddingTop: 10 }}>
							<MainSearchBar
								onSearch={setSearchText}
								sufixElement={<SearchIcon width={24} height={24} color={Colors.gray.medium} />}
								placeholder="Search"
								searchable={true}
								value={searchText}
							/>
						</View>
					)}

					<View style={{ paddingTop: 10 }}>
						{isFetching && !isOffline && (!items || items.length === 0) ? (
							<View style={{ paddingHorizontal: 16 }}>
								<TabsSkeletonLoader showAllTab={true} tabCount={3} />
							</View>
						) : swipeableTabs.length > 0 ? (
							<SwipeableTabs
								tabs={swipeableTabs}
								activeTab={selectedTab}
								onTabChange={(tabId) => setSelectedTab(tabId)}
								marginTop="mt-0"
								onSwipePastEnd={onSwipeToNextMainTab}
								customTab={
									<View className="pb-1 w-full">
										<AppTabs
											tabList={tabList}
											selectedTab={selectedTab}
											setSelectedTab={setSelectedTab}
											contentContainerStyle={{ paddingHorizontal: 16 }}
										/>
									</View>
								}
								tabStyle={true}
								showSeeMore={false}
								renderScene={(tabId) => {
									const itemsForTab =
										!items || !Array.isArray(items)
											? []
											: tabId === 1
												? items
												: items.filter(
														(item: any) =>
															item?.product?.category_id === tabId
													);
									const filteredBySearch =
										searchText?.trim()
											? itemsForTab.filter((item: any) => {
													const searchLower = searchText.toLowerCase().trim();
													const productName =
														item?.product?.product_name?.toLowerCase() || "";
													const description =
														item?.product?.description?.toLowerCase() || "";
													return (
														productName.includes(searchLower) ||
														description.includes(searchLower)
													);
												})
											: itemsForTab;
									return (
										<View style={{ flex: 1 }}>
											<MasonryList
												nestedScrollEnabled={true}
												scrollEnabled={false}
												data={filteredBySearch}
												showsVerticalScrollIndicator={false}
												numColumns={2}
												renderItem={renderItem}
												ListFooterComponent={
													showLoader ? (
														<View
															style={{
																paddingVertical: 20,
																alignItems: "center",
																justifyContent: "center",
																minHeight: 80,
															}}
														>
															<ActivityIndicator size="large" color="#ECECEC" />
														</View>
													) : null
												}
												ListEmptyComponent={
													shouldShowErrorProducts &&
													(!items || items.length === 0) ? (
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
																error={displayErrorProducts}
																onRetry={() => refetchProducts?.()}
																compact={false}
															/>
														</View>
													) : isFetching &&
														!isOffline &&
														(!items || items.length === 0) ? (
														<ProductsGridSkeletonLoader
															count={4}
															skeletonHeight={173}
															showProfile={true}
														/>
													) : filteredBySearch.length === 0 &&
														items &&
														items.length > 0 ? (
														<EmptyStateDetails
															icon={Icons.emptyP}
															message={
																searchText
																	? "No products found matching your search"
																	: "No products in this category"
															}
															actionText="Add product"
															onAction={() =>
																router.push("/(product)/AddProduct")
															}
															parrentColor="rgba(154, 102, 50, 0.21)"
															innerColors={["#9A6612", "#9A6632"] as const}
														/>
													) : (
														<EmptyStateDetails
															img={images.emptyProduct}
															message={"Your product list is empty"}
															actionText="Add product"
															onAction={() =>
																router.push("/(product)/AddProduct")
															}
														/>
													)
												}
												contentContainerStyle={{
													flexGrow: 1,
													paddingBottom: 100,
													paddingLeft: 16,
													paddingTop: 12,
												}}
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
						) : null}
					</View>

					{isError && items && items.length > 0 && (
						<View style={{ paddingHorizontal: 16, paddingTop: 8 }}>
							<NetworkError error={error} onRetry={() => refetch?.()} compact={true} />
						</View>
					)}

					{swipeableTabs.length === 0 && (
						<MasonryList
							nestedScrollEnabled={true}
							scrollEnabled={false}
							data={filteredItems}
							showsVerticalScrollIndicator={false}
							numColumns={2}
							renderItem={renderItem}
							ListFooterComponent={
								showLoader ? (
									<View style={{ paddingVertical: 20, alignItems: "center", justifyContent: "center", minHeight: 80 }}>
										<ActivityIndicator size="large" color="#ECECEC" />
									</View>
								) : null
							}
							ListEmptyComponent={
								shouldShowErrorProducts && (!items || items.length === 0) ? (
									<View style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 32, paddingVertical: 40 }}>
										<NetworkError
											error={displayErrorProducts}
											onRetry={() => refetchProducts?.()}
											compact={false}
										/>
									</View>
								) : isFetching && !isOffline && (!items || items.length === 0) ? (
									<ProductsGridSkeletonLoader count={4} skeletonHeight={173} showProfile={true} />
								) : filteredItems.length === 0 && items && items.length > 0 ? (
									<EmptyStateDetails
										icon={Icons.emptyP}
										message={searchText ? "No products found matching your search" : "No products in this category"}
										actionText="Add product"
										onAction={() => router.push("/(product)/AddProduct")}
										parrentColor="rgba(154, 102, 50, 0.21)"
										innerColors={["#9A6612", "#9A6632"] as const}
									/>
								) : (
									<EmptyStateDetails
										img={images.emptyProduct}
										message={"Your product list is empty"}
										actionText="Add product"
										onAction={() => router.push("/(product)/AddProduct")}
									/>
								)
							}
							contentContainerStyle={{
								flexGrow: 1,
								paddingBottom: 100,
								paddingLeft: 16,
								paddingTop: 12,
							}}
						/>
					)}
					<BlockUserModal
						title="Delete product"
						showClosBtn={true}
						loading={isDeletingProducts}
						svg={<TrashFullIcon />}
						subTitle1={"Deleting this product will remove it from your store permanently. if you plan to update it later conside editing it instead."}
						subTitle2={"Are you sure you want tot delete this product?"}
						variant="primary"
						onCancel={() => {
							if (selectedProductId) {
								handleDeleteProduct(selectedProductId as string);
							}
						}}
						leftBtnText="Delete "
						rightBtnText="Edit product"
						visible={openDeletetModal}
						onClose={() => setOpenDeleteModal(false)}
					/>
				</View>
			);
		}
	)
);

// Service Component (memoized + forwardRef) - dedicated services tab
const Service = React.memo(
	React.forwardRef(
		(
			{
				items,
				isFetching,
				isFetchingNextPage,
				hasNextPage,
				fetchNextPage,
				isError,
				error,
				refetch,
				isOffline,
				shouldShowErrorServices,
				displayErrorServices,
				refetchServices,
				showSearch,
				onSwipeToNextMainTab,
				onSwipeToPrevMainTab,
			}: any,
			ref
		) => {
			const [searchText, setSearchText] = useState("");
			const [openDeletetModal, setOpenDeleteModal] = useState(false);
			const [selectedTab, setSelectedTab] = React.useState(1);
			const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
			const [isLoadingMore, setIsLoadingMore] = useState(false);

			const { deleteServices, isDeletingServices } = useDeleteServices();

			const handleDeleteService = useCallback(
				(id: string) => {
					deleteServices(id);
				},
				[deleteServices]
			);

			// Use refs to store latest values to avoid dependency issues
			const hasNextPageRef = React.useRef(hasNextPage);
			const isFetchingRef = React.useRef(isFetching);
			const isFetchingNextPageRef = React.useRef(isFetchingNextPage ?? false);
			const fetchNextPageRef = React.useRef(fetchNextPage);
			const isLoadingMoreRef = React.useRef(isLoadingMore);

			// Update refs when values change
			React.useEffect(() => {
				hasNextPageRef.current = hasNextPage;
				isFetchingRef.current = isFetching;
				isFetchingNextPageRef.current = isFetchingNextPage ?? false;
				fetchNextPageRef.current = fetchNextPage;
				isLoadingMoreRef.current = isLoadingMore;
			}, [hasNextPage, isFetching, isFetchingNextPage, fetchNextPage, isLoadingMore]);

			React.useImperativeHandle(ref, () => {
				return {
					onEndReached: async () => {
						// This is called by ScrollableTabView when user scrolls to bottom
						if (
							hasNextPageRef.current &&
							!isFetchingRef.current &&
							!isFetchingNextPageRef.current &&
							!isLoadingMoreRef.current &&
							fetchNextPageRef.current
						) {
							setIsLoadingMore(true);
							try {
								await fetchNextPageRef.current();
							} finally {
								// Small delay to ensure loader is visible
								setTimeout(() => setIsLoadingMore(false), 500);
							}
						}
					},
				};
			}, []);

			// Extract unique categories from services data
			const productCats = useMemo(() => {
				if (!items || !Array.isArray(items)) return [];

				const categoryMap = new Map();

				items.forEach((item: any) => {
					// Services might be nested in service property
					const serviceData = item?.service || item;
					const categoryId = serviceData?.category_id;
					const categoryName = serviceData?.category_name;

					if (categoryId && categoryName && !categoryMap.has(categoryId)) {
						categoryMap.set(categoryId, {
							id: categoryId,
							name: categoryName,
						});
					}
				});

				// Convert map to array and sort by name
				return Array.from(categoryMap.values()).sort((a, b) => a.name.localeCompare(b.name));
			}, [items]);

			// Items are already service items from the parent
			const serviceItems = useMemo(() => {
				if (!items || !Array.isArray(items) || items.length === 0) {
					return [];
				}

				// Items might be services directly or wrapped in service property
				return items.map((item: any) => {
					// If item already has service property, return as is
					if (item.service) return item;
					// If item is a service object directly, wrap it
					if (item.id || item.name) return { service: item };
					return item;
				});
			}, [items]);

			// Reset selectedTab if "All" is selected but there are no services
			React.useEffect(() => {
				if ((!serviceItems || serviceItems.length === 0) && selectedTab === 1) {
					if (productCats.length > 0) {
						setSelectedTab(productCats[0].id);
					}
				}
			}, [serviceItems, productCats, selectedTab]);

			const renderItem = useCallback(({ item, i }: any) => {
				const heights = [173, 220, 190, 250, 200];
				const itemHeight = heights[i % heights.length];
				const serviceData = item?.service;
				const itemId = serviceData?.id;
				const onDelete = () => {
					if (itemId) {
						setSelectedProductId(itemId);
						setOpenDeleteModal(true);
					}
				};

				return (
					<ProductCard
						data={item}
						onDelete={onDelete}
						otherStyles={{ marginRight: 16 }}
						customHeight={itemHeight}
						quantity={0}
						type="vendorProduct"
					/>
				);
			}, []);

			// Show loader when loading more pages
			const showLoader = isFetchingNextPage || isLoadingMore;

			// Memoize tab list - must be called unconditionally to follow Rules of Hooks
			const tabList = useMemo(() => {
				const categoryTabs = productCats.map((item: any) => ({ label: item?.name, value: item?.id }));
				// Only show "All" tab if there are services
				if (serviceItems && serviceItems.length > 0) {
					return [{ label: "All", value: 1 }, ...categoryTabs];
				}
				return categoryTabs;
			}, [productCats, serviceItems]);

			const swipeableTabs = useMemo(
				() =>
					tabList.map((t: any, index: number) => ({
						id: t.value,
						label: t.label,
						key: index === 0 ? "all" : `cat-${t.value}-${index}`,
					})),
				[tabList]
			);

			// Show error if there's a network error and no data
			if (isError && (!serviceItems || serviceItems.length === 0) && !isFetching) {
				return (
					<View style={{ backgroundColor: Colors.primary.main, flex: 1, justifyContent: "center", alignItems: "center", padding: 24 }}>
						<NetworkError error={error} onRetry={() => refetch?.()} compact={false} />
					</View>
				);
			}

			return (
				<View style={styles.tabContentContainer} onStartShouldSetResponder={() => false} onMoveShouldSetResponder={() => false}>
					{showSearch && (
						<View className="px-4" style={{ paddingTop: 0 }}>
							<MainSearchBar
								onSearch={setSearchText}
								sufixElement={<SearchIcon width={24} height={24} color={Colors.gray.medium} />}
								placeholder="Search"
								searchable={true}
								value={searchText}
							/>
						</View>
					)}

					<View style={{ paddingTop: 0 }}>
						{isFetching && !isOffline && (!serviceItems || serviceItems.length === 0) ? (
							<View style={{ paddingHorizontal: 16 }}>
								<TabsSkeletonLoader showAllTab={true} tabCount={3} />
							</View>
						) : swipeableTabs.length > 0 ? (
							<SwipeableTabs
								tabs={swipeableTabs}
								activeTab={selectedTab}
								onTabChange={(tabId) => setSelectedTab(tabId)}
								marginTop="mt-0"
								onSwipePastEnd={onSwipeToNextMainTab}
								onSwipePastStart={onSwipeToPrevMainTab}
								customTab={
									<View className="pb-1 w-full">
										<AppTabs
											tabList={tabList}
											selectedTab={selectedTab}
											setSelectedTab={setSelectedTab}
											contentContainerStyle={{ paddingHorizontal: 16 }}
										/>
									</View>
								}
								tabStyle={true}
								showSeeMore={false}
								renderScene={(tabId) => {
									const itemsForTab =
										!serviceItems || !Array.isArray(serviceItems)
											? []
											: tabId === 1
												? serviceItems
												: serviceItems.filter(
														(item: any) =>
															(item?.service?.category_id ?? item?.category_id) === tabId
													);
									const filteredBySearch =
										searchText?.trim()
											? itemsForTab.filter((item: any) => {
													const serviceData = item?.service || item;
													const searchLower = searchText.toLowerCase().trim();
													const name =
														serviceData?.name?.toLowerCase() || "";
													const description =
														serviceData?.description?.toLowerCase() || "";
													return (
														name.includes(searchLower) ||
														description.includes(searchLower)
													);
												})
											: itemsForTab;
									return (
										<View style={{ flex: 1 }}>
											<MasonryList
												nestedScrollEnabled={true}
												scrollEnabled={false}
												data={filteredBySearch}
												showsVerticalScrollIndicator={false}
												numColumns={2}
												renderItem={renderItem}
												ListFooterComponent={
													showLoader ? (
														<View
															style={{
																paddingVertical: 20,
																alignItems: "center",
																justifyContent: "center",
																minHeight: 80,
															}}
														>
															<ActivityIndicator size="large" color="#ECECEC" />
														</View>
													) : null
												}
												ListEmptyComponent={
													shouldShowErrorServices &&
													(!serviceItems || serviceItems.length === 0) ? (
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
																error={displayErrorServices}
																onRetry={() => refetchServices?.()}
																compact={false}
															/>
														</View>
													) : isFetching &&
														!isOffline &&
														(!serviceItems || serviceItems.length === 0) ? (
														<ProductsGridSkeletonLoader
															count={4}
															skeletonHeight={173}
															showProfile={true}
														/>
													) : (
														<EmptyStateDetails
															img={images.emptyService}
															message={"Your service list is empty"}
															actionText="Add service"
															onAction={() =>
																router.push("/(product)/AddServices")
															}
														/>
													)
												}
												contentContainerStyle={{
													flexGrow: 1,
													paddingBottom: 100,
													paddingLeft: 16,
													paddingTop: 12,
												}}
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
						) : null}
					</View>

					{isError && serviceItems && serviceItems.length > 0 && (
						<View style={{ paddingHorizontal: 16, paddingTop: 8 }}>
							<NetworkError error={error} onRetry={() => refetch?.()} compact={true} />
						</View>
					)}

					{swipeableTabs.length === 0 && (
						<MasonryList
							nestedScrollEnabled={true}
							scrollEnabled={false}
							data={serviceItems}
							showsVerticalScrollIndicator={false}
							numColumns={2}
							renderItem={renderItem}
							ListFooterComponent={
								showLoader ? (
									<View style={{ paddingVertical: 20, alignItems: "center", justifyContent: "center", minHeight: 80 }}>
										<ActivityIndicator size="large" color="#ECECEC" />
									</View>
								) : null
							}
							ListEmptyComponent={
								shouldShowErrorServices && (!serviceItems || serviceItems.length === 0) ? (
									<View style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 32, paddingVertical: 40 }}>
										<NetworkError
											error={displayErrorServices}
											onRetry={() => refetchServices?.()}
											compact={false}
										/>
									</View>
								) : isFetching && !isOffline && (!serviceItems || serviceItems.length === 0) ? (
									<ProductsGridSkeletonLoader count={4} skeletonHeight={173} showProfile={true} />
								) : (
									<EmptyStateDetails
										img={images.emptyService}
										message={"Your service list is empty"}
										actionText="Add service"
										onAction={() => router.push("/(product)/AddServices")}
									/>
								)
							}
							contentContainerStyle={{
								flexGrow: 1,
								paddingBottom: 100,
								paddingLeft: 16,
								paddingTop: 12,
							}}
						/>
					)}

					<BlockUserModal
						title="Delete service"
						showClosBtn={true}
						loading={isDeletingServices}
						svg={<TrashFullIcon />}
						subTitle1={"Deleting this service will remove it from your store permanently. if you plan to update it later conside editing it instead."}
						subTitle2={"Are you sure you want tot delete this service?"}
						variant="primary"
						onCancel={() => {
							if (selectedProductId) {
								handleDeleteService(selectedProductId as string);
							}
						}}
						leftBtnText="Delete "
						rightBtnText="Edit service"
						visible={openDeletetModal}
						onClose={() => setOpenDeleteModal(false)}
					/>
				</View>
			);
		}
	)
);

// Private Component (memoized)
const Review = React.memo(() => {
	return (
		<View className="" style={styles.tabContentContainer} onStartShouldSetResponder={() => false} onMoveShouldSetResponder={() => false}>
			<EmptyStateDetails img={images.emptyReview} message={"Your review list is empty"} onAction={() => router.push("/(product)/AddProduct")} />
		</View>
	);
});

// Business profile wrapper - memoized and receives storeInfo as prop
const BusinessProfileTab = React.memo(({ storeInfo, storeProduct }: any) => {
	return (
		<View style={styles.tabContentContainer} onStartShouldSetResponder={() => false} onMoveShouldSetResponder={() => false}>
			<BusinessProfile
				name={storeInfo?.name}
				storeProduct={storeProduct}
				address={storeInfo?.address as string}
				location={storeInfo?.location}
				store_type={storeInfo?.store_type}
				description={storeInfo?.description as string}
			/>
		</View>
	);
});

// Header Component (memoized)
const Header = React.memo(({ setShowModal, loading, storeInfo }: any) => {
	const [showAddSheet, setShowAddSheet] = useState(false);
	const [modalVisible, setModalVisible] = useState<boolean>(false);
	const insets = useSafeAreaInsets();
	const handleClick = useCallback((item: any) => {
		// If it's the first item (Add to store), show bottom sheet instead of navigating
		if (item.id === 1) {
			// setShowAddSheet(true);
			router.push(item.url as any);
		} else if (item.url) {
			router.push(item.url as any);
		} else if (item.id === 8) {
			setModalVisible(true);
		}
	}, []);

	const handleAddProduct = useCallback(() => {
		setShowAddSheet(false);
		router.push("/(product)/AddProduct");
	}, []);

	const handleAddService = useCallback(() => {
		setShowAddSheet(false);
		router.push("/(product)/AddServices");
	}, []);

	const storeBtns = useMemo(
		() => [
			{ id: 1, label: "Items", logo: Items, url: "/(product)/ItemSection" },
			// { id: 2, label: "Categories", logo: CategoryIcon, url: "/(product)/AllCategories" },
			// { id: 3, label: "Groups", logo: Groups, url: "/(product)/Groups" },
			// { id: 4, label: "Settings", logo: CallSettings, url: "/(call)/CallSettings" },
			{ id: 6, label: "Team", logo: Team, url: "/(account)/ManageStoreTeam" },
			{ id: 7, label: "Escrow", logo: Escrow, url: "/(account)/Escrow" },
			{ id: 5, label: "Analytics", logo: Analytics, url: "/(account)/Analytics" },
			{ id: 9, label: "Verification", logo: Verification },
			{ id: 10, label: "Agreement", logo: Agreement },
			{ id: 8, label: "Calculator", logo: calculator },
			{ id: 4, label: "Settings", logo: settings, url: "/(call)/CallSettings" },
			// { id: 1, label: "Add to store", logo: AddProduct },
		],
		[]
	);

	const [profileImage] = useState<ImagePicker.ImagePickerAsset | null>(null);

	return (
		<View style={{ position: "relative" }}>
			{/* <VendorStoreMap latitude={storeInfo?.latitude ?? 444} longitude={storeInfo?.longitude ?? 6666} /> */}
			<View style={{ height: 250 }} />

			<View style={styles.imageContainer}>
				<View className="relative overflow-hidden items-center" style={styles.imageWrapper}>
					<TouchableOpacity onPress={() => setShowModal(true)}>
						<Image
							source={storeInfo?.logo_image_url ? { uri: storeInfo?.logo_image_url } : profileImage ? profileImage.uri : images.profilePhoto}
							style={styles.profileImagee}
						/>
					</TouchableOpacity>

					{loading && (
						<View style={styles.loadingOverlay}>
							<ActivityIndicator size="large" color={Colors.white.medium2} />
						</View>
					)}
				</View>
			</View>
			<View style={{ position: "relative", backgroundColor: Colors.primary.main, paddingBottom: 24 }}>
				<View
					className="flex-row flex-wrap justify-start items-center space-y-4 bg-black-800 mb-4 rounded-xl px-3 mx-4 py-[10px]"
					style={{ marginTop: 90 }}>
					{storeBtns.map((item) => (
						<TouchableOpacity onPress={() => handleClick(item)} key={item.id} className="items-center flex-col w-[25%] gap-y-1 mb-4">
							<View className={`w-8 h-8 ${item.id === 5 ? "mb-3" : "mb-3"}`}>
								<item.logo />
							</View>
							<Typography size={12} weight="600" color={Colors.white.light} style={{ textAlign: "center" }}>
								{item.label}
							</Typography>
						</TouchableOpacity>
					))}
				</View>
			</View>
			{/* Add Product/Service Bottom Sheet */}
			<Modal
				isVisible={modalVisible}
				animationIn="fadeIn"
				animationOut="fadeOut"
				backdropOpacity={1}
				style={{ margin: 0, padding: 0 }}
				statusBarTranslucent={Platform.OS === "android"}>
				<View
					style={{
						position: "absolute",
						top: 0,
						left: 0,
						right: 0,
						bottom: 0,
						width: "100%",
						height: "100%",
						backgroundColor: "rgba(0, 0, 0, 0.95)",
					}}>
					<View
						style={{
							position: "absolute",
							top: 0,
							left: 0,
							right: 0,
							bottom: 0,
						}}
					/>
					<View style={{ flex: 1, paddingTop: insets.top }}>
						<View className="w-full flex-row justify-between items-center px-4">
							<TopHeader title="Calculator" routeTo={() => setModalVisible(false)} otherStyle={{ paddingHorizontal: 0 }} />
							<Pressable
								style={{
									marginLeft: "auto",
								}}>
								<CalculatorIcon />
							</Pressable>
						</View>

						<View pointerEvents="box-none" style={{ flex: 1, width: "100%", paddingHorizontal: 16 }}>
							<CalculatorPage />
						</View>
					</View>
				</View>
			</Modal>
			<BottomSheetModal visible={showAddSheet} onClose={() => setShowAddSheet(false)} snapPoints={["30%"]} backdropOpacity={0.5}>
				<View>
					<Typography size={20} weight="700" style={{ color: Colors.white.dark, fontFamily: "Nunito", marginBottom: 24 }}>
						What would you like to add?
					</Typography>

					<Pressable onPress={handleAddProduct} style={{ paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: Colors.gray.light }}>
						<Typography size={16} weight="500" style={{ color: Colors.white.mediumLight, fontFamily: "Nunito" }}>
							Add product
						</Typography>
					</Pressable>

					<Pressable onPress={handleAddService} style={{ paddingVertical: 16 }}>
						<Typography size={16} weight="500" style={{ color: Colors.white.mediumLight, fontFamily: "Nunito" }}>
							Add service
						</Typography>
					</Pressable>
				</View>
			</BottomSheetModal>
		</View>
	);
});

// Main APP Component
const VendorsProfile = () => {
	const queryClient = useQueryClient();
	const insets = useSafeAreaInsets();
	const [showModal, setShowModal] = useState<boolean>(false);
	const [loading, setLoading] = useState(false);
	const [showSearch, setShowSearch] = useState<boolean>(false);
	const storeInfo = useSelector((state: RootState) => state.user?.storeInfo as any, shallowEqual);
	const { updateStore } = useStore();
	
	// Safety check: Redirect if storeInfo is missing
	useEffect(() => {
		if (!storeInfo || !storeInfo.id) {
			console.warn('⚠️ VendorsProfile: storeInfo is missing, redirecting to Account');
			showToast('error', 'Store information not found. Please select a store.');
			router.replace('/(tabs)/Account');
		}
	}, [storeInfo]);
	// Check network connectivity
	const networkStatus = useNetworkStatus();
	const isOffline = !networkStatus.isConnected || networkStatus.isInternetReachable === false;

	// Track loading time to detect slow internet
	const [loadingStartTimeProducts, setLoadingStartTimeProducts] = useState<number | null>(null);
	const [loadingStartTimeServices, setLoadingStartTimeServices] = useState<number | null>(null);
	const [isSlowConnectionProducts, setIsSlowConnectionProducts] = useState(false);
	const [isSlowConnectionServices, setIsSlowConnectionServices] = useState(false);
	const SLOW_CONNECTION_THRESHOLD = 8000; // 8 seconds

	// Fetch products separately
	const {
		storeProducts,
		isFetching: isFetchingProducts,
		isFetchingNextPage: isFetchingNextPageProducts,
		hasNextPage: hasNextPageProducts,
		fetchNextPage: fetchNextPageProducts,
		isError: isErrorProducts,
		error: errorProducts,
		refetch: refetchProducts,
	} = useGetStoreProducts({ enabled: true, storeId: storeInfo?.id });

	// Fetch services separately
	const {
		storeServices,
		isFetching: isFetchingServices,
		isFetchingNextPage: isFetchingNextPageServices,
		hasNextPage: hasNextPageServices,
		fetchNextPage: fetchNextPageServices,
		refetch: refetchServices,
		isError: isErrorServices,
		error: errorServices,
	} = useGetServices({ enabled: true, storeId: storeInfo?.id });

	// Track loading start time for products
	useEffect(() => {
		if (isFetchingProducts && !loadingStartTimeProducts) {
			setLoadingStartTimeProducts(Date.now());
			setIsSlowConnectionProducts(false);
		} else if (!isFetchingProducts && loadingStartTimeProducts) {
			setLoadingStartTimeProducts(null);
			setIsSlowConnectionProducts(false);
		}
	}, [isFetchingProducts, loadingStartTimeProducts]);

	// Track loading start time for services
	useEffect(() => {
		if (isFetchingServices && !loadingStartTimeServices) {
			setLoadingStartTimeServices(Date.now());
			setIsSlowConnectionServices(false);
		} else if (!isFetchingServices && loadingStartTimeServices) {
			setLoadingStartTimeServices(null);
			setIsSlowConnectionServices(false);
		}
	}, [isFetchingServices, loadingStartTimeServices]);

	// Detect slow connection for products
	useEffect(() => {
		if (loadingStartTimeProducts && isFetchingProducts && !isOffline) {
			const timer = setTimeout(() => {
				const elapsed = Date.now() - loadingStartTimeProducts;
				if (elapsed >= SLOW_CONNECTION_THRESHOLD && isFetchingProducts) {
					setIsSlowConnectionProducts(true);
				}
			}, SLOW_CONNECTION_THRESHOLD);

			return () => clearTimeout(timer);
		}
	}, [loadingStartTimeProducts, isFetchingProducts, isOffline]);

	// Detect slow connection for services
	useEffect(() => {
		if (loadingStartTimeServices && isFetchingServices && !isOffline) {
			const timer = setTimeout(() => {
				const elapsed = Date.now() - loadingStartTimeServices;
				if (elapsed >= SLOW_CONNECTION_THRESHOLD && isFetchingServices) {
					setIsSlowConnectionServices(true);
				}
			}, SLOW_CONNECTION_THRESHOLD);

			return () => clearTimeout(timer);
		}
	}, [loadingStartTimeServices, isFetchingServices, isOffline]);

	
	// Refetch products and services when storeInfo changes
	useEffect(() => {
		if (storeInfo?.id) {
			// The queries will automatically refetch when storeInfo.id changes
			// because it's part of the query key, but we can also manually refetch
			// to ensure immediate update
			queryClient.refetchQueries({ queryKey: ["storesProducts", storeInfo?.id] });
			queryClient.refetchQueries({ queryKey: ["storesServices", storeInfo?.id] });
		}
	}, [storeInfo?.id, queryClient]);

	// Products data
	const products = useMemo(() => storeProducts?.pages?.flatMap((page) => page?.data?.products ?? []) ?? [], [storeProducts]);

	// Services data
	const services = useMemo(() => {
		const servicesData = storeServices?.pages?.flatMap((page) => page?.data?.services ?? []) ?? [];
		// Handle double-nested structure: unwrap {service: {service: {...}}} to {service: {...}}
		return servicesData.map((item: any) => {
			// If we have nested service.service, unwrap it
			if (item?.service?.service) {
				return {
					service: item.service.service,
					images: item.service.images || item.images,
					// Preserve other properties
					...Object.keys(item)
						.filter((key) => key !== "service")
						.reduce((acc, key) => ({ ...acc, [key]: item[key] }), {}),
				};
			}
			// Otherwise return as-is
			return item;
		});
	}, [storeServices]);

	// Create error states for products and services (after products/services are defined)
	const offlineErrorProducts =
		isOffline && (!products || products.length === 0)
			? {
					code: "ERR_NETWORK",
					message: "No internet connection",
					isAxiosError: true,
				}
			: null;

	const slowConnectionErrorProducts =
		isSlowConnectionProducts && isFetchingProducts && (!products || products.length === 0)
			? {
					code: "ECONNABORTED",
					message: "Connection is taking too long. Your internet may be slow.",
					isAxiosError: true,
				}
			: null;

	const displayErrorProducts = offlineErrorProducts || slowConnectionErrorProducts || errorProducts;
	const shouldShowErrorProducts = isOffline || isSlowConnectionProducts || isErrorProducts;

	const offlineErrorServices =
		isOffline && (!services || services.length === 0)
			? {
					code: "ERR_NETWORK",
					message: "No internet connection",
					isAxiosError: true,
				}
			: null;

	const slowConnectionErrorServices =
		isSlowConnectionServices && isFetchingServices && (!services || services.length === 0)
			? {
					code: "ECONNABORTED",
					message: "Connection is taking too long. Your internet may be slow.",
					isAxiosError: true,
				}
			: null;

	const displayErrorServices = offlineErrorServices || slowConnectionErrorServices || errorServices;
	const shouldShowErrorServices = isOffline || isSlowConnectionServices || isErrorServices;

	// Animation values for map reveal
	const lastScrollY = useRef(0);
	const translateY = useRef(new Animated.Value(0)).current;
	const [isMapRevealed, setIsMapRevealed] = useState(false);
	const isMapRevealedRef = useRef(false);
	const [canSwipeDown, setCanSwipeDown] = useState(true);
	const currentTranslateY = useRef(0);
	const panStartY = useRef(0);

	// Animation values for bottom card
	const bottomCardOpacity = useRef(new Animated.Value(0)).current;
	const bottomCardTranslateY = useRef(new Animated.Value(100)).current;

	// Android-specific swipe-down gesture values using reanimated
	const androidSwipeDownTranslateY = useSharedValue(0);
	const androidPrevTranslateY = useSharedValue(0);
	const isAtTop = useSharedValue(true); // Track if at top of scroll
	const isMapRevealedShared = useSharedValue(false); // Track map revealed state for Android gesture

	// Android-specific bottom card animation values
	const androidBottomCardOpacity = useSharedValue(0);
	const androidBottomCardTranslateY = useSharedValue(100);

	// Keep ref in sync with state
	useEffect(() => {
		isMapRevealedRef.current = isMapRevealed;
		// Update shared value for Android gesture
		if (Platform.OS === "android") {
			isMapRevealedShared.value = isMapRevealed;
		}
	}, [isMapRevealed]);

	// Update bottom card visibility based on map reveal progress
	useEffect(() => {
		// Guard: Only add listener if translateY is available and has addListener method
		if (!translateY || typeof translateY.addListener !== "function") {
			return;
		}

		let listenerId: string | number | null = null;
		let isMounted = true;

		try {
			// Listen to translateY changes to sync with map reveal animation
			listenerId = translateY.addListener(({ value }: { value: number }) => {
				// Only update if component is still mounted
				if (!isMounted) return;

				const screenHeight = Dimensions.get("window").height;
				// Calculate progress: 0 when map is hidden, 1 when fully revealed
				const progress = Math.min(Math.max(value / screenHeight, 0), 1);

				// Animate bottom card based on map reveal progress
				const targetOpacity = progress;
				const targetTranslateY = (1 - progress) * 100; // Slide up as map reveals

				// Use setValue with try-catch to prevent errors if animated values are disposed
				try {
					bottomCardOpacity.setValue(targetOpacity);
					bottomCardTranslateY.setValue(targetTranslateY);
				} catch (error) {
					// Animated values might be disposed, ignore silently
					console.warn("Animated value setValue failed (likely disposed):", error);
				}
			});
		} catch (error) {
			console.warn("Error adding translateY listener:", error);
			listenerId = null;
		}

		return () => {
			isMounted = false;

			// Cleanup: Remove listener if it was successfully added
			if (listenerId !== null && translateY && typeof translateY.removeListener === "function") {
				try {
					translateY.removeListener(listenerId);
				} catch (error) {
					// Listener might already be removed or translateY might be disposed
					console.warn("Error removing translateY listener:", error);
				}
			}
		};
	}, [translateY, bottomCardOpacity, bottomCardTranslateY]);

	const goBack = useCallback(() => {
		// Check if map is revealed, close it first
		const revealThreshold = Dimensions.get("window").height * 0.1;
		const isMapActuallyRevealed = isMapRevealedRef.current || currentTranslateY.current > revealThreshold;

		if (isMapActuallyRevealed) {
			// If map is revealed, close it first
			if (Platform.OS === "ios") {
				setCanSwipeDown(false);
				translateY.stopAnimation();
				translateY.flattenOffset();
				translateY.setValue(0);
				translateY.setOffset(0);
				setIsMapRevealed(false);
				currentTranslateY.current = 0;
			} else {
				translateY.flattenOffset();
				Animated.timing(translateY, {
					toValue: 0,
					duration: 300,
					useNativeDriver: true,
					easing: Easing.bezier(0.25, 0.1, 0.25, 1),
				}).start(() => {
					setIsMapRevealed(false);
					currentTranslateY.current = 0;
					translateY.setOffset(0);
					translateY.setValue(0);
				});
			}
		} else {
			router.back();
		}
	}, [translateY]);

	// Android-specific swipe-down gesture handlers
	const disableScrolling = useCallback(() => {
		if (scrollableTabViewRef.current) {
			const scrollView = scrollableTabViewRef.current.getScrollView?.();
			if (scrollView) {
				scrollView.setNativeProps({ scrollEnabled: false });
			}
		}
	}, []);

	const enableScrolling = useCallback(() => {
		if (scrollableTabViewRef.current) {
			const scrollView = scrollableTabViewRef.current.getScrollView?.();
			if (scrollView) {
				scrollView.setNativeProps({ scrollEnabled: true });
			}
		}
	}, []);

	const androidSwipeDownGesture = useMemo(() => {
		if (Platform.OS !== "android") return null;

		return Gesture.Pan()
			.minDistance(5)
			.activeOffsetY(5)
			.failOffsetY(-5)
			.failOffsetX(30)
			.enabled(true)
			.shouldCancelWhenOutside(false)
			.withTestId("android-swipe-down-header")
			.onStart(() => {
				"worklet";
				if (!isAtTop.value || isMapRevealedShared.value) {
					return;
				}
				androidPrevTranslateY.value = androidSwipeDownTranslateY.value;
				runOnJS(disableScrolling)();
			})
			.onUpdate((event) => {
				"worklet";
				if (isAtTop.value && !isMapRevealedShared.value && event.translationY > 0) {
					const maxTranslation = height;
					const currentTranslation = Math.min(androidPrevTranslateY.value + event.translationY, maxTranslation);
					androidSwipeDownTranslateY.value = currentTranslation;

					const progress = Math.min(currentTranslation / height, 1);
					androidBottomCardOpacity.value = progress;
					androidBottomCardTranslateY.value = (1 - progress) * 100;
				} else if (event.translationY < -10) {
					runOnJS(enableScrolling)();
					androidSwipeDownTranslateY.value = withSpring(0, {
						damping: 15,
						stiffness: 150,
					});
					androidBottomCardOpacity.value = withSpring(0, {
						damping: 15,
						stiffness: 150,
					});
					androidBottomCardTranslateY.value = withSpring(100, {
						damping: 15,
						stiffness: 150,
					});
				}
			})
			.onEnd((event) => {
				"worklet";
				runOnJS(enableScrolling)();

				const swipeThreshold = 120;
				const velocityThreshold = 800;
				const shouldNavigate = event.translationY > swipeThreshold || (event.translationY > 60 && event.velocityY > velocityThreshold);

				if (shouldNavigate && event.translationY > 0) {
					androidSwipeDownTranslateY.value = withSpring(height, {
						damping: 15,
						stiffness: 150,
					});
					androidBottomCardOpacity.value = withSpring(1, {
						damping: 15,
						stiffness: 150,
					});
					androidBottomCardTranslateY.value = withSpring(0, {
						damping: 15,
						stiffness: 150,
					});
				} else {
					androidSwipeDownTranslateY.value = withSpring(0, {
						damping: 15,
						stiffness: 150,
					});
					androidBottomCardOpacity.value = withSpring(0, {
						damping: 15,
						stiffness: 150,
					});
					androidBottomCardTranslateY.value = withSpring(100, {
						damping: 15,
						stiffness: 150,
					});
				}
			})
			.onFinalize(() => {
				"worklet";
				runOnJS(enableScrolling)();
				if (androidSwipeDownTranslateY.value > 0 && androidSwipeDownTranslateY.value < 100) {
					androidSwipeDownTranslateY.value = withSpring(0, {
						damping: 15,
						stiffness: 150,
					});
					androidBottomCardOpacity.value = withSpring(0, {
						damping: 15,
						stiffness: 150,
					});
					androidBottomCardTranslateY.value = withSpring(100, {
						damping: 15,
						stiffness: 150,
					});
				}
			});
	}, [height, disableScrolling, enableScrolling]);

	// Android animated style for swipe-down
	const androidAnimatedStyle = useAnimatedStyle(() => {
		if (Platform.OS !== "android") return {};

		return {
			transform: [{ translateY: androidSwipeDownTranslateY.value }],
		};
	}, []);

	// Android animated style for bottom card
	const androidBottomCardAnimatedStyle = useAnimatedStyle(() => {
		if (Platform.OS !== "android") return {};

		return {
			opacity: androidBottomCardOpacity.value,
			transform: [{ translateY: androidBottomCardTranslateY.value }],
		};
	}, []);

	const handleCloseMapIOS = useCallback(
		(shouldClose: boolean, velocity?: number) => {
			setCanSwipeDown(false);
			translateY.stopAnimation();
			translateY.flattenOffset();
			translateY.setValue(0);
			translateY.setOffset(0);
			setIsMapRevealed(false);
			currentTranslateY.current = 0;
			setTimeout(() => setCanSwipeDown(true), 200);
		},
		[translateY]
	);

	const handleCloseMapAndroid = useCallback(
		(currentValue: number) => {
			translateY.flattenOffset();
			Animated.timing(translateY, {
				toValue: 0,
				duration: 300,
				useNativeDriver: true,
				easing: Easing.bezier(0.25, 0.1, 0.25, 1),
			}).start(() => {
				setIsMapRevealed(false);
				currentTranslateY.current = 0;
				translateY.setOffset(0);
				translateY.setValue(0);
			});
		},
		[translateY]
	);

	const handleRevealMap = useCallback(
		(currentValue: number, finalTransY: number) => {
			const revealThreshold = height * 0.15;
			const draggedDown = finalTransY > 0 || currentValue > 0;

			if (currentValue >= revealThreshold || (draggedDown && currentValue > 50)) {
				Animated.spring(translateY, {
					toValue: height,
					useNativeDriver: true,
					tension: 50,
					friction: 8,
				}).start(() => {
					setIsMapRevealed(true);
					currentTranslateY.current = height;
					translateY.setOffset(height);
					translateY.setValue(0);
				});
			} else {
				Animated.spring(translateY, {
					toValue: 0,
					useNativeDriver: true,
					tension: 50,
					friction: 8,
				}).start(() => {
					currentTranslateY.current = 0;
					translateY.setOffset(0);
					translateY.setValue(0);
				});
			}
		},
		[translateY, height]
	);

	// PanResponder for drag down gesture (iOS only)
	const panResponder = useRef(
		PanResponder.create({
			// iOS: Don't capture on start - let ScrollView handle initial touches
			// Android: Disabled - no swipe down functionality
			onStartShouldSetPanResponder: () => false,
			onStartShouldSetPanResponderCapture: () => false,
			// Only capture when we detect a downward swipe at the top (iOS only)
			onMoveShouldSetPanResponder: (evt, gestureState) => {
				// Disable for Android
				if (Platform.OS === "android") {
					return false;
				}
				// iOS: Only handle if at top of scroll and can swipe down
				if ((canSwipeDown || isMapRevealed) && lastScrollY.current <= 0) {
					const { dy } = gestureState;
					// iOS: Only capture downward swipes with sufficient movement (10px)
					if (dy > 10) {
						// Disable scrolling only when we're handling the gesture
						if (scrollableTabViewRef.current) {
							const scrollView = scrollableTabViewRef.current.getScrollView?.();
							if (scrollView) {
								scrollView.setNativeProps({
									scrollEnabled: false,
									bounces: false,
									alwaysBounceVertical: false,
								});
							}
						}
						return true;
					}
				}
				return false;
			},
			onMoveShouldSetPanResponderCapture: () => false,
			onPanResponderGrant: (evt, gestureState) => {
				panStartY.current = currentTranslateY.current;
				translateY.setOffset(panStartY.current);
				translateY.setValue(0);
			},
			onPanResponderMove: (evt, gestureState) => {
				const { dy } = gestureState;
				const newValue = panStartY.current + dy;

				if (isMapRevealedRef.current && dy > 0) {
					const overshoot = newValue - height;
					const resistance = overshoot > 0 ? height + overshoot * 0.25 : newValue;
					translateY.setValue(Math.max(0, resistance) - panStartY.current);
					currentTranslateY.current = Math.max(0, resistance);
				} else if (!isMapRevealedRef.current && dy > 0) {
					const overshoot = newValue - height;
					const resistance = overshoot > 0 ? height + overshoot * 0.25 : newValue;
					const clampedValue = Math.max(0, Math.min(height * 1.15, resistance));
					translateY.setValue(clampedValue - panStartY.current);
					currentTranslateY.current = clampedValue;
				}
			},
			onPanResponderRelease: (evt, gestureState) => {
				const { dy, vy } = gestureState;
				const currentValue = currentTranslateY.current;
				const velocity = vy * 1000;

				translateY.flattenOffset();

				// Always re-enable scrolling on release
				if (scrollableTabViewRef.current) {
					const scrollView = scrollableTabViewRef.current.getScrollView?.();
					if (scrollView) {
						scrollView.setNativeProps({ scrollEnabled: true });
					}
				}

				if (isMapRevealedRef.current) {
					if (Platform.OS === "ios") {
						handleCloseMapIOS(true, velocity);
					} else {
						handleCloseMapAndroid(currentValue);
					}
				} else {
					handleRevealMap(currentValue, dy);
				}
			},
			onPanResponderTerminate: (evt, gestureState) => {
				// Always re-enable scrolling if gesture is terminated
				if (scrollableTabViewRef.current) {
					const scrollView = scrollableTabViewRef.current.getScrollView?.();
					if (scrollView) {
						scrollView.setNativeProps({ scrollEnabled: true });
					}
				}
				translateY.flattenOffset();
			},
			// Allow native ScrollView to handle scrolling when we're not handling the gesture
			onShouldBlockNativeResponder: () => false,
		})
	).current;

	const handleMapScroll = useCallback(
		(event: any) => {
			const offsetY = event.nativeEvent?.contentOffset?.y || 0;
			const currentScroll = offsetY;
			const prevScroll = lastScrollY.current;
			lastScrollY.current = currentScroll;

			// Update Android shared value for scroll position
			if (Platform.OS === "android") {
				const wasAtTop = isAtTop.value;
				isAtTop.value = currentScroll <= 0;
				// If we scrolled away from top, reset swipe translation and re-enable scrolling
				if (wasAtTop && currentScroll > 0 && androidSwipeDownTranslateY.value > 0) {
					androidSwipeDownTranslateY.value = 0;
					enableScrolling();
				}
			}

			if (Platform.OS === "ios") {
				if (isMapRevealed && !canSwipeDown) {
					return;
				}
			}

			if (!isMapRevealed) {
				// Map is closed - always allow swiping down to reveal
				setCanSwipeDown(true);
				// Always keep scrolling enabled - let PanResponder handle gesture detection
				// Don't disable scrolling here, it causes hangs
				if (scrollableTabViewRef.current) {
					const scrollView = scrollableTabViewRef.current.getScrollView?.();
					if (scrollView) {
						scrollView.setNativeProps({ scrollEnabled: true });
					}
				}
			} else {
				// Map is revealed - only allow closing when at top
				setCanSwipeDown(currentScroll <= 0);
				// Always keep scrolling enabled when map is revealed
				if (scrollableTabViewRef.current) {
					const scrollView = scrollableTabViewRef.current.getScrollView?.();
					if (scrollView) {
						scrollView.setNativeProps({ scrollEnabled: true });
					}
				}
			}

			if (Platform.OS === "android" && isMapRevealed && currentScroll > 50 && prevScroll <= 50) {
				translateY.flattenOffset();
				Animated.timing(translateY, {
					toValue: 0,
					duration: 600,
					useNativeDriver: true,
					easing: Easing.bezier(0.25, 0.1, 0.25, 1),
				}).start(() => {
					setIsMapRevealed(false);
					currentTranslateY.current = 0;
					translateY.setOffset(0);
					translateY.setValue(0);
				});
			}
		},
		[isMapRevealed, translateY, height, canSwipeDown]
	);

	const closeMap = useCallback(() => {
		setCanSwipeDown(false);
		translateY.flattenOffset();
		Animated.timing(translateY, {
			toValue: 0,
			duration: 350,
			useNativeDriver: true,
			easing: Easing.bezier(0.25, 0.1, 0.25, 1),
		}).start(() => {
			setIsMapRevealed(false);
			currentTranslateY.current = 0;
			translateY.setOffset(0);
			translateY.setValue(0);
		});
	}, [translateY]);

	const toggleMap = useCallback(() => {
		if (Platform.OS === "android") {
			// Android: Toggle using reanimated shared values
			const currentValue = androidSwipeDownTranslateY.value;
			const isCurrentlyDown = currentValue > height * 0.3; // Consider "down" if more than 30% of screen

			if (isCurrentlyDown) {
				// Bring page up completely
				androidSwipeDownTranslateY.value = withTiming(0, {
					duration: 300,
				});
				androidBottomCardOpacity.value = withTiming(0, {
					duration: 300,
				});
				androidBottomCardTranslateY.value = withTiming(100, {
					duration: 300,
				});
				androidPrevTranslateY.value = 0;
			} else {
				// Bring page down completely - use full height like iOS
				androidSwipeDownTranslateY.value = withTiming(height, {
					duration: 300,
				});
				androidBottomCardOpacity.value = withTiming(1, {
					duration: 300,
				});
				androidBottomCardTranslateY.value = withTiming(0, {
					duration: 300,
				});
				androidPrevTranslateY.value = height;
			}
			return;
		}

		// iOS: Original implementation
		if (isMapRevealed) {
			closeMap();
		} else {
			setCanSwipeDown(false);
			translateY.stopAnimation();
			translateY.flattenOffset();

			Animated.spring(translateY, {
				toValue: height,
				useNativeDriver: true,
				tension: 50,
				friction: 8,
			}).start(() => {
				setIsMapRevealed(true);
				currentTranslateY.current = height;
				translateY.setOffset(height);
				translateY.setValue(0);
				setTimeout(() => setCanSwipeDown(true), 200);
			});
		}
	}, [translateY, height, isMapRevealed, closeMap]);

	const handleSelect = useCallback(
		async (mode: "gallery" | "camera") => {
			try {
				const result = await globalProfileImage(mode);
				if (!result?.canceled && result?.assets && result.assets.length > 0) {
					const asset = result.assets[0];
					setShowModal(false);
					const compressedImage = await ImageManipulator.manipulateAsync(asset.uri, [{ resize: { width: 800 } }], {
						compress: 0.7,
						format: ImageManipulator.SaveFormat.JPEG,
					});
					setLoading(true);
					const data = await uploadStoreProfileImage(compressedImage);
					updateStore({ id: storeInfo?.id, data: { logo_image_id: data } });
				}
			} catch (err: any) {
				showToast("error", err?.message ?? "An error occurred");
				setShowModal(false);
			} finally {
				setLoading(false);
			}
		},
		[updateStore, storeInfo?.id]
	);

	const [mainTabIndex, setMainTabIndex] = useState(0);
	const mainTabIndexRef = useRef(0);

	// Scroll refs for each tab - used for map gesture and getScrollView compatibility
	const productsScrollRef = useRef<ScrollView>(null);
	const servicesScrollRef = useRef<ScrollView>(null);
	const reviewsScrollRef = useRef<ScrollView>(null);
	const businessScrollRef = useRef<ScrollView>(null);
	const tabScrollRefs = [productsScrollRef, servicesScrollRef, reviewsScrollRef, businessScrollRef];

	// Compatibility ref for map gesture handlers (getScrollView)
	const scrollableTabViewRef = useRef({
		getScrollView: () => tabScrollRefs[mainTabIndexRef.current]?.current ?? null,
	});

	useEffect(() => {
		mainTabIndexRef.current = mainTabIndex;
	}, [mainTabIndex]);

	// Handle scroll logic for both Products (index 0) and Services (index 1) tabs
	const handleScrollEnd = useCallback(() => {
		const idx = mainTabIndexRef.current;
		if (idx === 0 && hasNextPageProducts && !isFetchingProducts) {
			fetchNextPageProducts();
		} else if (idx === 1 && hasNextPageServices && !isFetchingServices) {
			fetchNextPageServices();
		}
	}, [hasNextPageProducts, isFetchingProducts, fetchNextPageProducts, hasNextPageServices, isFetchingServices, fetchNextPageServices]);

	const handleScroll = useCallback(
		(event: any) => {
			const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
			const paddingToBottom = 20;
			const isCloseToBottom = layoutMeasurement.height + contentOffset.y >= contentSize.height - paddingToBottom;
			const idx = mainTabIndexRef.current;

			if (isCloseToBottom && idx === 0 && hasNextPageProducts && !isFetchingProducts) {
				fetchNextPageProducts();
			} else if (isCloseToBottom && idx === 1 && hasNextPageServices && !isFetchingServices) {
				fetchNextPageServices();
			}
			handleMapScroll(event);
		},
		[
			hasNextPageProducts,
			isFetchingProducts,
			fetchNextPageProducts,
			hasNextPageServices,
			isFetchingServices,
			fetchNextPageServices,
			handleMapScroll,
		]
	);

	// Memoize header component with Android gesture wrapper
	const headerComponent = useMemo(() => {
		const headerContent = <Header setShowModal={setShowModal} loading={loading} storeInfo={storeInfo} />;

		// Android: Wrap header with GestureDetector for swipe-down
		if (Platform.OS === "android" && androidSwipeDownGesture) {
			return (
				<GestureDetector gesture={androidSwipeDownGesture}>
					<View style={{ flex: 1, width: "100%" }} collapsable={false}>
						{headerContent}
					</View>
				</GestureDetector>
			);
		}

		return headerContent;
	}, [setShowModal, loading, storeInfo, androidSwipeDownGesture]);

	// Show search icon only on Products (0) or Services (1) tabs
	const shouldShowSearchIcon = mainTabIndex === 0 || mainTabIndex === 1;

	// Main tabs for SwipeableTabs (Products, Services, Reviews, Business profile)
	const mainTabs = useMemo(
		() => [
			{ id: 0, label: `Products (${products.length})`, key: "products" },
			{ id: 1, label: `Services (${services.length})`, key: "services" },
			{ id: 2, label: "Reviews (0)", key: "reviews" },
			{ id: 3, label: "Business profile", key: "business" },
		],
		[products.length, services.length]
	);

	// Render scene with ScrollView wrapper for scroll refs and map gesture
	const renderMainScene = useCallback(
		(tabId: number) => {
			const scrollProps = {
				onScroll: handleScroll,
				onMomentumScrollEnd: handleScrollEnd,
				scrollEventThrottle: 16,
				showsVerticalScrollIndicator: false,
			};
			switch (tabId) {
				case 0:
					return (
						<ScrollView ref={productsScrollRef} {...scrollProps} contentContainerStyle={{ flexGrow: 1 }}>
							<Product
								items={products}
								isFetching={isFetchingProducts}
								isFetchingNextPage={isFetchingNextPageProducts}
								hasNextPage={hasNextPageProducts}
								fetchNextPage={fetchNextPageProducts}
								isError={shouldShowErrorProducts}
								error={displayErrorProducts}
								refetch={refetchProducts}
								isOffline={isOffline}
								shouldShowErrorProducts={shouldShowErrorProducts}
								displayErrorProducts={displayErrorProducts}
								refetchProducts={refetchProducts}
								showSearch={showSearch}
								onSwipeToNextMainTab={() => {
									setMainTabIndex(1);
									mainTabIndexRef.current = 1;
								}}
							/>
						</ScrollView>
					);
				case 1:
					return (
						<ScrollView ref={servicesScrollRef} {...scrollProps} contentContainerStyle={{ flexGrow: 1 }}>
							<Service
								items={services}
								isFetching={isFetchingServices}
								isFetchingNextPage={isFetchingNextPageServices}
								hasNextPage={hasNextPageServices}
								fetchNextPage={fetchNextPageServices}
								isError={shouldShowErrorServices}
								error={displayErrorServices}
								refetch={refetchServices}
								isOffline={isOffline}
								shouldShowErrorServices={shouldShowErrorServices}
								displayErrorServices={displayErrorServices}
								refetchServices={refetchServices}
								showSearch={showSearch}
								onSwipeToNextMainTab={() => {
									setMainTabIndex(2);
									mainTabIndexRef.current = 2;
								}}
								onSwipeToPrevMainTab={() => {
									setMainTabIndex(0);
									mainTabIndexRef.current = 0;
								}}
							/>
						</ScrollView>
					);
				case 2:
					return (
						<ScrollView ref={reviewsScrollRef} {...scrollProps} contentContainerStyle={{ flexGrow: 1 }}>
							<Review />
						</ScrollView>
					);
				case 3:
					return (
						<ScrollView ref={businessScrollRef} {...scrollProps} contentContainerStyle={{ flexGrow: 1 }}>
							<BusinessProfileTab storeInfo={storeInfo} storeProduct={products} />
						</ScrollView>
					);
				default:
					return null;
			}
		},
		[
			products,
			services,
			storeInfo,
			isFetchingProducts,
			isFetchingNextPageProducts,
			hasNextPageProducts,
			fetchNextPageProducts,
			shouldShowErrorProducts,
			displayErrorProducts,
			refetchProducts,
			isFetchingServices,
			isFetchingNextPageServices,
			hasNextPageServices,
			fetchNextPageServices,
			shouldShowErrorServices,
			displayErrorServices,
			refetchServices,
			isOffline,
			showSearch,
			handleScroll,
			handleScrollEnd,
		]
	);

	// Background map component - same structure as UsersProfile
	const backgroundMapComponent = useMemo(
		() => (
			<View style={styles.backgroundMapWrapper}>
				<VendorStoreMap
					latitude={storeInfo?.latitude ?? 444}
					longitude={storeInfo?.longitude ?? 6666}
					height={height}
					mainStoreImageUrl={(storeInfo as any)?.logo_image_url || (storeInfo as any)?.image_url}
				/>
			</View>
		),
		[storeInfo?.latitude, storeInfo?.longitude, height, (storeInfo as any)?.logo_image_url, (storeInfo as any)?.image_url]
	);

	return (
		// <GestureHandlerRootView style={{ flex: 1 }}>
		<View style={styles.container}>
			{/* Fixed Background Map - Always visible */}
			{backgroundMapComponent}
			{/* Fixed Top Navigation - Back Button and Expand Arrows */}
			<View className="flex-row justify-between items-center absolute w-full px-4" style={styles.navPosition}>
				<BackButton handlePress={goBack} otherStyles="bg-[#141414]" />
				{/* <Pressable onPress={toggleMap} className={`bg-[#141414] flex items-center justify-center w-10 h-10 rounded-full`}>
					<FontAwesome5 name="expand-arrows-alt" size={18} color={Colors.white.light} />
				</Pressable> */}
			</View>
			{/* Bottom Kitchen Card - Appears as map is revealed */}
			{Platform.OS === "android" ? (
				<AnimatedReanimated.View
					style={[
						{
							position: "absolute",
							bottom: 0,
							left: 0,
							right: 0,
							zIndex: 10000,
							elevation: 10000,
							width: "100%",
						},
						androidBottomCardAnimatedStyle,
					]}
					pointerEvents="box-none">
					<Pressable style={[styles.bottomKitchenCard, { paddingBottom: Math.max(insets.bottom, 12) }]} pointerEvents="auto" onPress={toggleMap}>
						<View style={styles.bottomKitchenCardContent}>
							<Image
								source={
									(storeInfo as any)?.logo_image_url
										? { uri: (storeInfo as any).logo_image_url }
										: (storeInfo as any)?.image_url
											? { uri: (storeInfo as any).image_url }
											: images.newRice
								}
								style={styles.bottomKitchenCardImage}
							/>
							<View style={styles.bottomKitchenCardInfo}>
								<Typography
									size={16}
									weight="700"
									numberOfLines={1}
									style={{ color: Colors.white.mediumLight, textTransform: "capitalize", fontFamily: "Nunito" }}>
									{storeInfo?.name ?? "Store"}
								</Typography>
								<View style={{ flexDirection: "row", alignItems: "center", marginTop: 4, gap: 8 }}>
									<View style={{ flexDirection: "row", alignItems: "center" }}>
										<Typography size={12} weight="400" style={{ color: Colors.gray.medium, fontFamily: "Nunito", marginRight: 4 }}>
											{`${(storeInfo as any)?.rating ?? 4.5}`}
										</Typography>
										<ColoredStar />
									</View>
									{/* Products Count */}
									<View className="flex-row items-center" style={{ gap: 4, marginLeft: 8 }}>
										<BagIcon width={14} height={14} color={Colors.gray.medium} />
										<Typography size={12} weight="400" style={{ color: Colors.gray.medium, fontFamily: "Nunito" }}>
											{products.length}
										</Typography>
									</View>
									{/* Services Count */}
									<View className="flex-row items-center" style={{ gap: 4, marginLeft: 8 }}>
										<FontAwesome5 name="briefcase" size={14} color={Colors.gray.medium} />
										<Typography size={12} weight="400" style={{ color: Colors.gray.medium, fontFamily: "Nunito" }}>
											{services.length}
										</Typography>
									</View>
								</View>
							</View>
						</View>
					</Pressable>
				</AnimatedReanimated.View>
			) : (
				<Animated.View
					style={[
						{
							position: "absolute",
							bottom: 0,
							left: 0,
							right: 0,
							zIndex: 10000,
							elevation: 10000,
							width: "100%",
						},
						{
							opacity: bottomCardOpacity,
							transform: [{ translateY: bottomCardTranslateY }],
						},
					]}
					pointerEvents="box-none">
					<Pressable style={[styles.bottomKitchenCard, { paddingBottom: Math.max(insets.bottom, 12) }]} pointerEvents="auto" onPress={closeMap}>
						<View style={styles.bottomKitchenCardContent}>
							<Image
								source={
									(storeInfo as any)?.logo_image_url
										? { uri: (storeInfo as any).logo_image_url }
										: (storeInfo as any)?.image_url
											? { uri: (storeInfo as any).image_url }
											: images.newRice
								}
								style={styles.bottomKitchenCardImage}
							/>
							<View style={styles.bottomKitchenCardInfo}>
								<Typography
									size={16}
									weight="700"
									numberOfLines={1}
									style={{ color: Colors.white.mediumLight, textTransform: "capitalize", fontFamily: "Nunito" }}>
									{storeInfo?.name ?? "Store"}
								</Typography>
								<View style={{ flexDirection: "row", alignItems: "center", marginTop: 4, gap: 8 }}>
									<View style={{ flexDirection: "row", alignItems: "center" }}>
										<Typography size={12} weight="400" style={{ color: Colors.gray.medium, fontFamily: "Nunito", marginRight: 4 }}>
											{`${(storeInfo as any)?.rating ?? 4.5}`}
										</Typography>
										<ColoredStar />
									</View>
									{/* Products Count */}
									<View className="flex-row items-center" style={{ gap: 4, marginLeft: 8 }}>
										<BagIcon width={14} height={14} color={Colors.gray.medium} />
										<Typography size={12} weight="400" style={{ color: Colors.gray.medium, fontFamily: "Nunito" }}>
											{products.length}
										</Typography>
									</View>
									{/* Services Count */}
									<View className="flex-row items-center" style={{ gap: 4, marginLeft: 8 }}>
										<FontAwesome5 name="briefcase" size={14} color={Colors.gray.medium} />
										<Typography size={12} weight="400" style={{ color: Colors.gray.medium, fontFamily: "Nunito" }}>
											{services.length}
										</Typography>
									</View>
								</View>
							</View>
						</View>
					</Pressable>
				</Animated.View>
			)}
			{Platform.OS === "android" ? (
				<AnimatedReanimated.View style={[{ flex: 1, zIndex: 1, backgroundColor: "transparent" }, androidAnimatedStyle]}>
					<Animated.View style={{ flex: 1 }}>
						<StatusBar style="light" />
						{/* Linear Gradient overlay - transparent at top, black at bottom */}
						<LinearGradient
							colors={["transparent", "rgba(0,0,0,0.25)", "rgba(0,0,0,0.5)", "rgba(0,0,0,0.8)", Colors.primary.main]}
							locations={[0, 0.12, 0.22, 0.32, 0.42]}
							start={{ x: 0, y: 0 }}
							end={{ x: 0, y: 1 }}
							style={StyleSheet.absoluteFill}
							pointerEvents="none"
						/>
						<View style={{ flex: 1 }}>
							{headerComponent}
							<VendorProfileMainTabs
								tabs={mainTabs}
								activeTab={mainTabIndex}
								onTabChange={(id) => {
									setMainTabIndex(id);
									mainTabIndexRef.current = id;
								}}
								renderScene={renderMainScene}
								tabsStyle={styles.tabsStyle}
								tabStyle={styles.tabStyle}
								textStyle={styles.textStyle}
								textActiveStyle={styles.textActiveStyle}
								searchIconContainer={styles.searchIconContainer}
								shouldShowSearchIcon={shouldShowSearchIcon}
								showSearch={showSearch}
								onSearchPress={() => setShowSearch(!showSearch)}
							/>
						</View>
					</Animated.View>
				</AnimatedReanimated.View>
			) : (
				<Animated.View
					style={[{ flex: 1, zIndex: 1, backgroundColor: "transparent" }, { transform: [{ translateY }] }]}
					{...panResponder.panHandlers}>
					<Animated.View style={{ flex: 1 }}>
						<StatusBar style="light" />
						{/* Linear Gradient overlay - transparent at top, black at bottom */}
						<LinearGradient
							colors={["transparent", "rgba(0,0,0,0.25)", "rgba(0,0,0,0.5)", "rgba(0,0,0,0.8)", Colors.primary.main]}
							locations={[0, 0.12, 0.22, 0.32, 0.42]}
							start={{ x: 0, y: 0 }}
							end={{ x: 0, y: 1 }}
							style={StyleSheet.absoluteFill}
							pointerEvents="none"
						/>
						<View style={{ flex: 1 }}>
							{headerComponent}
							<VendorProfileMainTabs
								tabs={mainTabs}
								activeTab={mainTabIndex}
								onTabChange={(id) => {
									setMainTabIndex(id);
									mainTabIndexRef.current = id;
								}}
								renderScene={renderMainScene}
								tabsStyle={styles.tabsStyle}
								tabStyle={styles.tabStyle}
								textStyle={styles.textStyle}
								textActiveStyle={styles.textActiveStyle}
								searchIconContainer={styles.searchIconContainer}
								shouldShowSearchIcon={shouldShowSearchIcon}
								showSearch={showSearch}
								onSearchPress={() => setShowSearch(!showSearch)}
							/>
						</View>
					</Animated.View>
				</Animated.View>
			)}
			<ProfileImage showModal={showModal} handleSelect={handleSelect} setShowModal={setShowModal} />
		</View>
		// </GestureHandlerRootView>
	);
};

export default React.memo(VendorsProfile);
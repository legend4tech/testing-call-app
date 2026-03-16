import Info from "@/assets/svgs/info-circle.svg";
import BackButton from "@/components/buttons/BackButton";
import Typography from "@/components/formatting/Typography";
import { SearchIcon } from "@/components/icons/SearchIcon";
import FloatingActionButton from "@/components/ui/homeModules/FloatingActionButton";
import MainSearchBar from "@/components/ui/MainSearchBar";
import Wrapper from "@/components/ui/Wrapper";
import { BottomSheetModal } from "@/components/ui/CustomBottomSheet";
import { Colors } from "@/constants/Colors";
import Icons from "@/constants/Icons";
import { formatTimeandDate } from "@/helpers/utils/utils";
import { useStore } from "@/hooks/store/useStore";
import { router, useFocusEffect } from "expo-router";
import React, { useState, useMemo, useCallback, useRef, useEffect } from "react";
import { View, TouchableOpacity, ScrollView, FlatList, Image, ActivityIndicator, StyleSheet } from "react-native";
import ScrollableTabView from "@itenl/react-native-scrollable-tabview";
import Images from "@/constants/images";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import useGetStoreProducts from "@/hooks/products/useGetStoreProducts";
import useGetServices from "@/hooks/services/useGetServices";
import useGetProductCategories from "@/hooks/products/useGetProductCategories";
import useGetStoreItems from "@/hooks/store/useGetStoreItems";
import BlockUserModal from "@/components/modals/BlockUserModal";
import EmptyList from "@/components/ui/EmptyList";
import AboutItems from "@/components/bottomsheet/AboutItems";
import AboutCategory from "@/components/bottomsheet/AboutCategory";
import AboutGroup from "@/components/bottomsheet/AboutGroup";

type TabType = "Items" | "Categories" | "Groups";

// Screen Components (memoized like in VendorsProfile)
// Using React.forwardRef with useImperativeHandle to expose onEndReached and onRefresh
const ItemsTabComponent = React.forwardRef<any, { renderItemsTab: () => React.ReactNode }>(({ renderItemsTab }, ref) => {
	React.useImperativeHandle(
		ref,
		() => ({
			onEndReached: async () => {
				// No pagination needed for items tab
			},
			onRefresh: async () => {
				// Refresh handled by parent component
			},
		}),
		[]
	);

	return (
		<View style={{ flex: 1 }}>
			{renderItemsTab()}
		</View>
	);
});
ItemsTabComponent.displayName = "ItemsTab";
const ItemsTab = React.memo(ItemsTabComponent);

const CategoriesTabComponent = React.forwardRef<any, { renderCategoriesTab: () => React.ReactNode }>(({ renderCategoriesTab }, ref) => {
	React.useImperativeHandle(
		ref,
		() => ({
			onEndReached: async () => {
				// No pagination needed for categories tab
			},
			onRefresh: async () => {
				// Refresh handled by parent component
			},
		}),
		[]
	);

	return (
		<View style={{ flex: 1 }}>
			{renderCategoriesTab()}
		</View>
	);
});
CategoriesTabComponent.displayName = "CategoriesTab";
const CategoriesTab = React.memo(CategoriesTabComponent);

const GroupsTabComponent = React.forwardRef<any, { renderGroupsTab: () => React.ReactNode }>(({ renderGroupsTab }, ref) => {
	React.useImperativeHandle(
		ref,
		() => ({
			onEndReached: async () => {
				// No pagination needed for groups tab
			},
			onRefresh: async () => {
				// Refresh handled by parent component
			},
		}),
		[]
	);

	return (
		<View style={{ flex: 1 }}>
			{renderGroupsTab()}
		</View>
	);
});
GroupsTabComponent.displayName = "GroupsTab";
const GroupsTab = React.memo(GroupsTabComponent);

const ItemSection = () => {
	const scrollableTabViewRef = useRef<any>(null);
	const [firstIndex, setFirstIndex] = useState(0);
	const activeTabRef = useRef<TabType>("Items");
	const [searchQuery, setSearchQuery] = useState("");
	const [showAddSheet, setShowAddSheet] = useState(false);
	const [showAboutSheetItem, setShowAboutSheetItem] = useState(false);
	const [showAboutCategory, setShowAboutCategory] = useState(false);
	const [showAboutGroup, setShowAboutGroup] = useState(false);
	const [isFocused, setIsFocused] = useState(true);
	const [showDeleteCategoryModal, setShowDeleteCategoryModal] = useState(false);
	const [showDeleteGroupModal, setShowDeleteGroupModal] = useState(false);
	const [selectedCategoryId, setSelectedCategoryId] = useState<string>("");
	const [selectedGroupId, setSelectedGroupId] = useState<string>("");

	const { storeGroups, deleteProductCategory, isDeletingProductCategory, deleteGroupItem, isDeletingGroupItem } = useStore();

	// Reset modal states when screen focus changes
	useFocusEffect(
		useCallback(() => {
			// Screen is now focused
			setIsFocused(true);

			return () => {
				// Screen is losing focus - immediately close all modals
				setIsFocused(false);
				setShowAboutSheetItem(false);
				setShowAboutCategory(false);
				setShowAboutGroup(false);
				setShowAddSheet(false);
			};
		}, [])
	);

	// Get store info from Redux
	const { storeInfo } = useSelector((state: RootState) => state.user);

	// Fetch products from backend
	const { storeProducts } = useGetStoreProducts({ enabled: true, storeId: storeInfo?.id });

	// Fetch services from backend
	const { storeServices } = useGetServices({ enabled: true, storeId: storeInfo?.id });

	// Fetch categories from backend
	const { data: productCategoriesData, isPending: isFetchingCategories } = useGetProductCategories();

	// Fetch items grouped by categories from backend (now uses infinite query to get all pages)
	const { getItems, isGettingItems, fetchNextPage, hasNextPage, isFetchingNextPage } = useGetStoreItems({
		enabled: true,
		storeId: storeInfo?.id,
		limit: 100, // Items per page
	});

	// console.log("getItems",JSON.stringify(getItems, null, 2))

	// Automatically fetch all pages when component mounts or when there are more pages
	useEffect(() => {
		if (hasNextPage && !isFetchingNextPage && !isGettingItems) {
			fetchNextPage();
		}
	}, [hasNextPage, isFetchingNextPage, isGettingItems, fetchNextPage]);

	// Flatten products and services from paginated data
	const allProducts = useMemo(() => {
		if (!storeProducts?.pages) return [];
		return storeProducts.pages.flatMap((page) => page?.data?.products || []);
	}, [storeProducts]);

	const allServices = useMemo(() => {
		if (!storeServices?.pages) return [];
		return storeServices.pages.flatMap((page) => page?.data?.services || []);
	}, [storeServices]);

	// Get categories from backend
	const backendCategories = useMemo(() => {
		return productCategoriesData?.data?.categories || [];
	}, [productCategoriesData]);

	// Transform items from /v1/items endpoint to category sections format
	const categorySections = useMemo(() => {
		const itemsData = getItems?.data?.items;
		// console.log("📦 Raw items data:", JSON.stringify(itemsData, null, 2));
		
		if (!itemsData || typeof itemsData !== "object") {
			// console.log("⚠️ Items data is empty or invalid");
			return [];
		}

		// Get category icon URLs from backend categories
		const categoryIconMap = new Map(backendCategories.map((cat: any) => [cat.name, cat.icon_url]));

		// Transform items data to category sections
		const sections = Object.entries(itemsData).map(([categoryName, categoryData]: [string, any]) => {
			const products = categoryData?.products || [];
			const services = categoryData?.services || [];
			const allItems = [...products, ...services];
			
		// console.log("🔍 ItemSection - All items:", JSON.stringify(allItems, null, 2));

			// Get first image from each item for display
			const itemImages = allItems
				.slice(0, 4) // Show max 4 items per category
				.map((item: any) => {
					// For products - check if nested in product property OR if it has product_name (direct structure)
					if (item.product || item.product_name) {
						const productData = item.product || item;
						const firstImage = productData?.images?.[0];
						return {
							id: productData?.id?.toString() || item.id?.toString(),
							image: firstImage?.url || firstImage || "https://via.placeholder.com/100",
							type: "product",
						};
					}
					// For services - check if nested in service property OR if it has service_name (direct structure)
					if (item.service || item.service_name) {
						const serviceData = item.service || item;
						const firstImage = serviceData?.images?.[0];
						return {
							id: serviceData?.id?.toString() || item.id?.toString(),
							image: firstImage?.url || firstImage || "https://via.placeholder.com/100",
							type: "service",
						};
					}
					// Fallback for direct item structure
					const firstImage = item?.images?.[0];
					return {
						id: item?.id?.toString(),
						image: firstImage?.url || firstImage || "https://via.placeholder.com/100",
						type: "product", // Default to product if unclear
					};
				})
				.filter((item) => item.id);

			const iconUrl = categoryIconMap.get(categoryName);
			return {
				id: categoryName,
				name: categoryName,
				itemCount: categoryData?.count || allItems.length,
				iconUrl: typeof iconUrl === "string" ? iconUrl : "https://via.placeholder.com/40",
				items: itemImages,
			};
		});
		
		// console.log("✅ Transformed category sections:", JSON.stringify(sections, null, 2));
		return sections;
	}, [getItems?.data?.items, backendCategories]);

	// Transform backend data for Categories tab
	const categories = useMemo(() => {
		return backendCategories.map((cat: any) => {
			// Count items in this category
			const itemCount = [
				...allProducts.filter((p: any) => p.product?.category_id === cat.id),
				...allServices.filter((s: any) => s.service?.category_id === cat.id),
			].length;

			return {
				id: cat.id?.toString(),
				name: cat.name,
				description: cat.description || "",
				itemCount,
				image: cat.icon_url || "https://via.placeholder.com/60",
				updatedAt: cat.updated_at || cat.createdAt || new Date().toISOString(),
			};
		});
	}, [backendCategories, allProducts, allServices]);

	// Groups data from store
	const groups = useMemo(() => {
		return storeGroups?.data?.groups || [];
	}, [storeGroups]);

	const handleTabChange = useCallback((index: number, tabLabel: string) => {
		activeTabRef.current = (tabLabel.split(" ")[0] as TabType) || "Items";
		setFirstIndex(index);
	}, []);

	const handleFABPress = () => {
		const currentTab = activeTabRef.current;
		if (currentTab === "Items") {
			setShowAddSheet(true);
		} else if (currentTab === "Categories") {
			router.push("/(product)/AddCategory");
		} else if (currentTab === "Groups") {
			router.push("/(product)/NewExtraGroup");
		}
	};

	const handleAddProduct = () => {
		setShowAboutSheetItem(false);
		setShowAddSheet(false);
		// Wait for modals to fully close before navigating
		setTimeout(() => {
			router.push("/(product)/AddProduct");
		}, 600);
	};

	const handleAddService = () => {
		setShowAboutSheetItem(false);
		setShowAddSheet(false);
		// Wait for modals to fully close before navigating
		setTimeout(() => {
			router.push("/(product)/AddServices");
		}, 600);
	};

	// Category handlers
	const handleEditCategory = useCallback(
		(category: any) => {
			// Find the original backend category to ensure we have all required fields
			const originalCategory = backendCategories.find((cat: any) => cat.id?.toString() === category.id);
			const categoryToEdit = originalCategory || category;

			router.push({
				pathname: "/(product)/AddCategory",
				params: {
					categoryItem: JSON.stringify(categoryToEdit),
				},
			});
		},
		[backendCategories]
	);

	const handleDeleteCategory = useCallback((categoryId: string) => {
		setSelectedCategoryId(categoryId);
		setShowDeleteCategoryModal(true);
	}, []);

	const confirmDeleteCategory = useCallback(() => {
		if (selectedCategoryId) {
			deleteProductCategory(selectedCategoryId);
		}
	}, [selectedCategoryId, deleteProductCategory]);

	// Group handlers
	const handleEditGroup = useCallback((group: any) => {
		router.push({
			pathname: "/(product)/NewExtraGroup",
			params: {
				group: JSON.stringify(group),
			},
		});
	}, []);

	const handleDeleteGroup = useCallback((groupId: string) => {
		setSelectedGroupId(groupId);
		setShowDeleteGroupModal(true);
	}, []);

	const confirmDeleteGroup = useCallback(() => {
		if (selectedGroupId) {
			deleteGroupItem(selectedGroupId);
		}
	}, [selectedGroupId, deleteGroupItem]);

	const getSearchPlaceholder = () => {
		switch (activeTabRef.current) {
			case "Items":
				return "Search items";
			case "Categories":
				return "Search categories";
			case "Groups":
				return "Search groups";
			default:
				return "Search";
		}
	};

	const renderItemsTab = useCallback(() => {
		// Show loading state while fetching items
		if (isGettingItems) {
			return (
				<View style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingTop: 40 }}>
					<ActivityIndicator size="large" color={Colors.white.light} />
					<Typography size={14} weight="400" color={Colors.gray.medium} style={{ marginTop: 12 }}>
						Loading items...
					</Typography>
				</View>
			);
		}

		if (categorySections.length === 0) {
			return (
				<View style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingBottom: 150 }}>
					<EmptyList
						image={Images.emptyItem}
						text="Your item list is empty"
						actionText="Add item"
						onActionBtnClick={() => {
							setShowAddSheet(true);
							setShowAboutSheetItem(false);
						}}
					/>

				</View>
			);
		}
		return (
			<View style={{ flex: 1, paddingBottom: 100, width: "92%" }}>
				{categorySections.map((category) => (
					<View
						key={category.id}
						style={{
							marginBottom: 16,
							padding: 8,
							backgroundColor: "#1C1C1C99",
							borderRadius: 12,
							borderWidth: 1,
							borderColor: "#141414",
						}}>
						{/* Category Header */}
						<View
							style={{
								flexDirection: "row",
								alignItems: "center",
								justifyContent: "space-between",
							}}>
							<View style={{ flexDirection: "row", alignItems: "center", flex: 1, minWidth: 0 }}>
								<View
									style={{
										width: 24,
										height: 24,
										borderRadius: 20,
										backgroundColor: "#FFD700",
										justifyContent: "center",
										alignItems: "center",
										marginRight: 12,
										overflow: "hidden",
									}}>
									{category.iconUrl ? (
										<Image source={{ uri: category.iconUrl }} style={{ width: 24, height: 24 }} resizeMode="cover" />
									) : (
										<View style={{ width: 24, height: 24, backgroundColor: Colors.gray.medium, borderRadius: 12 }} />
									)}
								</View>
								<View style={{ flex: 1, minWidth: 0 }}>
									<Typography size={18} weight="500" color={Colors.white.light2} numberOfLines={1}>
										{category.name}
									</Typography>
								</View>
							</View>
							<TouchableOpacity
								style={{ marginLeft: 8, flexShrink: 0 }}
								onPress={() => {
									// Find category ID from backend categories
									const backendCategory = backendCategories.find((cat: any) => cat.name === category.name);
									router.push({
										pathname: "/(product)/CategoryItems",
										params: {
											categoryName: category.name,
											categoryId: backendCategory?.id?.toString() || category.id,
										},
									});
								}}>
								<Typography size={14} weight="600" color={Colors.gray.medium2}>
									See more
								</Typography>
							</TouchableOpacity>
						</View>

						{/* Horizontal Item List */}
						<ScrollView
							horizontal
							showsHorizontalScrollIndicator={false}
							contentContainerStyle={{ paddingHorizontal: 8, marginVertical: 8 }}
							style={{ marginHorizontal: -8 }}>
							{category.items.map((item: any) => (
								<View
									key={item.id}
									style={{
										width: 90,
										height: 56,
										backgroundColor: Colors.gray.light,
										borderRadius: 8,
										marginRight: 12,
										overflow: "hidden",
										justifyContent: "center",
										alignItems: "center",
									}}>
									<Image source={{ uri: item.image }} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
								</View>
							))}
						</ScrollView>
						<Typography size={14} weight="400" color={Colors.gray.medium}>
							{category.itemCount} Items
						</Typography>
					</View>
				))}
			</View>
		);
	}, [isGettingItems, categorySections, backendCategories]);

	const renderCategoriesTab = useCallback(() => {
		// Show loading indicator while fetching
		if (isFetchingCategories) {
			return (
				<View style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingTop: 40 }}>
					<ActivityIndicator size="large" color={Colors.white.light} />
					<Typography size={14} weight="400" color={Colors.gray.medium} style={{ marginTop: 12 }}>
						Loading categories...
					</Typography>
				</View>
			);
		}

		if (categories.length === 0) {
			return (
				<View style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingBottom: 150 }}>
					<EmptyList
						image={Images.emptyCat}
						text="Your item category is empty"
						actionText="Add category"
						onActionBtnClick={() => router.push("/(product)/AddCategory")}
					/>
				</View>
			);
		}

		return (
			<FlatList
				data={categories}
				keyExtractor={(item) => item.id}
				showsVerticalScrollIndicator={false}
				contentContainerStyle={{ paddingBottom: 100, width: "92%" }}
				renderItem={({ item }) => (
					<View
						style={{
							width: "100%",
							alignSelf: "stretch",
							backgroundColor: "#1C1C1C99",
							borderRadius: 12,
							padding: 12,
							marginBottom: 16,
						}}>
						<View
							style={{
								flexDirection: "row",
								alignItems: "flex-start",
								marginBottom: 12,
							}}>
							{/* Category Image */}
							<Image
								source={{ uri: item.image }}
								style={{
									width: 60,
									height: 60,
									borderRadius: 8,
									marginRight: 12,
								}}
								resizeMode="cover"
							/>

							{/* Category Info */}
							<View style={{ flex: 1 }}>
								<Typography size={18} weight="700" color={Colors.white.light} style={{ marginBottom: 4 }}>
									{item.name}
								</Typography>
								<Typography size={14} weight="400" color={Colors.gray.medium} style={{ marginBottom: 4 }} numberOfLines={2}>
									{item.description}
								</Typography>
								<Typography size={14} weight="400" color={Colors.white.dark}>
									{item.itemCount} items
								</Typography>
							</View>
						</View>

						<View style={{ height: 0.3, backgroundColor: "#292929", marginTop: 1, marginBottom: 4 }} />

						{/* Bottom Row */}
						<View
							style={{
								flexDirection: "row",
								justifyContent: "space-between",
								alignItems: "center",
							}}>
							<Typography size={14} weight="400" color={Colors.gray.medium2} style={{ flex: 1 }}>
								Updated {formatTimeandDate(item.updatedAt)}
							</Typography>
							<View style={{ flexDirection: "row", alignItems: "center", gap: 20, marginLeft: 12 }}>
								<TouchableOpacity onPress={() => handleEditCategory(item)}>
									<Image source={Icons.editIcon} style={{ width: 24, height: 24, tintColor: Colors.gray.medium }} />
								</TouchableOpacity>
								<TouchableOpacity onPress={() => handleDeleteCategory(item.id)}>
									<Image source={Icons.trash} style={{ width: 24, height: 24, tintColor: Colors.gray.medium }} />
								</TouchableOpacity>
							</View>
						</View>
					</View>
				)}
			/>
		);
	}, [isFetchingCategories, categories, handleEditCategory, handleDeleteCategory]);

	const renderGroupsTab = useCallback(() => {
		if (!groups || groups.length === 0) {
			return (
				<View style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingBottom: 150 }}>
					<EmptyList
						image={Images.emptyGroup}
						text="Your item group is empty"
						actionText="Add group"
						onActionBtnClick={() => router.push("/(product)/NewExtraGroup")}
					/>
				</View>
			);
		}

		return (
			<FlatList
				data={groups}
				keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
				showsVerticalScrollIndicator={false}
				contentContainerStyle={{ paddingBottom: 100, width: "92%" }}
				renderItem={({ item }) => (
					<View
						style={{
							backgroundColor: "#1C1C1C99",
							borderRadius: 12,
							padding: 12,
							marginBottom: 16,
						}}>
						<View style={{ flex: 1 }}>
							<Typography size={18} weight="700" color={Colors.white.light} style={{ marginBottom: 4 }}>
								{item.name}
							</Typography>
							<Typography size={14} weight="400" color={Colors.gray.medium} style={{ marginBottom: 4 }} numberOfLines={2}>
								{item.description}
							</Typography>
							<Typography size={14} weight="400" color={Colors.white.dark}>
								{item.products?.length + item.services?.length} items
							</Typography>
						</View>

						<View style={{ height: 0.3, backgroundColor: "#292929", marginTop: 1, marginBottom: 4 }} />

						{/* Bottom Row */}
						<View
							style={{
								flexDirection: "row",
								justifyContent: "space-between",
								alignItems: "center",
							}}>
							<Typography size={14} weight="400" color={Colors.gray.medium2} style={{ flex: 1 }}>
								Updated {formatTimeandDate(item.updated_at)}
							</Typography>
							<View style={{ flexDirection: "row", alignItems: "center", gap: 20, marginLeft: 12 }}>
								<TouchableOpacity onPress={() => handleEditGroup(item)}>
									<Image source={Icons.editIcon} style={{ width: 24, height: 24, tintColor: Colors.gray.medium }} />
								</TouchableOpacity>
								<TouchableOpacity onPress={() => handleDeleteGroup(item.id?.toString() || "")}>
									<Image source={Icons.trash} style={{ width: 24, height: 24, tintColor: Colors.gray.medium }} />
								</TouchableOpacity>
							</View>
						</View>
					</View>
				)}
			/>
		);
	}, [groups, handleEditGroup, handleDeleteGroup]);

	// Create stacks array for ScrollableTabView (matching VendorsProfile structure)
	const stacks = useMemo(
		() => [
			{
				screen: ItemsTab,
				tabLabel: "Items",
				toProps: {
					renderItemsTab,
				},
			},
			{
				screen: CategoriesTab,
				tabLabel: "Categories",
				toProps: {
					renderCategoriesTab,
				},
			},
			{
				screen: GroupsTab,
				tabLabel: "Groups",
				toProps: {
					renderGroupsTab,
				},
			},
		],
		[renderItemsTab, renderCategoriesTab, renderGroupsTab]
	);

	return (
		<Wrapper useBottomSafeArea={false}>
			<View style={{ flex: 1, backgroundColor: Colors.primary.main }}>
				{/* Header */}
				<View
					style={{
						flexDirection: "row",
						alignItems: "center",
						justifyContent: "space-between",
						paddingTop: 10,
						paddingBottom: 16,
					}}>
					<BackButton handlePress={() => router.back()} otherStyles="width: 10%" />
					<View style={{ flex: 1, marginHorizontal: 12 }}>
						<MainSearchBar
							placeholder={getSearchPlaceholder()}
							sufixElement={<SearchIcon width={24} height={24} color={Colors.gray.medium} />}
							searchable={true}
							value={searchQuery}
							onSearch={setSearchQuery}
						/>
					</View>
					<View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
						<TouchableOpacity
							onPress={() => {
								if (activeTabRef.current === "Items") {
									setShowAboutSheetItem(true);
								} else if (activeTabRef.current === "Categories") {
									setShowAboutCategory(true);
								} else if (activeTabRef.current === "Groups") {
									setShowAboutGroup(true);
								}
							}}
							style={{
								width: 40,
								height: 40,
								borderRadius: 20,
								backgroundColor: Colors.gray.light,
								justifyContent: "center",
								alignItems: "center",
							}}>
							<Info width={22} height={22} />
						</TouchableOpacity>
					</View>
				</View>

				{/* Swipeable Tabs Content */}
				<ScrollableTabView
					ref={scrollableTabViewRef}
					onTabviewChanged={handleTabChange}
					mappingProps={{ rootTime: Date.now() }}
					stacks={stacks}
					tabWrapStyle={{ flex: 1, paddingRight: 16 }}
					tabActiveOpacity={1}
					enableCachePage={true}
					lazy={true}
					tabsStyle={styles.tabsStyle}
					tabStyle={styles.tabStyle}
					tabUnderlineStyle={styles.tabUnderlineStyle}
					textStyle={styles.textStyle}
					textActiveStyle={styles.textActiveStyle}
					firstIndex={firstIndex}
					useScroll={true}
					useScrollStyle={{ paddingRight: 50 }}
					toTabsOnTab={true}
					oneTabHidden={true}
					tabsEnableAnimated={false}
					tabsEnableAnimatedUnderlineContentWidth={true}
					bounces={false}
					alwaysBounceVertical={false}
					overScrollMode="never"
				/>

				{/* Floating Action Button */}
				<FloatingActionButton onPress={handleFABPress} />

				{/* Add Product/Service Bottom Sheet */}
				{isFocused && (
					<BottomSheetModal
						visible={showAddSheet}
						onClose={() => setShowAddSheet(false)}
						snapPoints={["30%"]}
						backdropOpacity={0.5}
						showCloseButton={true}>
						<View>
							<Typography size={20} weight="700" style={{ color: Colors.white.dark, fontFamily: "Nunito", marginBottom: 12 }}>
								What would you like to add?
							</Typography>

							<TouchableOpacity onPress={handleAddProduct} style={{ paddingVertical: 12  }}>
								<View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
									<Image source={Icons.box} style={{ width: 24, height: 24 }} resizeMode="contain" />
									<Typography size={16} weight="500" style={{ color: Colors.white.mediumLight, fontFamily: "Nunito" }}>
										Add a product
									</Typography>
								</View>
							</TouchableOpacity>

							<TouchableOpacity onPress={handleAddService} style={{ paddingVertical: 12  }}>
								<View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
									<Image source={Icons.service} style={{ width: 24, height: 24 }} resizeMode="contain" />
									<Typography size={16} weight="500" style={{ color: Colors.white.mediumLight, fontFamily: "Nunito" }}>
										Add a service
									</Typography>
								</View>
							</TouchableOpacity>
						</View>
					</BottomSheetModal>
				)}

				{/* About Bottom Sheets */}
				{isFocused && (
					<>
						<AboutItems
							visible={showAboutSheetItem}
							onClose={() => setShowAboutSheetItem(false)}
							onAddItem={() => {
								setShowAboutSheetItem(false);
								setTimeout(() => {
									setShowAddSheet(true);
								}, 600);
							}}
						/>
						<AboutCategory
							visible={showAboutCategory}
							onClose={() => setShowAboutCategory(false)}
							onCreateCategory={() => {
								setShowAboutCategory(false);
								setTimeout(() => {
									router.push("/(product)/AddCategory");
								}, 600);
							}}
						/>
						<AboutGroup
							visible={showAboutGroup}
							onClose={() => setShowAboutGroup(false)}
							onCreateGroup={() => {
								setShowAboutGroup(false);
								setTimeout(() => {
									router.push("/(product)/NewExtraGroup");
								}, 600);
							}}
						/>
					</>
				)}

				{/* Delete Category Modal */}
				<BlockUserModal
					visible={showDeleteCategoryModal}
					onClose={() => {
						setShowDeleteCategoryModal(false);
						setSelectedCategoryId("");
					}}
					onBlock={() => {
						setShowDeleteCategoryModal(false);
						setSelectedCategoryId("");
					}}
					onCancel={confirmDeleteCategory}
					title="Delete Category"
					showClosBtn={true}
					isLodingLeftButton={isDeletingProductCategory}
					img={Icons.trash}
					subTitle1="Deleting this category will remove it from your store permanently. If you plan to restock later, consider updating item status as out of stock instead."
					subTitle2="Are you sure you want to delete this category?"
					leftBtnText="Delete"
					rightBtnText="Cancel"
					variant="primary"
				/>

				{/* Delete Group Modal */}
				<BlockUserModal
					visible={showDeleteGroupModal}
					onClose={() => {
						setShowDeleteGroupModal(false);
						setSelectedGroupId("");
					}}
					onBlock={() => {
						setShowDeleteGroupModal(false);
						setSelectedGroupId("");
					}}
					onCancel={confirmDeleteGroup}
					title="Delete Group"
					showClosBtn={true}
					isLodingLeftButton={isDeletingGroupItem}
					img={Icons.trash}
					subTitle1="Deleting this group will remove it from your store permanently. If you plan to reuse later, consider removing this group from the products they are linked to."
					subTitle2="Are you sure you want to delete this group?"
					leftBtnText="Delete"
					rightBtnText="Keep group"
					variant="primary"
				/>
			</View>
		</Wrapper>
	);
};

export default ItemSection;

const styles = StyleSheet.create({
	tabsStyle: {
		height: 40,
		fontFamily: "Nunito-SemiBold",
		backgroundColor: Colors.primary.main,
		columnGap: 16,
		marginBottom: 16,
	},
	tabStyle: {
		backgroundColor: Colors.primary.main,
		borderBottomColor: "#22242f",
		borderBottomWidth: 0.01,
		width: "auto",
		paddingHorizontal: 0,
		paddingVertical: 0,
		fontFamily: "Nunito-SemiBold",
	},
	tabUnderlineStyle: {
		backgroundColor: "#fff",
		height: 1,
	},
	textStyle: {
		color: "#787a84",
		fontFamily: "Nunito-SemiBold",
		fontSize: 17,
		fontWeight: "400",
	},
	textActiveStyle: {
		color: "#ffffff",
		fontFamily: "Nunito-SemiBold",
		fontSize: 17,
		fontWeight: "700",
	},
});



// {
//     "id": 696,
//     "store_id": "caac7c14-b0c6-4fca-8b5d-3fb97c3b42f8",
//     "product_name": "Tesr",
//     "price": 100,
//     "category_id": 114,
//     "category_name": "Fashion ",
//     "status": "Available",
//     "quantity": 1,
//     "description": "See if they can help ",
//     "images": [
//       {
//         "id": "0737d7ad-b486-45df-d438-93f7fdd6d800",
//         "url": "https://imagedelivery.net/Cqu-eMglnJ-Y8eiFxgQPgQ/0737d7ad-b486-45df-d438-93f7fdd6d800/public",
//         "filename": "product_image_0737d7ad-b486-45df-d438-93f7fdd6d800.jpg"
//       }
//     ],
//     "complimentary_groups": [],
//     "extras_groups": [],
//     "created_at": "2026-02-10T08:30:20.229196Z",
//     "updated_at": "2026-02-10T08:30:20.229196Z"
//   },
//   {
//     "id": 695,
//     "store_id": "caac7c14-b0c6-4fca-8b5d-3fb97c3b42f8",
//     "product_name": "Test item",
//     "price": 10000,
//     "category_id": 114,
//     "category_name": "Fashion ",
//     "status": "Available",
//     "quantity": 1,
//     "description": "Description ",
//     "images": [
//       {
//         "id": "6cbd158d-a927-4fb6-a216-dba9c6875100",
//         "url": "https://imagedelivery.net/Cqu-eMglnJ-Y8eiFxgQPgQ/6cbd158d-a927-4fb6-a216-dba9c6875100/public",
//         "filename": "product_image_6cbd158d-a927-4fb6-a216-dba9c6875100.jpg"
//       }
//     ],
//     "complimentary_groups": [
//       {
//         "group": {
//           "id": 58,
//           "name": "Test group"
//         },
//         "min_selections": 0,
//         "max_selections": 2,
//         "products": [
//           {
//             "id": 693,
//             "product_name": "Valenzo Ceramic Watch",
//             "images": [
//               {
//                 "url": "https://imagedelivery.net/Cqu-eMglnJ-Y8eiFxgQPgQ/ce08f3f4-af83-4ccb-2f4b-972283a84700/public",
//                 "filename": "product_image_ce08f3f4-af83-4ccb-2f4b-972283a84700.jpg"
//               },
//               {
//                 "url": "https://imagedelivery.net/Cqu-eMglnJ-Y8eiFxgQPgQ/421cfc38-2f82-449e-920d-9001dfc5c700/public",
//                 "filename": "product_image_421cfc38-2f82-449e-920d-9001dfc5c700.jpg"
//               }
//             ],
//             "price": 200,
//             "category_name": "Electronics",
//             "status": "Out of stock",
//             "description": "Watch for your occasions"
//           },
//           {
//             "id": 691,
//             "product_name": "Jean trouser ",
//             "images": [
//               {
//                 "url": "https://imagedelivery.net/Cqu-eMglnJ-Y8eiFxgQPgQ/3dcd0317-7e0b-4c0e-6c97-6735ad8d0e00/public",
//                 "filename": "product_image_3dcd0317-7e0b-4c0e-6c97-6735ad8d0e00.jpg"
//               }
//             ],
//             "price": 200,
//             "category_name": "Fashion ",
//             "status": "Available",
//             "description": "Some describe "
//           },
//           {
//             "id": 694,
//             "product_name": "Watch",
//             "images": [
//               {
//                 "url": "https://imagedelivery.net/Cqu-eMglnJ-Y8eiFxgQPgQ/46d55686-e01c-4b69-a49c-a82785e35600/public",
//                 "filename": "product_image_46d55686-e01c-4b69-a49c-a82785e35600.jpg"
//               }
//             ],
//             "price": 200,
//             "category_name": "Electronics",
//             "status": "Available",
//             "description": "Watch"
//           }
//         ]
//       }
//     ],
//     "extras_groups": [
//       {
//         "id": 58,
//         "name": "Test group",
//         "products": [
//           {
//             "id": 693,
//             "product_name": "Valenzo Ceramic Watch",
//             "images": [
//               {
//                 "url": "https://imagedelivery.net/Cqu-eMglnJ-Y8eiFxgQPgQ/ce08f3f4-af83-4ccb-2f4b-972283a84700/public",
//                 "filename": "product_image_ce08f3f4-af83-4ccb-2f4b-972283a84700.jpg"
//               },
//               {
//                 "url": "https://imagedelivery.net/Cqu-eMglnJ-Y8eiFxgQPgQ/421cfc38-2f82-449e-920d-9001dfc5c700/public",
//                 "filename": "product_image_421cfc38-2f82-449e-920d-9001dfc5c700.jpg"
//               }
//             ],
//             "price": 200,
//             "category_name": "Electronics",
//             "status": "Out of stock",
//             "description": "Watch for your occasions"
//           },
//           {
//             "id": 691,
//             "product_name": "Jean trouser ",
//             "images": [
//               {
//                 "url": "https://imagedelivery.net/Cqu-eMglnJ-Y8eiFxgQPgQ/3dcd0317-7e0b-4c0e-6c97-6735ad8d0e00/public",
//                 "filename": "product_image_3dcd0317-7e0b-4c0e-6c97-6735ad8d0e00.jpg"
//               }
//             ],
//             "price": 200,
//             "category_name": "Fashion ",
//             "status": "Available",
//             "description": "Some describe "
//           },
//           {
//             "id": 694,
//             "product_name": "Watch",
//             "images": [
//               {
//                 "url": "https://imagedelivery.net/Cqu-eMglnJ-Y8eiFxgQPgQ/46d55686-e01c-4b69-a49c-a82785e35600/public",
//                 "filename": "product_image_46d55686-e01c-4b69-a49c-a82785e35600.jpg"
//               }
//             ],
//             "price": 200,
//             "category_name": "Electronics",
//             "status": "Available",
//             "description": "Watch"
//           }
//         ]
//       }
//     ],
//     "created_at": "2026-02-10T07:56:49.275436Z",
//     "updated_at": "2026-02-10T07:56:49.275436Z"
//   },
import BackButton from "@/components/buttons/BackButton";
import Typography from "@/components/formatting/Typography";
import { SearchIcon } from "@/components/icons/SearchIcon";
import FloatingActionButton from "@/components/ui/homeModules/FloatingActionButton";
import MainSearchBar from "@/components/ui/MainSearchBar";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import useGetStoreProducts from "@/hooks/products/useGetStoreProducts";
import useGetServices from "@/hooks/services/useGetServices";
import useGetStoreItems from "@/hooks/store/useGetStoreItems";
import useDeleteServices from "@/hooks/services/useDeleteServices";
import { useStore } from "@/hooks/store/useStore";
import { setState } from "@/redux/reducers/storeSlice";
import { RootState } from "@/redux/store";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState, useMemo, useCallback, useRef } from "react";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import MasonryList from "@react-native-seoul/masonry-list";
import ProductCard from "@/components/ui/homeModules/ProductCard";
import BlockUserModal from "@/components/modals/BlockUserModal";
import TrashFullIcon from "@/components/icons/TrashFullIcon";
import EmptyList from "@/components/ui/EmptyList";
import Images from "@/constants/images";
import ScrollableTabView from "@itenl/react-native-scrollable-tabview";

// Tab Components (memoized + forwardRef like in VendorsProfile)
const AllTab = React.memo(
	React.forwardRef(
		(
			{
				products,
				services,
				searchQuery,
				isGettingItems,
				filterBySearch,
				renderItem,
				itemsFromEndpoint,
				hasNextPageProducts,
				isFetchingNextPageProducts,
				fetchNextPageProducts,
				hasNextPageServices,
				isFetchingNextPageServices,
				fetchNextPageServices,
			}: any,
			ref
		) => {
			const hasNextPageProductsRef = React.useRef(hasNextPageProducts);
			const isFetchingNextPageProductsRef = React.useRef(isFetchingNextPageProducts ?? false);
			const fetchNextPageProductsRef = React.useRef(fetchNextPageProducts);
			const hasNextPageServicesRef = React.useRef(hasNextPageServices);
			const isFetchingNextPageServicesRef = React.useRef(isFetchingNextPageServices ?? false);
			const fetchNextPageServicesRef = React.useRef(fetchNextPageServices);
			const isLoadingMoreRef = React.useRef(false);

			React.useEffect(() => {
				hasNextPageProductsRef.current = hasNextPageProducts;
				isFetchingNextPageProductsRef.current = isFetchingNextPageProducts ?? false;
				fetchNextPageProductsRef.current = fetchNextPageProducts;
				hasNextPageServicesRef.current = hasNextPageServices;
				isFetchingNextPageServicesRef.current = isFetchingNextPageServices ?? false;
				fetchNextPageServicesRef.current = fetchNextPageServices;
			}, [
				hasNextPageProducts,
				isFetchingNextPageProducts,
				fetchNextPageProducts,
				hasNextPageServices,
				isFetchingNextPageServices,
				fetchNextPageServices,
			]);

			React.useImperativeHandle(
				ref,
				() => ({
					onEndReached: async () => {
						if (itemsFromEndpoint.products.length === 0 && itemsFromEndpoint.services.length === 0 && !isLoadingMoreRef.current) {
							isLoadingMoreRef.current = true;
							try {
								if (hasNextPageProductsRef.current && !isFetchingNextPageProductsRef.current && fetchNextPageProductsRef.current) {
									await fetchNextPageProductsRef.current();
								}
								if (hasNextPageServicesRef.current && !isFetchingNextPageServicesRef.current && fetchNextPageServicesRef.current) {
									await fetchNextPageServicesRef.current();
								}
							} finally {
								setTimeout(() => {
									isLoadingMoreRef.current = false;
								}, 500);
							}
						}
					},
					onRefresh: async () => {
						// Refresh handled by parent component
					},
				}),
				[itemsFromEndpoint]
			);

			const allData = filterBySearch([...products, ...services]);

			if (isGettingItems && allData.length === 0) {
				return (
					<View style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingVertical: 60 }}>
						<ActivityIndicator size="large" color="#ECECEC" />
						<Typography size={14} weight="400" color={Colors.gray.medium} style={{ marginTop: 12 }}>
							Loading items...
						</Typography>
					</View>
				);
			}

			return (
				<View style={styles.tabContentContainer} onStartShouldSetResponder={() => false} onMoveShouldSetResponder={() => false}>
					<MasonryList
						nestedScrollEnabled={true}
						scrollEnabled={false}
						data={allData}
						showsVerticalScrollIndicator={false}
						numColumns={2}
						renderItem={renderItem}
						ListFooterComponent={
							(isFetchingNextPageProducts || isFetchingNextPageServices) && allData.length > 0 ? (
								<View style={{ paddingVertical: 20, alignItems: "center", justifyContent: "center", minHeight: 80 }}>
									<ActivityIndicator size="large" color="#ECECEC" />
								</View>
							) : null
						}
						ListEmptyComponent={
							<View style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingVertical: 40 }}>
								<EmptyList
									image={Images.emptyItem}
									text={searchQuery.trim() ? `No items found for "${searchQuery}"` : "No items in this category"}
									actionText="Add product"
									onActionBtnClick={() => router.push("/(product)/AddProduct")}
								/>
							</View>
						}
						contentContainerStyle={{
							flexGrow: 1,
							paddingBottom: 100,
							paddingTop: 12,
						}}
					/>
				</View>
			);
		}
	)
);
AllTab.displayName = "AllTab";

const ProductsTab = React.memo(
	React.forwardRef(
		(
			{
				products,
				searchQuery,
				isGettingItems,
				filterBySearch,
				renderItem,
				itemsFromEndpoint,
				hasNextPageProducts,
				isFetchingNextPageProducts,
				fetchNextPageProducts,
			}: any,
			ref
		) => {
			const hasNextPageRef = React.useRef(hasNextPageProducts);
			const isFetchingRef = React.useRef(isFetchingNextPageProducts ?? false);
			const fetchNextPageRef = React.useRef(fetchNextPageProducts);
			const isLoadingMoreRef = React.useRef(false);

			React.useEffect(() => {
				hasNextPageRef.current = hasNextPageProducts;
				isFetchingRef.current = isFetchingNextPageProducts ?? false;
				fetchNextPageRef.current = fetchNextPageProducts;
			}, [hasNextPageProducts, isFetchingNextPageProducts, fetchNextPageProducts]);

			React.useImperativeHandle(
				ref,
				() => ({
					onEndReached: async () => {
						if (
							itemsFromEndpoint.products.length === 0 &&
							hasNextPageRef.current &&
							!isFetchingRef.current &&
							!isLoadingMoreRef.current &&
							fetchNextPageRef.current
						) {
							isLoadingMoreRef.current = true;
							try {
								await fetchNextPageRef.current();
							} finally {
								setTimeout(() => {
									isLoadingMoreRef.current = false;
								}, 500);
							}
						}
					},
					onRefresh: async () => {
						// Refresh handled by parent component
					},
				}),
				[itemsFromEndpoint]
			);

			const productsData = filterBySearch(products);

			if (isGettingItems && productsData.length === 0) {
				return (
					<View style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingVertical: 60 }}>
						<ActivityIndicator size="large" color="#ECECEC" />
						<Typography size={14} weight="400" color={Colors.gray.medium} style={{ marginTop: 12 }}>
							Loading items...
						</Typography>
					</View>
				);
			}

			return (
				<View style={styles.tabContentContainer} onStartShouldSetResponder={() => false} onMoveShouldSetResponder={() => false}>
					<MasonryList
						nestedScrollEnabled={true}
						scrollEnabled={false}
						data={productsData}
						showsVerticalScrollIndicator={false}
						numColumns={2}
						renderItem={renderItem}
						ListFooterComponent={
							isFetchingNextPageProducts && productsData.length > 0 ? (
								<View style={{ paddingVertical: 20, alignItems: "center", justifyContent: "center", minHeight: 80 }}>
									<ActivityIndicator size="large" color="#ECECEC" />
								</View>
							) : null
						}
						ListEmptyComponent={
							<View style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 32, paddingVertical: 40 }}>
								<EmptyList
									image={Images.emptyItem}
									text={searchQuery.trim() ? `No products found for "${searchQuery}"` : "No products in this category"}
									actionText="Add product"
									onActionBtnClick={() => router.push("/(product)/AddProduct")}
								/>
							</View>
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
		}
	)
);
ProductsTab.displayName = "ProductsTab";

const ServicesTab = React.memo(
	React.forwardRef(
		(
			{
				services,
				searchQuery,
				isGettingItems,
				filterBySearch,
				renderItem,
				itemsFromEndpoint,
				hasNextPageServices,
				isFetchingNextPageServices,
				fetchNextPageServices,
			}: any,
			ref
		) => {
			const hasNextPageRef = React.useRef(hasNextPageServices);
			const isFetchingRef = React.useRef(isFetchingNextPageServices ?? false);
			const fetchNextPageRef = React.useRef(fetchNextPageServices);
			const isLoadingMoreRef = React.useRef(false);

			React.useEffect(() => {
				hasNextPageRef.current = hasNextPageServices;
				isFetchingRef.current = isFetchingNextPageServices ?? false;
				fetchNextPageRef.current = fetchNextPageServices;
			}, [hasNextPageServices, isFetchingNextPageServices, fetchNextPageServices]);

			React.useImperativeHandle(ref, () => {
				return {
					onEndReached: async () => {
						if (
							itemsFromEndpoint.services.length === 0 &&
							hasNextPageRef.current &&
							!isFetchingRef.current &&
							!isLoadingMoreRef.current &&
							fetchNextPageRef.current
						) {
							isLoadingMoreRef.current = true;
							try {
								await fetchNextPageRef.current();
							} finally {
								setTimeout(() => {
									isLoadingMoreRef.current = false;
								}, 500);
							}
						}
					},
				};
			}, [itemsFromEndpoint]);

			const servicesData = filterBySearch(services);

			if (isGettingItems && servicesData.length === 0) {
				return (
					<View style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingVertical: 60 }}>
						<ActivityIndicator size="large" color="#ECECEC" />
						<Typography size={14} weight="400" color={Colors.gray.medium} style={{ marginTop: 12 }}>
							Loading items...
						</Typography>
					</View>
				);
			}

			return (
				<View style={styles.tabContentContainer} onStartShouldSetResponder={() => false} onMoveShouldSetResponder={() => false}>
					<MasonryList
						nestedScrollEnabled={true}
						scrollEnabled={false}
						data={servicesData}
						showsVerticalScrollIndicator={false}
						numColumns={2}
						renderItem={renderItem}
						ListFooterComponent={
							isFetchingNextPageServices && servicesData.length > 0 ? (
								<View style={{ paddingVertical: 20, alignItems: "center", justifyContent: "center", minHeight: 80 }}>
									<ActivityIndicator size="large" color="#ECECEC" />
								</View>
							) : null
						}
						ListEmptyComponent={
							<View style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 32, paddingVertical: 40 }}>
								<EmptyList
									image={Images.emptyItem}
									text={searchQuery.trim() ? `No services found for "${searchQuery}"` : "No services in this category"}
									actionText="Add service"
									onActionBtnClick={() => router.push("/(product)/AddServices")}
								/>
							</View>
						}
						contentContainerStyle={{
							flexGrow: 1,
							paddingBottom: 100,
							paddingTop: 12,
						}}
					/>
				</View>
			);
		}
	)
);
ServicesTab.displayName = "ServicesTab";

const CategoryItems = () => {
	const params = useLocalSearchParams();
	const categoryName = (params.categoryName as string) || "Category";
	const categoryId = params.categoryId as string;
	const scrollableTabViewRef = useRef<any>(null);
	const [firstIndex, setFirstIndex] = useState(0);
	const activeTabRef = useRef<number>(0); // 0 = All, 1 = Products, 2 = Services
	const [searchQuery, setSearchQuery] = useState("");
	const storeInfo = useSelector((state: RootState) => state.user.storeInfo);
	const dispatch = useDispatch();
	const { deleteProducts: deleteProductsFromHook, isDeletingProducts } = useStore();
	const { deleteServices, isDeletingServices } = useDeleteServices();
	const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
	const [openDeleteModal, setOpenDeleteModal] = useState(false);
	const [selectedItemType, setSelectedItemType] = useState<"product" | "service" | null>(null);

	// Fetch items from /v1/items endpoint (grouped by category name)
	const { getItems, isGettingItems } = useGetStoreItems({
		enabled: true,
		storeId: storeInfo?.id,
		page: 1,
		limit: 1000, // Get all items for the category
	});


	// Fetch products (fallback if items endpoint doesn't work)
	const {
		storeProducts,
		hasNextPage: hasNextPageProducts,
		fetchNextPage: fetchNextPageProducts,
		isFetchingNextPage: isFetchingNextPageProducts,
	} = useGetStoreProducts({ enabled: true, storeId: storeInfo?.id });

	// Fetch services (fallback if items endpoint doesn't work)
	const {
		storeServices,
		hasNextPage: hasNextPageServices,
		fetchNextPage: fetchNextPageServices,
		isFetchingNextPage: isFetchingNextPageServices,
	} = useGetServices({ enabled: true, storeId: storeInfo?.id });

	// Extract products and services from /v1/items endpoint by category name
	const itemsFromEndpoint = useMemo(() => {
		// Wait for data to load
		if (isGettingItems) {
			// console.log("⏳ CategoryItems - Still loading items...");
			return { products: [], services: [] };
		}

		const itemsData = getItems?.data?.items;
		
		if (!itemsData || typeof itemsData !== "object" || !categoryName) {
		
			return { products: [], services: [] };
		}

		// Get items for the specific category name (case-insensitive match, trim whitespace)
		const normalizedCategoryName = categoryName.trim().toLowerCase();
		const categoryKey = Object.keys(itemsData).find((key) => key.trim().toLowerCase() === normalizedCategoryName);


		if (!categoryKey) {
			// console.log("⚠️ CategoryItems - No matching category found");
			return { products: [], services: [] };
		}

		const categoryData = itemsData[categoryKey];
		if (!categoryData) {
			// console.log("⚠️ CategoryItems - No category data found");
			return { products: [], services: [] };
		}


		// Transform products to match the expected structure (nested in product property)
		// Include complimentary_groups and extras_groups so they display when editing (same as VendorsProfile)
		const products = (categoryData.products || []).map((rawProduct: any) => {
			// Handle both flat and nested structures from /items API
			const p = rawProduct?.product || rawProduct;
			return {
				product: {
					id: p.id,
					product_name: p.product_name,
					price: p.price,
					category_id: p.category_id,
					category_name: p.category_name,
					description: p.description,
					status: p.status,
					quantity: p.quantity,
					created_at: p.created_at,
					updated_at: p.updated_at,
					complimentary_groups: p.complimentary_groups || [],
					extras_groups: p.extras_groups || [],
				},
				images: rawProduct.images || p.images || [],
			};
		});

		// Transform services to match the expected structure (nested in service property)
		const services = (categoryData.services || []).map((service: any) => ({
			service: {
				id: service.id,
				service_name: service.service_name,
				min_price: service.min_price,
				max_price: service.max_price,
				category_id: service.category_id,
				category_name: service.category_name,
				description: service.description,
				status: service.status,
				pricing_type: service.pricing_type,
				packages: service.packages || [],
				created_at: service.created_at,
				updated_at: service.updated_at,
			},
			images: service.images || [],
		}));


		return { products, services };
	}, [getItems, categoryName, isGettingItems]);

	// Use items from /v1/items endpoint if available, otherwise fallback to filtered products/services
	const products = useMemo(() => {
		// If we have items from /v1/items endpoint, use those
		if (itemsFromEndpoint.products.length > 0) {
			return itemsFromEndpoint.products;
		}

		// Otherwise, filter from products endpoint
		const allProducts = storeProducts?.pages?.flatMap((page) => page?.data?.products ?? []) ?? [];
		if (categoryId) {
			// Convert categoryId to both string and number for flexible comparison
			const categoryIdStr = String(categoryId);
			const categoryIdNum = Number(categoryId);

			return allProducts.filter((product: any) => {
				const productCategoryId = product?.product?.category_id;
				const directCategoryId = product?.category_id;
				const productCategoryName = product?.product?.category_name;

				// Check by ID (string or number) or by name
				return (
					(productCategoryId !== undefined && (String(productCategoryId) === categoryIdStr || Number(productCategoryId) === categoryIdNum)) ||
					(directCategoryId !== undefined && (String(directCategoryId) === categoryIdStr || Number(directCategoryId) === categoryIdNum)) ||
					(productCategoryName && productCategoryName.toLowerCase() === categoryName.toLowerCase())
				);
			});
		}
		return allProducts;
	}, [itemsFromEndpoint.products, storeProducts, categoryId, categoryName]);

	const services = useMemo(() => {
		// If we have items from /v1/items endpoint, use those
		if (itemsFromEndpoint.services.length > 0) {
			return itemsFromEndpoint.services;
		}

		// Otherwise, filter from services endpoint
		const allServices = storeServices?.pages?.flatMap((page) => page?.data?.services ?? []) ?? [];
		if (categoryId) {
			// Convert categoryId to both string and number for flexible comparison
			const categoryIdStr = String(categoryId);
			const categoryIdNum = Number(categoryId);

			return allServices.filter((service: any) => {
				const serviceCategoryId = service?.service?.category_id;
				const directCategoryId = service?.category_id;
				const serviceCategoryName = service?.service?.category_name;

				// Check by ID (string or number) or by name
				return (
					(serviceCategoryId !== undefined && (String(serviceCategoryId) === categoryIdStr || Number(serviceCategoryId) === categoryIdNum)) ||
					(directCategoryId !== undefined && (String(directCategoryId) === categoryIdStr || Number(directCategoryId) === categoryIdNum)) ||
					(serviceCategoryName && serviceCategoryName.toLowerCase() === categoryName.toLowerCase())
				);
			});
		}
		return allServices;
	}, [itemsFromEndpoint.services, storeServices, categoryId, categoryName]);

	const handleDelete = useCallback((id: string, type: "product" | "service") => {
		setSelectedItemId(id);
		setSelectedItemType(type);
		setOpenDeleteModal(true);
	}, []);

	const confirmDelete = useCallback(() => {
		if (selectedItemId && selectedItemType) {
			if (selectedItemType === "product") {
				deleteProductsFromHook(selectedItemId);
			} else {
				deleteServices(selectedItemId);
			}
			setOpenDeleteModal(false);
			setSelectedItemId(null);
			setSelectedItemType(null);
		}
	}, [selectedItemId, selectedItemType, deleteProductsFromHook, deleteServices]);

	const handleFABPress = () => {
		const currentTab = activeTabRef.current;
		if (currentTab === 0 || currentTab === 1) {
			// All or Products
			router.push("/(product)/AddProduct");
		} else {
			// Services
			router.push("/(product)/AddServices");
		}
	};

	const handleTabChange = useCallback((index: number, tabLabel: string) => {
		activeTabRef.current = index;
		setFirstIndex(index);
	}, []);

	// Filter data by search query
	const filterBySearch = useCallback(
		(data: any[]) => {
			if (!searchQuery.trim()) return data;
			const query = searchQuery.toLowerCase();
			return data.filter((item) => {
				const name = item?.product?.product_name || item?.service?.service_name || item?.name || "";
				return name.toLowerCase().includes(query);
			});
		},
		[searchQuery]
	);

	const renderItem = useCallback(
		({ item, i }: any) => {
			const heights = [173, 220, 190, 250, 200];
			const itemHeight = heights[i % heights.length];
			const isProduct = !!item?.product;
			const itemId = isProduct ? item?.product?.id : item?.service?.id || item?.id;

			const onDelete = () => {
				if (itemId) {
					handleDelete(itemId, isProduct ? "product" : "service");
				}
			};

			// console.log("item",JSON.stringify(item, null, 2))


			return (
				<ProductCard data={item} onDelete={onDelete} otherStyles={{ marginRight: 16 }} customHeight={itemHeight} quantity={0} type="vendorProduct" />
			);
		},
		[handleDelete]
	);

	// Create stacks array for ScrollableTabView
	const stacks = useMemo(
		() => [
			{
				screen: AllTab,
				tabLabel: `All (${products.length + services.length})`,
				toProps: {
					products,
					services,
					searchQuery,
					isGettingItems,
					filterBySearch,
					renderItem,
					itemsFromEndpoint,
					hasNextPageProducts,
					isFetchingNextPageProducts,
					fetchNextPageProducts,
					hasNextPageServices,
					isFetchingNextPageServices,
					fetchNextPageServices,
				},
			},
			{
				screen: ProductsTab,
				tabLabel: `Products (${products.length})`,
				toProps: {
					products,
					searchQuery,
					isGettingItems,
					filterBySearch,
					renderItem,
					itemsFromEndpoint,
					hasNextPageProducts,
					isFetchingNextPageProducts,
					fetchNextPageProducts,
				},
			},
			{
				screen: ServicesTab,
				tabLabel: `Services (${services.length})`,
				toProps: {
					services,
					searchQuery,
					isGettingItems,
					filterBySearch,
					renderItem,
					itemsFromEndpoint,
					hasNextPageServices,
					isFetchingNextPageServices,
					fetchNextPageServices,
				},
			},
		],
		[
			products,
			services,
			searchQuery,
			isGettingItems,
			filterBySearch,
			renderItem,
			itemsFromEndpoint,
			hasNextPageProducts,
			isFetchingNextPageProducts,
			fetchNextPageProducts,
			hasNextPageServices,
			isFetchingNextPageServices,
			fetchNextPageServices,
		]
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
							placeholder="Search all items"
							sufixElement={<SearchIcon width={24} height={24} color={Colors.gray.medium} />}
							searchable={true}
							value={searchQuery}
							onSearch={setSearchQuery}
						/>
					</View>
				</View>

				{/* ScrollableTabView */}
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
					onEndReachedThreshold={0.1}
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

				{/* Delete Modal */}
				<BlockUserModal
					title={selectedItemType === "service" ? "Delete service" : "Delete product"}
					showClosBtn={true}
					loading={isDeletingProducts || isDeletingServices}
					svg={<TrashFullIcon />}
					subTitle1={
						selectedItemType === "service"
							? "Deleting this service will remove it from your store permanently. If you plan to update it later, consider editing it instead."
							: "Deleting this product will remove it from your store permanently. If you plan to update it later, consider editing it instead."
					}
					subTitle2={
						selectedItemType === "service" ? "Are you sure you want to delete this service?" : "Are you sure you want to delete this product?"
					}
					variant="primary"
					onCancel={confirmDelete}
					leftBtnText="Delete"
					rightBtnText={selectedItemType === "service" ? "Edit service" : "Edit product"}
					visible={openDeleteModal}
					onClose={() => {
						setOpenDeleteModal(false);
						setSelectedItemId(null);
						setSelectedItemType(null);
					}}
					onBlock={() => {
						setOpenDeleteModal(false);
						if (selectedItemId && selectedItemType) {
							if (selectedItemType === "product") {
								const allData = [...products, ...services];
								const item = allData.find((i: any) => i?.product?.id === selectedItemId || i?.id === selectedItemId);
								if (item) {
									// Set productDatas and images in Redux (same as ProductCard) so AddProduct shows complimentary_groups and extras_groups
									dispatch(setState({ key: "selectedProductImages", value: item?.images || [] }));
									dispatch(setState({ key: "productDatas", value: { images: item.images, products: item?.product } }));
									router.push({
										pathname: "/(product)/AddProduct",
										params: { editProduct: JSON.stringify(item) },
									});
								}
							} else {
								const allData = [...products, ...services];
								const item = allData.find((i: any) => i?.service?.id === selectedItemId || i?.id === selectedItemId);
								if (item) {
									router.push({
										pathname: "/(product)/AddServices",
										params: { updateProduct: JSON.stringify(item) },
									});
								}
							}
						}
						setSelectedItemId(null);
						setSelectedItemType(null);
					}}
				/>
			</View>
		</Wrapper>
	);
};

export default CategoryItems;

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
	tabContentContainer: {
		flex: 1,
		backgroundColor: Colors.primary.main,
		width: "92%",
	},
});

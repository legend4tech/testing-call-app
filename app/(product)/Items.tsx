import Cuate from "@/assets/svgs/cuate.svg";
import Info from "@/assets/svgs/info-circle.svg";
import AppButton from "@/components/buttons/AppButton";
import Typography from "@/components/formatting/Typography";
import BlockUserModal from "@/components/modals/BlockUserModal";
import { BottomSheetModal } from "@/components/ui/CustomBottomSheet";
import ItemsCard from "@/components/ui/ItemsCard";
import MainSearchBar from "@/components/ui/MainSearchBar";
import TopHeader from "@/components/ui/TopHeader";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import Icons from "@/constants/Icons";
import { listText } from "@/data/dummyData";
import useGetStoreProducts from "@/hooks/products/useGetStoreProducts";
import useGetServices from "@/hooks/services/useGetServices";
import { useStore } from "@/hooks/store/useStore";
import { RootState } from "@/redux/store";
import { FlashList } from "@shopify/flash-list";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import { ActivityIndicator, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSelector } from "react-redux";

const Items = () => {
	const [itemId, setItemId] = useState("");
	const [showBackModal, setShowBackModal] = useState(false);
	const storeInfo = useSelector((state: RootState) => state.user.storeInfo);

	const isServiceStore = (storeInfo?.store_type as string | undefined) === "Service";

	const { deleteItem, isDeletingItem } = useStore();

	const [visible, setVisible] = useState(false);
	const handleDelete = function (id: string) {
		deleteItem(id);
	};

	// Fetch products with pagination
	const {
		storeProducts,
		hasNextPage: hasNextPageProducts,
		fetchNextPage: fetchNextPageProducts,
		isFetchingNextPage: isFetchingNextPageProducts,
	} = useGetStoreProducts({ enabled: true, storeId: storeInfo?.id });
	const products = useMemo(() => storeProducts?.pages?.flatMap((page) => page?.data?.products ?? []) ?? [], [storeProducts]);

	// Fetch services with pagination
	const {
		storeServices,
		hasNextPage: hasNextPageServices,
		fetchNextPage: fetchNextPageServices,
		isFetchingNextPage: isFetchingNextPageServices,
	} = useGetServices({ enabled: true, storeId: storeInfo?.id });
	const services = useMemo(() => {
		const servicesData = storeServices?.pages?.flatMap((page) => page?.data?.services ?? []) ?? [];
		// Handle double-nested structure: unwrap {service: {service: {...}}} to {service: {...}}
		return servicesData.map((item: any) => {
			// If we have nested service.service, unwrap it
			if (item?.service?.service) {
				return {
					service: item.service.service,
					images: item.service.images || item.images,
					...Object.keys(item)
						.filter((key) => key !== "service")
						.reduce((acc, key) => ({ ...acc, [key]: item[key] }), {}),
				};
			}
			return item;
		});
	}, [storeServices]);

	// Create flattened list with section headers for FlashList
	const listData = useMemo(() => {
		type Item = {
			type: "header" | "item";
			title?: string;
			data?: any;
			sectionType?: "product" | "service";
		  };
		  
		  const items: Item[] = [];
		  

		if (products.length > 0) {
			items.push({ type: "header", title: "Products", sectionType: "product" });
			products.forEach((product) => {
				items.push({ type: "item", data: product, sectionType: "product" });
			});
		}

		if (services.length > 0) {
			items.push({ type: "header", title: "Services", sectionType: "service" });
			services.forEach((service) => {
				items.push({ type: "item", data: service, sectionType: "service" });
			});
		}

		return items;
	}, [products, services]);

	const insets = useSafeAreaInsets();
	return (
		<Wrapper useBottomSafeArea={false}>
			<View className="h-full w-full py-[10px] flex-1 bg-primary">
				<View className="flex-row justify-between items-center mb-6">
					<View className="flex-row items-center">
						<TopHeader title={"Items"} otherStyle={{ paddingHorizontal: 0 }} />
					</View>
					<TouchableOpacity
						onPress={() => setVisible((prev) => !prev)}
						className="h-10 w-10 rounded-full bg-[#1C1C1C] flex-row justify-center items-center">
						<Info />
					</TouchableOpacity>
				</View>
				<View className="pb-4">
					<MainSearchBar placeholder="Search items" />
				</View>

				{listData.length > 0 ? (
					<FlashList
						data={listData}
						// estimatedItemSize={80}
						showsVerticalScrollIndicator={false}
						contentContainerStyle={{ paddingBottom: 200 }}
						getItemType={(item) => item.type}
						onEndReached={() => {
							// Determine which section we're at the end of
							// Check if we're near the end of services section
							if (services.length > 0 && hasNextPageServices && !isFetchingNextPageServices) {
								fetchNextPageServices();
							}
							// Check if we're near the end of products section
							else if (products.length > 0 && hasNextPageProducts && !isFetchingNextPageProducts) {
								fetchNextPageProducts();
							}
						}}
						onEndReachedThreshold={0.5}
						ListFooterComponent={
							isFetchingNextPageProducts || isFetchingNextPageServices ? (
								<View style={{ paddingVertical: 20, alignItems: "center" }}>
									<ActivityIndicator size="small" color={Colors.white.medium} />
								</View>
							) : null
						}
						renderItem={({ item }) => {
							if (item.type === "header") {
								// Count items in this section
								const sectionCount = item.sectionType === "product" ? products.length : services.length;
								return (
									<View style={{ marginTop: 24, marginBottom: 12 }}>
										<Typography size={18} weight="600" color={Colors.white.light}>
											{item.title} ({sectionCount})
										</Typography>
									</View>
								);
							}

							// Render item card
							const itemId = item.sectionType === "product" ? item.data?.product?.id || item.data?.id : item.data?.service?.id || item.data?.id;

							return (
								<View style={{ marginBottom: 12 }}>
									<ItemsCard
										key={itemId}
										data={item.data}
										onEdit={() => router.push("/(product)/EditItem")}
										onDeleteItem={(id) => {
											setItemId(id);
											setShowBackModal(true);
										}}
									/>
								</View>
							);
						}}
						ListEmptyComponent={
							<View className="flex-1 items-center justify-center place-items-center" style={{ minHeight: 400 }}>
								<View className="items-center">
									<Typography style={{ margin: "auto", flexShrink: 1 }} size={16} color={Colors.white.dark}>
										You have not created any item for your store,
									</Typography>
									<Typography size={16} color={Colors.white.dark}>
										create an item to see them here
									</Typography>
								</View>
							</View>
						}
					/>
				) : (
					<View className="flex-1 items-center justify-center place-items-center" style={{ minHeight: 400 }}>
						<View className="items-center">
							<Typography style={{ margin: "auto", flexShrink: 1 }} size={16} color={Colors.white.dark}>
								You have not created any item for your store,
							</Typography>
							<Typography size={16} color={Colors.white.dark}>
								create an item to see them here
							</Typography>
						</View>
					</View>
				)}

				<BlockUserModal
					loading={isDeletingItem}
					visible={showBackModal}
					title="Delete item"
					showClosBtn={true}
					onCancel={() => {
						if (itemId) {
							handleDelete(itemId);
							setShowBackModal(false);
						}
					}}
					img={Icons.trash}
					onBlock={() => {
						setShowBackModal(false);
						router.push("/(product)/EditItem");
					}}
					onClose={() => setShowBackModal(false)}
					subTitle1="Deleting this item will remove it from your store permanently. If you plan to restock later, consider updating item status as out of stock instead."
					subTitle2="Are you sure you want to delete this item?"
					leftBtnText="Delete"
					rightBtnText="Update status"
					variant={"primary"}
				/>
			</View>
			<BottomSheetModal
				backdropOpacity={0.5}
				header={
					<Typography size={20} weight="700" color={Colors.white.dark}>
						About item
					</Typography>
				}
				scrollable={true}
				snapPoints={["75%"]}
				visible={visible}
				onClose={() => setVisible(false)}>
				<View className="h-full w-full py-[10px] flex-1 bg-primary">
					<View className="my-8 justify-center items-center">
						<Cuate />
					</View>
					<Typography weight="500" size={16} color={Colors.white.light}>
						An item is a single option a customer can select — like Small, Coke, Red, or Beef.
					</Typography>

					<View className="mt-5">
						{listText.map((val, i) => (
							<View key={i} className="mb-5">
								<Typography weight="500" size={16} color={Colors.white.light}>
									{val.label}
								</Typography>
								{val.items.map((list, i) => (
									<View key={i} className="flex-row items-start">
										<Typography weight="500" size={16} color={Colors.white.light}>
											•
										</Typography>
										<Typography weight="500" size={16} color={Colors.white.light} style={{ marginLeft: 12 }}>
											{list}
										</Typography>
									</View>
								))}
							</View>
						))}
					</View>

					<Typography weight="500" size={16} style={{ paddingBottom: 68 }} color={Colors.white.light}>
						So go ahead and create an item now — you’ll control how it shows later in your product setup.
					</Typography>
				</View>
			</BottomSheetModal>
			<View className="absolute right-5 left-5" style={{ position: "absolute", right: 20, left: 20, bottom: insets.bottom }}>
				<AppButton isLoading={false} title="New item" height={56} handlePress={() => router.push("/(product)/AddProduct")} />
			</View>
		</Wrapper>
	);
};

export default Items;

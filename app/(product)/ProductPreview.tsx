import AppButton from "@/components/buttons/AppButton";
import BackButton from "@/components/buttons/BackButton";
import Typography from "@/components/formatting/Typography";
import { CartNewIcon } from "@/components/icons/CartNewIcon";
import CartNote from "@/components/modals/CartNote";
import CustomToast from "@/components/modals/CustomToast";
import NotificationModal from "@/components/modals/NotificationModal";
import ActiveCallCard from "@/components/ui/homeModules/ActiveCallCard";
import ComplementaryCard from "@/components/ui/Vendor/ComplementaryCard";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import Icons from "@/constants/Icons";
import { ImageAsset } from "@/helpers/types/store/store.types";
import { getObject } from "@/helpers/utils/appmmkvStorage";
import { formatNaira } from "@/helpers/utils/utils";
import { useStore } from "@/hooks/store/useStore";
import { RootState } from "@/redux/store";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import { Image, ImageBackground, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useSelector } from "react-redux";

const ProductPreview = () => {
	const { product } = useLocalSearchParams();
	const data = JSON.parse(product as any);
	const { userPayload, productImgs } = data;
	const goBack = () => router.back();
	const productImages: ImageAsset[] = useSelector((state: RootState) => state.userStore.selectedProductImages) ?? [];
	const [quantity, setQuantity] = useState(0);
	const [complementaryItems, setComplementaryItems] = useState();
	const [extraItems, setExtraItems] = useState();
	const [confirmReject, setConfirmReject] = useState(false);
	const [showModal, setShowModal] = useState(false);
	const [notify, setNotify] = useState(false);
	const { source } = useLocalSearchParams();
	const { addProducts, isAddingProducts, updateProducts, isUpdatingProducts, storeGroups } = useStore();
	const { productDatas } = useSelector((state: RootState) => state.userStore);
	const { storeInfo } = useSelector((state: RootState) => state.user);

	// Check if we're in editing mode
	const isEditing = !!productDatas?.products?.id;

	const loadComplementaryItems = React.useCallback(async () => {
		// Always load from storage first (for newly added items)
		const storageData = await getObject("complementaryItem");
		const storageExtra = await getObject("extras");

		// If in editing mode, also check productDatas and merge with storage
		if (isEditing && productDatas?.products) {
			const product = productDatas.products;

			// Transform complimentary_groups from API format to component format
			let productDatasComplementary: any[] = [];
			if (product.complimentary_groups && Array.isArray(product.complimentary_groups) && product.complimentary_groups.length > 0) {
				productDatasComplementary = product.complimentary_groups
					.map((group: any) => {
						const groupId = group?.group?.id || group?.group_id || group?.id;
						return {
							compItems: groupId ? [{ id: String(groupId) }] : [],
							minNum: group?.min_selections ?? 0,
							maxNum: group?.max_selections ?? 1,
						};
					})
					.filter((item: any) => item.compItems && item.compItems.length > 0);
			}

			// Merge storage data with productDatas (storage contains newly added items)
			// Storage takes priority - it includes both existing and newly added items
			let mergedComplementary: any[] = [];
			if (storageData && Array.isArray(storageData) && storageData.length > 0) {
				// Use storage data (it contains all items including newly added ones)
				mergedComplementary = storageData;
			} else if (productDatasComplementary.length > 0) {
				// Fall back to productDatas if storage is empty
				mergedComplementary = productDatasComplementary;
			}

			setComplementaryItems(mergedComplementary as any);

			// Transform extras_groups from API format to component format
			let productDatasExtras: any[] = [];
			if (product.extras_groups && Array.isArray(product.extras_groups) && product.extras_groups.length > 0) {
				productDatasExtras = product.extras_groups
					.map((group: any) => {
						const groupId = group?.group?.id || group?.group_id || group?.id;
						return {
							id: String(groupId || ""),
							name: group?.group?.name || group?.name || "",
						};
					})
					.filter((item: any) => item.id);
			}

			// Merge storage extras with productDatas (storage contains newly added items)
			let mergedExtras: any[] = [];
			if (storageExtra && Array.isArray(storageExtra) && storageExtra.length > 0) {
				// Use storage data (it contains all items including newly added ones)
				mergedExtras = storageExtra;
			} else if (productDatasExtras.length > 0) {
				// Fall back to productDatas if storage is empty
				mergedExtras = productDatasExtras;
			}

			setExtraItems(mergedExtras as any);
		} else {
			// Load from storage for new products
			setComplementaryItems(storageData as any);
			setExtraItems(storageExtra as any);
		}
	}, [isEditing, productDatas]);

	// Load on mount
	useEffect(() => {
		loadComplementaryItems();
	}, []);

	// Reload when screen comes into focus (to catch newly added items)
	useFocusEffect(
		React.useCallback(() => {
			loadComplementaryItems();
		}, [loadComplementaryItems])
	);
	// Get groups from storeGroups
	const groupsWithItems = storeGroups?.data?.groups || [];

	// Get selected group IDs from complementaryItems and calculate allCompItems
	const allCompItems = useMemo(() => {
		const selectedGroupIds =
			(complementaryItems as any)?.map((item: any) => item.compItems?.[0]?.id).filter((id: any) => id !== undefined && id !== null) || [];

		// Convert to both string and number sets for flexible comparison
		const selectedGroupIdsString = new Set(selectedGroupIds.map((id: any) => String(id)));
		const selectedGroupIdsNumber = new Set(selectedGroupIds.map((id: any) => Number(id)));

		// Find groups that match selected IDs and extract their products
		const items = groupsWithItems
			.filter((group: any) => {
				const groupId = group?.id;
				const matches = selectedGroupIdsString.has(String(groupId)) || selectedGroupIdsNumber.has(Number(groupId));
				return matches;
			})
			.map((group: any) => {
				// Get products from the group
				const products = group?.products || group?.services || [];
				// Find the complementary item that matches this group to get minNum and maxNum
				const compItem = (complementaryItems as any)?.find((item: any) => {
					const itemGroupId = item.compItems?.[0]?.id;
					return String(itemGroupId) === String(group.id) || Number(itemGroupId) === Number(group.id);
				});

				return {
					id: group.id,
					name: group.name || group.group_name || "",
					items: products.map((product: any) => ({
						id: product?.id || product?.product_id || product?.service_id,
						name: product?.product_name || product?.service_name || product?.name || "",
						price: product?.price || 0,
						image_url: product?.images?.[0]?.url || product?.image_url || product?.images?.[0]?.uri || "",
						subTitle: product?.description || product?.subTitle || "",
					})),
					minNum: compItem?.minNum || 0,
					maxNum: compItem?.maxNum || 1,
				};
			})
			.filter((item: any) => item.items && item.items.length > 0);

		return items;
	}, [complementaryItems, groupsWithItems]);

	const handleCartPress = () => {
		setQuantity(1);
	};

	const handleIncrement = () => {
		setQuantity((prev) => prev + 1);
	};

	const handleDecrement = () => {
		if (quantity === 1) {
			setQuantity(0);
		} else {
			setQuantity((prev) => prev - 1);
		}
	};

	const onNavigate = () => {
		if (source === "onCall") {
			setConfirmReject(false);

			setTimeout(() => {
				setNotify(true);
			}, 200);

			setTimeout(() => {
				setNotify(false);
			}, 1300);
		}
	};

	const onRightNavigate = () => {
		if (source === "onCall") {
			setConfirmReject(false);

			setTimeout(() => {
				setShowModal(true);
			}, 200);
		}
	};
	const onSubmit = function () {
		if (source === "onCall") return;

		// If in edit mode, call updateProducts with newly added complementary/extra items
		if (isEditing && productDatas?.products?.id) {
			const productId = productDatas.products.id;

			// Build complementary_items from storage (includes newly added items)
			const complementary_items = ((complementaryItems ?? []) as any[])
				.map((item: any) => {
					const groupId = item.compItems?.[0]?.id;
					return {
						group_id: groupId ? Number(groupId) : null,
						min_selections: Number(item.minNum ?? 0),
						max_selections: Number(item.maxNum ?? 1),
					};
				})
				.filter((item: any) => item.group_id !== undefined && item.group_id !== null && !isNaN(item.group_id));

			// Build extras_groups from storage (includes newly added items)
			const extrasGroups =
				extraItems && Array.isArray(extraItems)
					? (extraItems as any[])
							.map((item: any) => {
								const groupId = item.id;
								return { group_id: groupId ? Number(groupId) : null };
							})
							.filter((item: any) => item.group_id !== undefined && item.group_id !== null && !isNaN(item.group_id))
					: [];

			// Get new local images (images that don't have URLs - newly added)
			const newLocalImages = productImages.filter((img): img is ImageAsset & { uri: string } => !!img.uri && !img.uri.startsWith("http"));

			// Build updated userPayload with complementary and extra items from storage
			const updatedUserPayload = {
				...userPayload,
				complimentary_groups: complementary_items.length > 0 ? complementary_items : [],
				extras_groups: extrasGroups.length > 0 ? extrasGroups : [],
			};

			updateProducts({
				userPayload: updatedUserPayload,
				storeId: storeInfo?.id,
				Images: newLocalImages, // Can be empty array if no new images
				productId: Number(productId),
			});
		} else {
			// New product - use addProducts
			addProducts({ userPayload, Images: productImgs, storeId: storeInfo?.id });
		}
	};
	const navigateToUsersProfile = () => {
		setShowModal(false);
		router.push({
			pathname: "/(call)/UsersProfile",
			params: { source: "onCall" },
		});
	};

	return (
		<Wrapper useTopSafeArea={!source} paddingH={source === "onCall" ? 0 : 16}>
			<ImageBackground source={source === "onCall" ? require("../../assets/images/call bg.png") : ""} className="h-full w-full" style={{ flex: 1 }}>
				{source === "onCall" ? (
					<View className="mt-16">
						<ActiveCallCard shopName={"Omar`s Kitchen"} timer={"00:01"} />
					</View>
				) : (
					<></>
				)}
				<View
					className="h-full w-full py-[10px] flex-1 bg-primary"
					style={{
						borderTopLeftRadius: source === "onCall" ? 20 : 0,
						borderTopRightRadius: source === "onCall" ? 20 : 0,
						paddingHorizontal: source === "onCall" ? 10 : 0,
					}}>
					<View className="flex-row justify-between items-center">
						<View className="flex-row items-center">
							<BackButton handlePress={goBack} otherStyles="width: 10%" />
							<Typography size={20} weight="700" style={{ marginLeft: 10, color: Colors.white.dark }}>
								{"Preview"}
							</Typography>
						</View>
						{/* {source === 'onCall' && <AmountCard amount={'200'} />} */}
					</View>

					<ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 50 }}>
						{/* {source === 'onCall' && <View className='flex-row justify-between items-center mt-8'>
                        <Typography size={18} weight='400' color={Colors.white.medium}>Total</Typography>
                        <Typography size={24} weight='800' color={Colors.white.light}><Naira /> 3</Typography>
                    </View>} */}
						<View className="flex-row  mt-6">
							<TouchableOpacity className="w-[89px] h-[110px] mr-2.5 relative" onPress={() => router.push("/ImagePreview")}>
								{/* <ImageSwipe images={productImages}/> */}

								<Image source={productImages} className="w-full h-[96px] rounded-xl " />

								<View className="rounded-sm px-1 blur-sm py-0.5 flex-row justify-center items-center bg-[#0E0E0E33] absolute bottom-4 left-2">
									<Typography size={8} weight="400" style={{ color: "#ECECEC" }}>
										{productImages?.length ?? 0}
									</Typography>
									<Image source={Icons.picAvail} className="w-2 h-2 ml-0.5" />
								</View>
								<View className="flex-row items-center justify-center mt-2">
									{productImages.map((dot: any, index) => (
										<View
											key={dot.assetId ?? index.toString()}
											className={`h-1.5 rounded-full mr-1 ${index === 1 ? "w-4 bg-[#DADADA]" : "w-1.5 bg-[#454545]"}`}
										/>
									))}
								</View>
							</TouchableOpacity>
							<View className="flex-1">
								<Typography size={24} weight="800" style={{ color: "#ECECEC" }}>
									{userPayload?.product_name}
								</Typography>
								<Typography size={14} weight="400" style={{ color: Colors.white.dark, marginTop: 8, marginBottom: 4 }}>
									{userPayload?.description}
								</Typography>
								<View className="flex-row items-center justify-between">
									<Typography size={16} weight="600" style={{ color: "#DADADA" }}>
										{formatNaira(userPayload.price)}
									</Typography>
									{!isEditing && (
										<View className="flex-row items-center h-[38px] flex-1 justify-end">
											{quantity > 0 ? (
												<View className="h-[38px] bg-[#45454573] rounded-full w-[45%] flex-row justify-between items-center px-1">
													<TouchableOpacity onPress={handleDecrement}>
														<Image source={Icons.minus} className="w-[30px] h-[30px]" />
													</TouchableOpacity>
													<Typography size={16} weight="600" style={{ color: Colors.white.dark, fontFamily: "Nunito" }}>
														{quantity}
													</Typography>
													<TouchableOpacity onPress={handleIncrement}>
														<Image source={Icons.plus} className="w-[30px] h-[30px]" />
													</TouchableOpacity>
												</View>
											) : (
												<TouchableOpacity onPress={handleCartPress}>
													<CartNewIcon />
												</TouchableOpacity>
											)}
										</View>
									)}
								</View>
							</View>
						</View>

						{allCompItems?.length > 0 && (
							<>
								<Typography size={18} weight="500" style={{ marginTop: 32, color: "#ECECEC" }}>
									Complementary items <Text className="text-[#B42318]">*</Text>
								</Typography>
								<Typography size={16} weight="400" style={{ marginTop: 8, color: Colors.white.dark }}>
									These items are part of the product price
								</Typography>
							</>
						)}
						{allCompItems?.map((item: any, index: any) => (
							<ComplementaryCard
								key={index}
								complementaries={item.items || []}
								hasprice={false}
								showTick={true}
								expandTitle={item.name}
								expandSubTitle={`Choose your preferred ${item?.name?.toLowerCase()}`}
								expandOptions={`Select ${item.minNum || 0} - ${item.maxNum || 1} items`}
							/>
						))}

						{(extraItems as any)?.length > 0 && (
							<>
								<Typography size={18} weight="500" style={{ marginTop: 32, color: "#ECECEC" }}>
									Extra items
								</Typography>
								<Typography size={16} weight="400" style={{ marginTop: 8, color: Colors.white.dark, marginBottom: 8 }}>
									These items are not part of the product price
								</Typography>{" "}
							</>
						)}
						{(extraItems as any)?.map((item: any, index: any) => {
							// Find the group for this extra item
							const group = groupsWithItems.find((g: any) => String(g.id) === String(item.id) || Number(g.id) === Number(item.id));
							const products = group?.products || group?.services || [];
							const transformedProducts = products.map((product: any) => ({
								id: product?.id || product?.product_id || product?.service_id,
								name: product?.product_name || product?.service_name || product?.name || "",
								price: product?.price || 0,
								image_url: product?.images?.[0]?.url || product?.image_url || product?.images?.[0]?.uri || "",
								subTitle: product?.description || product?.subTitle || "",
							}));

							return (
								<ComplementaryCard
									key={index}
									complementaries={transformedProducts || []}
									hasprice={true}
									showTick={true}
									expandTitle={item.name || group?.name || "Extra items"}
									expandSubTitle={`Choose your preferred ${(item.name || group?.name || "items")?.toLowerCase()}`}
									expandOptions={"Select 0 - 1 items"}
								/>
							);
						})}
					</ScrollView>
				</View>

				<CustomToast
					onRightBtnClick={onRightNavigate}
					onClose={onNavigate}
					imageStyle={{ width: 138, height: 144, resizeMode: "cover" }}
					showBtns={true}
					centerpics={Icons.confirm}
					visible={confirmReject}
					title="Are you sure?"
					desc="This product card was created on this call, if you reject you may not get the same deal from this vendor"
				/>
				{!isEditing && <CartNote visible={showModal} onClose={() => setShowModal(false)} onAddToCart={navigateToUsersProfile} />}
				<NotificationModal onClose={() => setNotify(false)} visible={notify} bgColor={"#7A271A"} desc={"You rejected 10 pieces of Grilled Beef"} />
			</ImageBackground>
			<View className="h-[76px] flex-row justify-between absolute right-3 left-3 bottom-5 bg-transparent items-center px-3">
				<AppButton
					variant="secondary"
					title={"Edit product"}
					height={56}
					style={{ width: "49%" }}
					handlePress={() => {
						source === "onCall"
							? router.push({ pathname: "/InstantProduct", params: { products: JSON.stringify(userPayload), source: "onCall" } })
							: router.back();
					}}
				/>
				<AppButton
					isLoading={isAddingProducts || isUpdatingProducts}
					handlePress={onSubmit}
					title={source === "onCall" ? "Send to buyer" : isEditing ? "Update product" : "Save product"}
					style={{ width: "49%" }}
					height={56}
				/>
			</View>
		</Wrapper>
	);
};

export default ProductPreview;

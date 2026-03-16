import Info from "@/assets/svgs/info-circle.svg";
import AboutExtraAndCompliment from "@/components/bottomsheet/AboutExtraAndCompliment";
import ClickDropdownSheet from "@/components/bottomsheet/ClickDropdownSheet";
import AppButton from "@/components/buttons/AppButton";
import FormField from "@/components/formatting/FormField";
import Typography from "@/components/formatting/Typography";
import BlockUserModal from "@/components/modals/BlockUserModal";
import { BottomSheetModal } from "@/components/ui/CustomBottomSheet";
import EmptyStateDetails from "@/components/ui/homeModules/EmptyStateDetails";
import TextDescription from "@/components/ui/TextDescription";
import TopHeader from "@/components/ui/TopHeader";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import Icons from "@/constants/Icons";
import images from "@/constants/images";
import useGetStoreProducts from "@/hooks/products/useGetStoreProducts";
import useGetServices from "@/hooks/services/useGetServices";
import { useStore } from "@/hooks/store/useStore";
import { setState } from "@/redux/reducers/userSlice";
import { RootState } from "@/redux/store";
import { FontAwesome6, MaterialIcons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { ActivityIndicator, Image, Platform, Pressable, ScrollView, TouchableOpacity, View } from "react-native";
import { KeyboardAwareScrollView, useKeyboardHandler } from "react-native-keyboard-controller";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";
import { categoryType } from "./AddProduct";
import AboutGroup from "@/components/bottomsheet/AboutGroup";

const NewExtraGroup = () => {
	type GroupFormValues = {
		group_name: string;
		description: string;
	};

	const { NewGroupUnsavedChnages } = useSelector((state: RootState) => state.user);
	const hasChanges = NewGroupUnsavedChnages && Object.keys(NewGroupUnsavedChnages).length > 0;
	const [groupInfo, setGroupInfo] = useState(false);
	const { group } = useLocalSearchParams();
	const parsedGroup = React.useMemo(() => {
		const editGroup = Array.isArray(group) ? group[0] : group;
		try {
			return JSON.parse(editGroup || "{}");
		} catch {
			return {};
		}
	}, [group]);
	const [visible, setVisible] = useState(false);
	const [showBackModal, setShowBackModal] = useState(false);
	const MAX_CHAR_LIMIT = 100;
	const { groupName } = useLocalSearchParams();
	const { editGroupItem, isEditingGroupItem } = useStore();
	// Safe check before mapping products
	const parsedProducts = parsedGroup?.products && Array.isArray(parsedGroup.products) ? parsedGroup.products : [];

	// Initialize selectedGroups from parsedGroup products when editing, or from NewGroupUnsavedChnages if available
	const initialSelectedGroups = React.useMemo(() => {
		// Priority 1: Use NewGroupUnsavedChnages if available (unsaved changes)
		if (hasChanges && NewGroupUnsavedChnages?.selectedGroups && Array.isArray(NewGroupUnsavedChnages.selectedGroups)) {
			// Normalize IDs to strings
			return NewGroupUnsavedChnages.selectedGroups.map((group: categoryType) => ({
				id: String(group.id),
				name: group.name,
			}));
		}

		// Priority 2: Use products from parsedGroup when editing
		if (parsedProducts.length > 0) {
			return parsedProducts
				.map((product: any) => {
					const productId = product.product?.id || product.id || product.product_id;
					const productName = product.product?.product_name || product.product_name || product.name;
					return {
						id: productId ? String(productId) : "",
						name: productName || "",
					};
				})
				.filter((item: categoryType) => item.id && item.name); // Filter out invalid items
		}

		// Default: empty array
		return [];
	}, [hasChanges, NewGroupUnsavedChnages?.selectedGroups, parsedProducts]);

	const [category, setCategory] = useState<categoryType>(
		hasChanges && NewGroupUnsavedChnages?.groupName ? { name: NewGroupUnsavedChnages.groupName, id: "" } : { name: "select items", id: "" }
	);
	const [selectedGroups, setSelectedGroups] = useState<categoryType[]>(initialSelectedGroups);
	const { control, watch, handleSubmit, reset } = useForm<GroupFormValues>({
		defaultValues: {
			description:
				hasChanges && NewGroupUnsavedChnages?.description
					? NewGroupUnsavedChnages.description
					: parsedGroup?.description
						? parsedGroup.description
						: "",
		},
	});
	const { createGroupItem, isCreatingGroupItem } = useStore();
	const storeInfo = useSelector((state: RootState) => state.user.storeInfo);
	const isServiceStore = (storeInfo?.store_type as string | undefined) === "Service";

	const {
		storeProducts,
		isFetching: isFetchingProducts,
		hasNextPage: hasNextPageProducts,
		fetchNextPage: fetchNextPageProducts,
	} = useGetStoreProducts({ enabled: !isServiceStore, storeId: storeInfo?.id });
	const {
		storeServices,
		isFetching: isFetchingServiceStore,
		hasNextPage: hasNextPageServices,
		fetchNextPage: fetchNextPageServices,
	} = useGetServices({ enabled: isServiceStore, storeId: storeInfo?.id });
	const isFetching = isServiceStore ? isFetchingServiceStore : isFetchingProducts;
	const hasNextPage = isServiceStore ? hasNextPageServices : hasNextPageProducts;
	const fetchNextPage = isServiceStore ? fetchNextPageServices : fetchNextPageProducts;
	const items = isServiceStore
		? storeServices?.pages?.flatMap((page) => page?.data?.services ?? [])
		: storeProducts?.pages?.flatMap((page) => page?.data?.products ?? []);

	useEffect(() => {
		const description =
			hasChanges && NewGroupUnsavedChnages?.description
				? NewGroupUnsavedChnages.description
				: parsedGroup?.description
					? parsedGroup.description
					: "";

		if (NewGroupUnsavedChnages?.name) {
			reset({ group_name: NewGroupUnsavedChnages.name, description });
		} else if (parsedGroup?.name) {
			reset({ group_name: parsedGroup.name, description });
		} else {
			reset({ description });
		}
	}, [NewGroupUnsavedChnages, parsedGroup?.name, parsedGroup?.description, reset, hasChanges]);

	// Sync selectedGroups with initialSelectedGroups when editing (only if state is empty)
	// This ensures the state is properly initialized when editing an existing group
	useEffect(() => {
		// Only sync if:
		// 1. We have initialSelectedGroups (from parsedProducts or NewGroupUnsavedChnages)
		// 2. selectedGroups is empty (user hasn't made any selections yet)
		// 3. initialSelectedGroups has items
		if (initialSelectedGroups.length > 0 && selectedGroups.length === 0) {
			setSelectedGroups(initialSelectedGroups);
		}
	}, [initialSelectedGroups]); // Only depend on initialSelectedGroups

	const thegroupName = watch("group_name");
	const description = watch("description");
	const disable = !description || !thegroupName;
	const dispatch = useDispatch();

	// Convert IDs to numbers for API
	const groupId = selectedGroups
		.map((item) => {
			const id = item.id;
			// Convert to number if it's a string or keep as number
			const numId = typeof id === "string" ? parseInt(id, 10) : Number(id);
			return isNaN(numId) ? null : numId;
		})
		.filter((id): id is number => id !== null && id !== undefined);

	const data = { description: description, name: thegroupName, product_ids: groupId };

	const saveChanges = { ...data, groupName: category.name, selectedGroups };
	const onSubmit = function () {
		if (group) {
			editGroupItem({ data, id: parsedGroup.id });
		} else {
			// console.log("first", data);
			createGroupItem(data);
		}
	};

	const handleUnsavedChanges = function () {
		dispatch(setState({ key: "NewGroupUnsavedChnages", value: saveChanges }));
		setShowBackModal(false);
		router.back();
	};
	const handleDiscard = function () {
		dispatch(setState({ key: "NewGroupUnsavedChnages", value: "" }));
		router.back();
	};
	const handleShowModal = useCallback(() => {
		if (thegroupName || description) {
			setShowBackModal(true);
		} else {
			router.back();
		}
	}, [thegroupName, description]);

	// Keyboard handling for animated button
	const insets = useSafeAreaInsets();
	// Add padding only on Android to prevent button from entering navigation bar area
	// Use a minimum of 24px on Android to ensure button doesn't enter navigation bar
	const isAndroid = Platform.OS === "android";
	const paddingb = isAndroid ? Math.max(24, insets.bottom + 8) : 0;
	// Calculate the base bottom value - on Android use paddingb only, on iOS use insets.bottom
	const baseBottom = isAndroid ? paddingb : insets.bottom;

	const useGranualAnimation = function () {
		const height = useSharedValue(baseBottom);
		const baseBottomValue = baseBottom;
		useKeyboardHandler(
			{
				onMove: (e) => {
					"worklet";
					height.value = Math.max(e.height + baseBottomValue, baseBottomValue);
				},
				onEnd: (e) => {
					"worklet";
					height.value = e.height > 0 ? e.height + baseBottomValue : baseBottomValue;
				},
			},
			[]
		);
		return { height };
	};

	const { height } = useGranualAnimation();
	const buttonAnimatedStyle = useAnimatedStyle(() => {
		return {
			bottom: height.value,
		};
	}, []);

	// Determine if we're editing or creating
	const isEditing = React.useMemo(() => {
		return (groupName && groupName !== "") || (parsedGroup && parsedGroup.id);
	}, [groupName, parsedGroup]);

	return (
		<Wrapper>
			<View className="flex-row justify-between items-center">
				<TopHeader title={isEditing ? "Edit group" : "New group"} otherStyle={{ paddingHorizontal: 0 }} routeTo={handleShowModal} />
				<Pressable onPress={() => setGroupInfo(true)}>
					<Info />
				</Pressable>
			</View>
			<KeyboardAwareScrollView
				bottomOffset={240}
				keyboardShouldPersistTaps="handled"
				enabled={true}
				extraKeyboardSpace={50}
				style={{ flex: 1, backgroundColor: Colors.primary.main }}
				contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 140, paddingTop: 10, flexGrow: 1 }}>
				<View className="w-full bg-primary">
					<FormField
						control={control}
						name="group_name"
						placeholder={(Array.isArray(groupName) ? groupName[0] : groupName) ?? "Group name"}
						label="Group name"
					/>
					<TextDescription
						control={control}
						name="description"
						title="Group description"
						placeHolder="E.g. Choose your preferred protein, size, drink"
						maxChar={MAX_CHAR_LIMIT}
						rules={{
							required: "Group description is required",
							validate: (value) => value.length <= MAX_CHAR_LIMIT || `Cannot exceed ${MAX_CHAR_LIMIT} characters`,
						}}
					/>

					<AboutGroup visible={groupInfo} onClose={() => setGroupInfo(false)} />

					<ClickDropdownSheet
						onClick={() => setVisible(true)}
						mgTop={20}
						textIcon={<Info stroke={Colors.gray.medium} />}
						bgColor={Colors.background.modal}
						title="Select items"
						titleColor={Colors.gray.medium}
						placeholder="Select items"
						selectedVal={
							selectedGroups.length > 0
								? selectedGroups.map((item) => item.name).join(", ")
								: parsedProducts.length > 0
									? parsedProducts
											.map((item: any) => {
												const productName = item.product?.product_name || item.product_name || item.name;
												return productName || "";
											})
											.filter(Boolean)
											.join(", ")
									: "Select items"
						}
					/>
					<BottomSheetModal
						snapPoints={["60%"]}
						visible={visible}
						onClose={() => setVisible(false)}
						scrollable={true}
						header={
							<Typography size={20} weight="700" color="#B5B5B5">
								Select items
							</Typography>
						}
						footer={<AppButton title="Add" handlePress={() => setVisible(false)} />}
						contentContainerStyle={{ flex: 1, padding: 16 }}>
						<ScrollView
							style={{ flex: 1 }}
							contentContainerStyle={{ paddingBottom: 100 }}
							showsVerticalScrollIndicator={true}
							onScroll={({ nativeEvent }) => {
								const { layoutMeasurement, contentOffset, contentSize } = nativeEvent;
								const paddingToBottom = 100;
								const isCloseToBottom = layoutMeasurement.height + contentOffset.y >= contentSize.height - paddingToBottom;
								if (isCloseToBottom && hasNextPage && !isFetching) {
									fetchNextPage();
								}
							}}
							scrollEventThrottle={400}>
							{/* Header */}
							<TouchableOpacity
								style={{
									marginBlock: 15,
									flexDirection: "row",
									justifyContent: "space-between",
									alignItems: "center",
									marginRight: 12,
								}}
								onPress={() => {
									setVisible(false);
									router.push(isServiceStore ? "/(product)/AddServices" : "/(product)/AddProduct");
								}}>
								<Typography size={16} weight="400" color={Colors.white.light}>
									Create new item
								</Typography>
								<FontAwesome6 name="add" size={20} color="#0B5297" />
							</TouchableOpacity>

							{/* Items List */}
							{items && items.length > 0 ? (
								items.map((item: any) => {
									// Normalize IDs to strings for consistent comparison
									const itemId = isServiceStore ? item?.service?.id : item?.product?.id;
									const normalizedItemId = itemId ? String(itemId) : null;

									const isSelected = normalizedItemId
										? selectedGroups.some((group) => {
												const normalizedGroupId = group.id ? String(group.id) : null;
												return normalizedGroupId === normalizedItemId;
											})
										: false;

									const itemKey = (isServiceStore ? item?.service?.id : item?.product?.id)?.toString() || Math.random().toString();

									return (
										<TouchableOpacity
											key={itemKey}
											onPress={() => {
												setSelectedGroups((prev) => {
													const currentItemId = isServiceStore ? item?.service?.id : item?.product?.id;
													const currentItemName = isServiceStore ? item?.service?.service_name : item?.product?.product_name;

													if (!currentItemId || !currentItemName) return prev; // Guard against undefined values

													// Normalize IDs for comparison
													const normalizedCurrentId = String(currentItemId);

													// Check if item is already selected using normalized IDs
													const isCurrentlySelected = prev.some((group) => {
														const normalizedGroupId = group.id ? String(group.id) : null;
														return normalizedGroupId === normalizedCurrentId;
													});

													if (isCurrentlySelected) {
														// Remove item if already selected
														return prev.filter((group) => {
															const normalizedGroupId = group.id ? String(group.id) : null;
															return normalizedGroupId !== normalizedCurrentId;
														});
													} else {
														// Add item if not selected
														return [...prev, { id: String(currentItemId), name: currentItemName }];
													}
												});
											}}
											style={{
												flexDirection: "row",
												alignItems: "center",
												justifyContent: "space-between",
												paddingVertical: 8,
											}}>
											<View className="flex-row items-center">
												<Image source={{ uri: item.images?.[0]?.url }} style={{ marginRight: 12, width: 20, height: 20, borderRadius: 10 }} />
												<Typography size={16} weight="400" color={Colors.white.light}>
													{isServiceStore ? item?.service?.service_name : item?.product?.product_name || "Unnamed Item"}
												</Typography>
											</View>
											<View
												style={{
													height: 24,
													width: 24,
													marginRight: 12,
													borderRadius: 4,
													alignItems: "center",
													justifyContent: "center",
													backgroundColor: isSelected ? "#0B5297" : "transparent",
													borderWidth: isSelected ? 0 : 1,
													borderColor: "#292929",
												}}>
												{isSelected && <MaterialIcons name="done" size={16} color="white" />}
											</View>
										</TouchableOpacity>
									);
								})
							) : isFetching ? (
								<ActivityIndicator size="large" color="#ECECEC" style={{ marginTop: 20, alignSelf: "center" }} />
							) : (
								<EmptyStateDetails
									icon={Icons.emptyP}
									message={"Your product list is empty"}
									actionText="Add product"
									onAction={() => {
										setVisible(false);
										router.push(isServiceStore ? "/(product)/AddServices" : "/(product)/AddProduct");
									}}
									parrentColor="rgba(154, 102, 50, 0.21)"
									innerColors={["#9A6612", "#9A6632"]}
								/>
							)}

							{/* Footer - Loading indicator */}
							{isFetching && hasNextPage && <ActivityIndicator size="small" color="#ECECEC" style={{ marginTop: 20 }} />}
						</ScrollView>
					</BottomSheetModal>
				</View>
			</KeyboardAwareScrollView>

			<BlockUserModal
				onCancel={handleDiscard}
				visible={showBackModal}
				title="Unsaved changes"
				showClosBtn={true}
				onBlock={handleUnsavedChanges}
				img={Icons.warning}
				onClose={() => {
					setShowBackModal(false);
				}}
				subTitle1="You're about to leave without saving this item. If you exit now, your progress will be lost and the item won't be saved."
				subTitle2="Would you like to save before leaving?"
				leftBtnText="Discard and exit"
				rightBtnText="Save before leaving"
				variant={"primary"}
			/>

			{/* Animated button that moves with keyboard */}
			<Animated.View
				style={[
					{
						position: "absolute",
						left: 20,
						right: 20,
						paddingTop: 16,
						paddingBottom: Platform.OS === "android" ? insets.bottom + 20 : 0,
						bottom: baseBottom,
					},
					buttonAnimatedStyle,
				]}>
				<AppButton
					disabled={disable || isEditingGroupItem}
					handlePress={handleSubmit(onSubmit)}
					isLoading={isCreatingGroupItem || isEditingGroupItem}
					title={isEditing ? "Update group" : "Create group"}
					height={56}
				/>
			</Animated.View>
		</Wrapper>
	);
};

export default NewExtraGroup;

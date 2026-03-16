import ClickDropdownSheet from "@/components/bottomsheet/ClickDropdownSheet";
import ExtraAndComplementaryProductStore from "@/components/bottomsheet/ExtraAndComplementaryProductStore";
import RemoveImgSheet from "@/components/bottomsheet/RemoveImgSheet";
import AppButton from "@/components/buttons/AppButton";
import FormField from "@/components/formatting/FormField";
import Typography from "@/components/formatting/Typography";
import { Naira } from "@/components/icons/Naira";
import BlockUserModal from "@/components/modals/BlockUserModal";
import { AdditionalItemModal } from "@/components/modals/product/AdditionalItemModal";
import DraggableFlatlist from "@/components/screen-components/DraggableFlatlist";
import AdditionalItems from "@/components/ui/AdditionalItems";
import AppPicker, { PickerOption } from "@/components/ui/AppPicker";
import TextDescription from "@/components/ui/TextDescription";
import TopHeader from "@/components/ui/TopHeader";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import Icons from "@/constants/Icons";
import images from "@/constants/images";
import { ImageAsset } from "@/helpers/types/store/store.types";
import { getObject, removeStoredItem, setObject } from "@/helpers/utils/appmmkvStorage";
import showToast from "@/helpers/utils/showToast";
import useGetProductCategories from "@/hooks/products/useGetProductCategories";
import { useStore } from "@/hooks/store/useStore";
import { pickBannerImage } from "@/hooks/useImage";
import { setState } from "@/redux/reducers/storeSlice";
import { RootState } from "@/redux/store";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { useNavigation } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import {
	Image,
	Keyboard,
	KeyboardAvoidingView,
	Platform,
	ScrollView,
	StyleSheet,
	Text,
	TouchableOpacity,
	TouchableWithoutFeedback,
	View,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";

const productStatus = [
	{
		label: "Available",
		value: "Available",
	},
	{
		label: "Out of Stock",
		value: "Out of stock",
	},
];

export interface categoryType {
	name: string;
	id: string | number;
}
export type ComplementaryItem = {
	compItems?: { id: string }[];
	minNum: number;
	maxNum: number;
};
type FormFields = {
	product_name: string;
	product_price: string;
	description: string;
	available_quantity?: string;
};

const AddProduct = () => {
	const router = useRouter();
	const { storeFormData, productDatas } = useSelector((state: RootState) => state.userStore);
	const { storeInfo } = useSelector((state: RootState) => state.user as any);
	const { editProduct } = useLocalSearchParams<{ editProduct: string }>();

	// Safe JSON parsing with error handling
	let editData: any = null;
	try {
		if (editProduct && typeof editProduct === "string") {
			const parsed = JSON.parse(editProduct);
			// Validate that this is actually product data, not service data
			if (parsed?.service && !parsed?.product) {
				console.warn("⚠️ Service data detected in AddProduct component, resetting");
				editData = null;
			} else {
				editData = parsed;
			}
		}
	} catch (error) {
		console.error("❌ Error parsing product data:", error);
		editData = null;
	}
	const [deleteExtra, setDeleteExtra] = useState(false);
	const [deleteComplimentaryItems, setDeleteComplimentaryItems] = useState(false);
	const [selectedStatus, setSelectedStatus] = useState<PickerOption | null>(() => {
		if (storeFormData?.productStatus) {
			return storeFormData?.productStatus;
		} else if (productDatas) {
			return {
				label: productDatas?.products?.status,
				value: productDatas?.products?.status,
			};
		} else {
			return null;
		}
	});

	const [productImgs, setProductImgs] = useState<ImagePicker.ImagePickerAsset[]>([]);

	const [showAdditionalItemModal, setShowAdditionalItemModal] = useState(false);
	const [isDeleteImage, setIsDeleteImage] = useState(false);
	const [selectedImg, setSelectedImg] = useState("");
	const [complementaryItems, setComplementaryItems] = useState<ComplementaryItem[] | undefined>();
	const [extraItems, setExtraItems] = useState<any[] | undefined>();
	const [categoryDropDown, shoowCategoryDropDown] = useState(false);
	const [selectedGroups, setSelectedGroups] = useState<categoryType[]>(() => {
		// Initialize with current category if it exists
		if (storeFormData?.selectedCategory) {
			return [storeFormData.selectedCategory];
		}
		if (editData) {
			const productData = editData.product || editData;
			const categoryId = productData?.category_id || editData?.category_id || productData?.category?.id || editData?.category?.id;
			const categoryName = productData?.category_name || editData?.category_name || productData?.category?.name || editData?.category?.name;
			if (categoryId || categoryName) {
				return [{ id: categoryId || "", name: categoryName || "Select category" }];
			}
		}
		if (productDatas?.products?.category_id) {
			return [{ id: productDatas.products.category_id, name: productDatas.products.category_name || "Select category" }];
		}
		return [];
	});
	const [showBackModal, setShowBackModal] = useState(false);

	const { addProducts, isAddingProducts, updateProducts, isUpdatingProducts, deleteProductImage, isDeletingProductsImage, storeGroups } = useStore();
	const { data: productCategories } = useGetProductCategories();
	// Memoize productCats to prevent unnecessary re-renders
	const productCats = useMemo(() => productCategories?.data?.categories, [productCategories?.data?.categories]);
	const productId = productDatas?.products?.id;
	const dispatch = useDispatch();

	const MAX_CHAR_LIMIT = 250;
	const [category, setCategory] = useState<categoryType>(() => {
		if (storeFormData?.selectedCategory) {
			return storeFormData.selectedCategory;
		}
		// Check editData first for category when editing
		// Note: We'll also handle finding category name in useEffect when productCats are loaded
		if (editData) {
			const productData = editData.product || editData;
			const categoryId = productData?.category_id || editData?.category_id || productData?.category?.id || editData?.category?.id;
			const categoryName = productData?.category_name || editData?.category_name || productData?.category?.name || editData?.category?.name;
			if (categoryId || categoryName) {
				return {
					name: categoryName || "Select category",
					id: categoryId || "",
				};
			}
		}
		if (productDatas) {
			return {
				name: productDatas?.products?.category_name,
				id: productDatas?.products?.category_id,
			};
		} else {
			return { name: "Select category", id: "" };
		}
	});

	const productImages: ImageAsset[] = useSelector((state: RootState) => state.userStore.selectedProductImages) ?? [];

	const selectImages = async () => {
		const result = await pickBannerImage();
		if (result && !result.canceled && result.assets?.length > 0) {
			const newImg = result.assets[0] as ImageAsset;
			setProductImgs((prev) => [...prev, result.assets[0]]);
			const newArr = [...productImages, newImg];
			dispatch(setState({ key: "selectedProductImages", value: newArr }));
		}
	};

	const {
		control,
		handleSubmit,
		watch,
		formState: { errors },
		setError,
		reset,
	} = useForm<FormFields>({
		mode: "onChange",
		reValidateMode: "onChange",
		defaultValues: {},
	});
	const productName = watch("product_name");
	const productPrice = watch("product_price");
	const desc = watch("description") ?? "";
	const quantity = watch("available_quantity");
	// Use refs to track last processed data to prevent infinite loops
	const lastEditDataRef = useRef<string | null>(null);
	const categoryProcessedRef = useRef<boolean>(false);
	const productCatsLoadedRef = useRef<boolean>(false);

	// Track if productCats have loaded
	useEffect(() => {
		if (productCats && Array.isArray(productCats) && productCats.length > 0) {
			productCatsLoadedRef.current = true;
		}
	}, [productCats]);

	useEffect(() => {
		if (editData) {
			// Create a stable ID for editData
			const editDataId = editData?.product?.id || editData?.id || JSON.stringify(editData);

			// Only process if editData has actually changed
			if (lastEditDataRef.current === editDataId && categoryProcessedRef.current) {
				// Same editData and already processed - only update if productCats just loaded and we need category name
				const productData = editData.product || editData;
				const categoryId = productData.category_id || editData.category_id || productData?.category?.id || editData?.category?.id;

				// Only update if we have category ID, category name is "Select category", and productCats just loaded
				if (categoryId && productCats && Array.isArray(productCats) && productCatsLoadedRef.current) {
					setCategory((currentCategory) => {
						// Only update if current category is "Select category" and matches the ID
						if (currentCategory?.id === categoryId && currentCategory?.name === "Select category") {
							const foundCategory = productCats.find((cat: any) => cat.id === categoryId || cat.id?.toString() === categoryId?.toString());
							if (foundCategory) {
								return {
									name: foundCategory.name,
									id: categoryId,
								};
							}
						}
						return currentCategory;
					});
				}
				return; // Skip rest of processing if editData hasn't changed
			}

			// Process editData for the first time or if it changed
			lastEditDataRef.current = editDataId;
			categoryProcessedRef.current = false;
			const productData = editData.product || editData;

			reset({
				product_name: productData.product_name || "",
				product_price: String(productData.price || productData.product_price || "") || "",
				description: productData.description || "",
				available_quantity: productData.quantity?.toString() || productData.available_quantity?.toString() || "",
			});

			// Set category from editData or nested product
			const categoryId = productData.category_id || editData.category_id || productData?.category?.id || editData?.category?.id;
			const categoryName = productData.category_name || editData.category_name || productData?.category?.name || editData?.category?.name;

			if (categoryId || categoryName) {
				let finalCategoryName = categoryName;
				const finalCategoryId = categoryId;

				// If we only have category_id, find the category name from productCategories
				if (finalCategoryId && !finalCategoryName && productCats && Array.isArray(productCats)) {
					const foundCategory = productCats.find((cat: any) => cat.id === finalCategoryId || cat.id?.toString() === finalCategoryId?.toString());
					if (foundCategory) {
						finalCategoryName = foundCategory.name;
					}
				}

				setCategory({
					name: finalCategoryName || "Select category",
					id: finalCategoryId || "",
				});
				categoryProcessedRef.current = true;
			} else {
				categoryProcessedRef.current = true;
			}
		} else if (productDatas) {
			reset({
				product_name: productDatas?.products?.product_name,
				product_price: String(productDatas?.products?.price),
				description: productDatas?.products?.description,
				available_quantity: productDatas?.products?.quantity?.toString() || productDatas?.products?.available_quantity?.toString() || "",
			});
			// Reset refs when switching to productDatas
			lastEditDataRef.current = null;
			categoryProcessedRef.current = false;
		} else if (storeFormData) {
			reset({
				product_name: storeFormData.productName || "",
				product_price: storeFormData.productPrice || "",
				description: storeFormData.description || "",
				available_quantity: storeFormData.available_quantity?.toString() || "",
			});
			// Reset refs when switching to storeFormData
			lastEditDataRef.current = null;
			categoryProcessedRef.current = false;
		} else {
			// Reset refs when no edit data
			lastEditDataRef.current = null;
			categoryProcessedRef.current = false;
		}
	}, [reset, editData, productDatas, storeFormData]);

	// Separate effect to update category name when productCats loads after editData is processed
	useEffect(() => {
		if (editData && categoryProcessedRef.current && productCatsLoadedRef.current && productCats && Array.isArray(productCats)) {
			const productData = editData.product || editData;
			const categoryId = productData.category_id || editData.category_id || productData?.category?.id || editData?.category?.id;

			if (categoryId) {
				setCategory((currentCategory) => {
					// Only update if current category name is "Select category" and ID matches
					if (currentCategory?.id === categoryId && currentCategory?.name === "Select category") {
						const foundCategory = productCats.find((cat: any) => cat.id === categoryId || cat.id?.toString() === categoryId?.toString());
						if (foundCategory) {
							return {
								name: foundCategory.name,
								id: categoryId,
							};
						}
					}
					return currentCategory;
				});
			}
		}
	}, [productCats, editData]);

	// Disable swipe back gesture on iOS when editing
	const navigation = useNavigation();
	const previousEditModeRef = useRef<boolean>(false);
	const editModeRef = useRef<boolean>(false);

	// Update ref when edit mode changes
	editModeRef.current = !!editData || !!productDatas;

	useEffect(() => {
		if (Platform.OS === "ios") {
			// Only update if edit mode state actually changed
			if (previousEditModeRef.current !== editModeRef.current) {
				previousEditModeRef.current = editModeRef.current;
				navigation.setOptions({
					gestureEnabled: !editModeRef.current,
				});
			}
		}
	}, [navigation, editData, productDatas]);

	// Cleanup on unmount
	useEffect(() => {
		return () => {
			if (Platform.OS === "ios" && previousEditModeRef.current) {
				navigation.setOptions({
					gestureEnabled: true,
				});
			}
		};
	}, [navigation]);

	// Get groups from storeGroups - these have products and services arrays
	const groupsWithItems = storeGroups?.data?.groups || [];

	// Get complementary groups from productDatas if available (for editing)
	const productDatasComplementaryGroups = productDatas?.products?.complimentary_groups || [];

	// For backward compatibility, keep allCompItems for the complementary_items mapping
	// Note: allCompItems might already contain groups with products/services if coming from API
	const allCompItems = (complementaryItems as any)?.flatMap((item: any) => item.compItems) || [];

	// Get selected group IDs from complementaryItems (convert to both string and number for comparison)
	const selectedGroupIds =
		(complementaryItems as any)?.map((item: any) => item.compItems?.[0]?.id).filter((id: any) => id !== undefined && id !== null) || [];

	// Convert to both string and number sets for flexible comparison
	const selectedGroupIdsString = new Set(selectedGroupIds.map((id: any) => String(id)));
	const selectedGroupIdsNumber = new Set(selectedGroupIds.map((id: any) => Number(id)));

	// Merge groups from both productDatas (for editing) and storeGroups (for newly added items)
	// This ensures both existing and newly added complementary groups are displayed
	let complementaryGroupsData: any[] = [];

	// Create a map to track which groups we've already added (by ID)
	const addedGroupIds = new Set<string | number>();

	// First, add groups from productDatas if they're selected (for editing existing groups)
	if (productDatasComplementaryGroups.length > 0 && complementaryItems) {
		productDatasComplementaryGroups.forEach((group: any) => {
			const groupId = group?.group?.id || group?.group_id || group?.id;
			// Check if this group is in selectedGroupIds
			const isSelected = selectedGroupIdsString.has(String(groupId)) || selectedGroupIdsNumber.has(Number(groupId));
			if (isSelected && !addedGroupIds.has(String(groupId)) && !addedGroupIds.has(Number(groupId))) {
				complementaryGroupsData.push({
					id: groupId,
					name: group?.group?.name || group?.name || "",
					products: group?.products || group?.group?.products || [],
					services: group?.services || group?.group?.services || [],
				});
				addedGroupIds.add(String(groupId));
				addedGroupIds.add(Number(groupId));
			}
		});
	}

	// Then, add groups from storeGroups for newly added items (not in productDatas)
	if (groupsWithItems.length > 0) {
		groupsWithItems.forEach((group: any) => {
			const groupId = group?.id;
			// Check if this group is selected but not already added
			const isSelected = selectedGroupIdsString.has(String(groupId)) || selectedGroupIdsNumber.has(Number(groupId));
			const alreadyAdded = addedGroupIds.has(String(groupId)) || addedGroupIds.has(Number(groupId));

			if (isSelected && !alreadyAdded) {
				complementaryGroupsData.push(group);
				addedGroupIds.add(String(groupId));
				addedGroupIds.add(Number(groupId));
			}
		});
	}

	const complementary_items = ((complementaryItems ?? []) as ComplementaryItem[])
		.map((item) => {
			const groupId = item.compItems?.[0]?.id;
			return {
				group_id: groupId ? Number(groupId) : null,
				min_selections: Number(item.minNum ?? 0),
				max_selections: Number(item.maxNum ?? 1),
			};
		})
		.filter((item) => item.group_id !== undefined && item.group_id !== null && !isNaN(item.group_id)); // Filter out invalid entries

	const newLocalImages = productImages.filter((img): img is ImageAsset & { uri: string } => !!img.uri && !img.uri.startsWith("http"));

	// Get extras groups from productDatas if available (for editing)
	const productDatasExtrasGroups = productDatas?.products?.extras_groups || [];
	// Merge extras from both productDatas (for editing) and storeGroups (for newly added items)
	// This ensures both existing and newly added extras groups are displayed with full data
	const extrasGroupsData: any[] = [];
	// Create a map to track which groups we've already added (by ID)
	const addedExtrasGroupIds = new Set<string | number>();
	// Get selected extra group IDs from extraItems
	const selectedExtrasGroupIds: (string | number)[] =
		extraItems && Array.isArray(extraItems)
			? (extraItems as any[]).map((item: any) => item.id).filter((id: any) => id !== undefined && id !== null)
			: [];
	// Convert to both string and number sets for flexible comparison
	const selectedExtrasGroupIdsString = new Set(selectedExtrasGroupIds.map((id: any) => String(id)));
	const selectedExtrasGroupIdsNumber = new Set(selectedExtrasGroupIds.map((id: any) => Number(id)));

	// First, add groups from productDatas if they're selected (for editing existing groups)
	if (productDatasExtrasGroups.length > 0 && extraItems) {
		productDatasExtrasGroups.forEach((group: any) => {
			const groupId = group?.group?.id || group?.group_id || group?.id;
			// Check if this group is in selectedExtrasGroupIds
			const isSelected = selectedExtrasGroupIdsString.has(String(groupId)) || selectedExtrasGroupIdsNumber.has(Number(groupId));
			if (isSelected && !addedExtrasGroupIds.has(String(groupId)) && !addedExtrasGroupIds.has(Number(groupId))) {
				extrasGroupsData.push({
					id: groupId,
					name: group?.group?.name || group?.name || "",
					products: group?.products || group?.group?.products || [],
					services: group?.services || group?.group?.services || [],
				});
				addedExtrasGroupIds.add(String(groupId));
				addedExtrasGroupIds.add(Number(groupId));
			}
		});
	}

	// Then, add groups from storeGroups for newly added items (not in productDatas)
	if (groupsWithItems.length > 0 && extraItems) {
		groupsWithItems.forEach((group: any) => {
			const groupId = group?.id;
			// Check if this group is selected but not already added
			const isSelected = selectedExtrasGroupIdsString.has(String(groupId)) || selectedExtrasGroupIdsNumber.has(Number(groupId));
			const alreadyAdded = addedExtrasGroupIds.has(String(groupId)) || addedExtrasGroupIds.has(Number(groupId));

			if (isSelected && !alreadyAdded) {
				extrasGroupsData.push(group);
				addedExtrasGroupIds.add(String(groupId));
				addedExtrasGroupIds.add(Number(groupId));
			}
		});
	}

	const extrasGroups =
		extraItems && Array.isArray(extraItems)
			? (extraItems as any[])
					.map((item: any) => {
						const groupId = item.id;
						return { group_id: groupId ? Number(groupId) : null };
					})
					.filter((item: any) => item.group_id !== undefined && item.group_id !== null && !isNaN(item.group_id))
			: [];

	const userPayload: any = {
		product_name: productName,
		category_id: category?.id ? Number(category.id) : undefined,
		price: Number(productPrice),
		description: desc,
		status: selectedStatus?.value,
		quantity: quantity && quantity.trim() !== "" ? Number(quantity) : undefined,
		// Always include complimentary_groups (empty array if none)
		complimentary_groups: complementary_items.length > 0 ? complementary_items : [],
		// Always include extras_groups (empty array if none)
		extras_groups: extrasGroups.length > 0 ? extrasGroups : [],
	};

	// Use refs to track initialization to prevent infinite loops
	const categoryFromStorageInitializedRef = useRef(false);
	const lastComplementaryItemsRef = useRef<string | null>(null);
	const lastExtraItemsRef = useRef<string | null>(null);
	const isProcessingItemsRef = useRef(false);
	const productDatasInitializedRef = useRef(false);

	useFocusEffect(
		useCallback(() => {
			// Prevent multiple simultaneous executions
			if (isProcessingItemsRef.current) {
				return;
			}

			// Only clear images if it's a truly fresh start (no edit data, no product data, no images, no form data)
			// Don't clear if user is navigating back from complementary page
			const hasFormData = productName || productPrice || desc || productImages.length > 0;
			if (!editData && !productDatas && !hasFormData) {
				// Only clear on truly fresh start
				dispatch(setState({ key: "selectedProductImages", value: [] }));
				setProductImgs([]);
			}

			// Prefill complementary and extras from productDatas when editing
			if (productDatas?.products && !productDatasInitializedRef.current) {
				const product = productDatas.products;

				// Transform complimentary_groups from API format to component format
				if (product.complimentary_groups && Array.isArray(product.complimentary_groups) && product.complimentary_groups.length > 0) {
					const transformedComplementary = product.complimentary_groups
						.map((group: any) => {
							// Get group ID from group object or group_id
							const groupId = group?.group?.id || group?.group_id || group?.id;

							// compItems should contain the group ID (not product IDs)
							// The format expected is: [{ compItems: [{ id: groupId }], minNum, maxNum }]
							return {
								compItems: groupId ? [{ id: String(groupId) }] : [],
								minNum: group?.min_selections ?? 0,
								maxNum: group?.max_selections ?? 1,
							};
						})
						.filter((item: any) => item.compItems && item.compItems.length > 0);

					if (transformedComplementary.length > 0) {
						setComplementaryItems(transformedComplementary as any);
						lastComplementaryItemsRef.current = JSON.stringify(transformedComplementary);
						// Also save to storage so newly added items can be appended to this list
						setObject("complementaryItem", transformedComplementary);
					}
				}

				// Transform extras_groups from API format to component format
				if (product.extras_groups && Array.isArray(product.extras_groups) && product.extras_groups.length > 0) {
					const transformedExtras = product.extras_groups
						.map((group: any) => {
							// Get group ID from group object or group_id
							const groupId = group?.group?.id || group?.group_id || group?.id;
							return {
								id: String(groupId || ""),
								name: group?.group?.name || group?.name || "",
								products: group?.products || group?.group?.products || [],
								services: group?.services || group?.group?.services || [],
							};
						})
						.filter((item: any) => item.id);

					if (transformedExtras.length > 0) {
						setExtraItems(transformedExtras as any);
						lastExtraItemsRef.current = JSON.stringify(transformedExtras);
						// Also save to storage so newly added items can be appended to this list
						setObject("extras", transformedExtras);
					}
				}

				productDatasInitializedRef.current = true;
			}

			const getComItems = async function () {
				isProcessingItemsRef.current = true;

				try {
					const data = getObject("complementaryItem");
					const extra = getObject("extras");
					const categoryData = getObject("categoryData");

					// Create stable IDs for comparison using JSON.stringify
					// Use empty string for null/undefined to ensure comparison works correctly
					const complementaryItemsId = data ? JSON.stringify(data) : "";
					const extraItemsId = extra ? JSON.stringify(extra) : "";

					// Always check storage and update if it changed (even in edit mode)
					// This ensures newly added items from storage are loaded
					if (lastComplementaryItemsRef.current !== complementaryItemsId) {
						lastComplementaryItemsRef.current = complementaryItemsId;

						// If in edit mode and we have existing complementaryItems from productDatas,
						// merge storage data with existing data (storage takes priority for newly added items)
						if (productDatasInitializedRef.current && complementaryItems) {
							// Storage has new items - use storage data (it includes newly added items)
							if (data && Array.isArray(data) && data.length > 0) {
								setComplementaryItems(data as any);
							}
							// If storage is empty, keep existing complementaryItems from productDatas
						} else {
							// Not in edit mode or no existing data - use storage directly
							if (data === undefined || data === null) {
								setComplementaryItems(undefined);
							} else {
								setComplementaryItems(data as any);
							}
						}
					} else if (complementaryItemsId === "" && complementaryItems !== undefined && !productDatasInitializedRef.current) {
						// If storage is empty but state still has values, clear the state
						// Only clear if not in edit mode (to preserve productDatas data)
						setComplementaryItems(undefined);
					}

					// Always check storage and update if it changed (even in edit mode)
					if (lastExtraItemsRef.current !== extraItemsId) {
						lastExtraItemsRef.current = extraItemsId;

						// If in edit mode and we have existing extraItems from productDatas,
						// merge storage data with existing data (storage takes priority for newly added items)
						if (productDatasInitializedRef.current && extraItems) {
							// Storage has new items - use storage data (it includes newly added items)
							if (extra && Array.isArray(extra) && extra.length > 0) {
								setExtraItems(extra as any);
							}
							// If storage is empty, keep existing extraItems from productDatas
						} else {
							// Not in edit mode or no existing data - use storage directly
							if (extra === undefined || extra === null) {
								setExtraItems(undefined);
							} else {
								setExtraItems(extra as any);
							}
						}
					} else if (extraItemsId === "" && extraItems !== undefined && !productDatasInitializedRef.current) {
						// If storage is empty but state still has values, clear the state
						// Only clear if not in edit mode (to preserve productDatas data)
						setExtraItems(undefined);
					}

					// Only set category from storage if NOT in edit mode and not already initialized
					// The useEffect handles category setting when editData exists
					// Don't clear category if user has already selected one or has form data
					const hasCategorySelected = category?.id && category.id !== "";
					if (!editData && !productDatas && categoryData && !categoryFromStorageInitializedRef.current && !hasCategorySelected) {
						setCategory(categoryData as categoryType);
						categoryFromStorageInitializedRef.current = true;
					} else if (!editData && !productDatas && !categoryData && !hasCategorySelected && !hasFormData) {
						// Only clear category if categoryData was removed AND no category is selected AND no form data exists
						// This prevents clearing category when user navigates back from complementary page
						setCategory({ name: "Select category", id: "" });
						categoryFromStorageInitializedRef.current = false;
					}
				} finally {
					isProcessingItemsRef.current = false;
				}
			};

			getComItems();

			return () => {
				// Reset refs when component loses focus to ensure fresh check on next focus
				categoryFromStorageInitializedRef.current = false;
				isProcessingItemsRef.current = false;
				// Reset item refs to null so they will be compared against current storage state
				// Only reset productDatas initialization if productDatas is no longer available
				if (!productDatas) {
					productDatasInitializedRef.current = false;
					lastComplementaryItemsRef.current = null;
					lastExtraItemsRef.current = null;
				}
			};
		}, [editData, productDatas, dispatch, productName, productPrice, desc, productImages.length, category?.id])
	);

	const disable =
		!productName || !productPrice || !selectedStatus || productImages.length === 0 || !desc || !quantity || !selectedStatus || !category?.id;

	const removeImage = (imgToRemove: any) => {
		if (imgToRemove.uri) {
			const filtered = productImages?.filter((img) => img.uri !== imgToRemove.uri && img.url !== imgToRemove.url);
			dispatch(setState({ key: "selectedProductImages", value: filtered }));

			setIsDeleteImage(false);
		} else if (imgToRemove.id) {
			deleteProductImage({ image_ids: [imgToRemove.id], product_id: productId as string, store_id: storeInfo?.id as string });
		}
	};

	const onSubmit = function () {
		// Validate required fields before submission
		if (!productName || !productPrice || !category?.id || !selectedStatus?.value) {
			showToast("error", "Please fill in all required fields");
			return;
		}

		// Validate productId when editing
		if (productDatas) {
			if (!productId) {
				showToast("error", "Product ID is missing. Please refresh and try again.");
				return;
			}

			updateProducts({
				userPayload,
				storeId: storeInfo?.id,
				Images: newLocalImages, // Can be empty array when no new images
				productId: Number(productId),
			});
		} else {
			// Validate images for new products
			if (productImgs.length === 0) {
				showToast("error", "Please add at least one product image");
				return;
			}

			addProducts({
				userPayload,
				storeId: storeInfo?.id,
				Images: productImgs,
			});
		}
	};

	const handlePreview = function () {
		router.push({
			pathname: "/(product)/ProductPreview",
			params: {
				product: JSON.stringify({ userPayload, productImgs }),
			},
		});
	};
	const handleDeleteExtraItem = async function (title: string) {
		try {
			if (title === "extras") {
				// Set to empty array so updateProduct will send empty array to remove extras
				setExtraItems([]);
				// Remove from storage
				removeStoredItem("extras");
				// Save empty array to storage to ensure it's cleared
				setObject("extras", []);
				// Reset ref so useFocusEffect will detect the change
				lastExtraItemsRef.current = JSON.stringify([]);
			} else if (title === "complementaryItem") {
				// Set to empty array so updateProduct will send empty array to remove complementary items
				setComplementaryItems([]);
				// Remove from storage
				removeStoredItem("complementaryItem");
				// Save empty array to storage to ensure it's cleared
				setObject("complementaryItem", []);
				// Reset ref so useFocusEffect will detect the change
				lastComplementaryItemsRef.current = JSON.stringify([]);
			}
		} catch (error) {
			console.error(error);
		} finally {
			setDeleteExtra(false);
			setDeleteComplimentaryItems(false);
		}
	};

	const handleShowModal = function () {
		if (productName || productPrice || productImages.length > 0) {
			setShowBackModal(true);
		} else {
			router.back();
		}
	};

	const handleDiscard = function () {
		dispatch(setState({ key: "storeFormData", value: "" }));
		dispatch(setState({ key: "selectedProductImages", value: [] }));
		if (productDatas) {
			dispatch(setState({ key: "productDatas", value: null }));
		}
		// Clear local state
		setProductImgs([]);
		// Reset form
		reset({
			product_name: "",
			product_price: "",
			description: "",
			available_quantity: "",
		});
		// Reset other state
		setCategory({ name: "Select category", id: "" });
		setSelectedStatus(null);
		setComplementaryItems(undefined);
		setExtraItems(undefined);

		// Clear storage for complementary items and extras
		removeStoredItem("complementaryItem");
		removeStoredItem("extras");
		removeStoredItem("categoryData");

		// Reset refs to ensure fresh state on next visit
		lastComplementaryItemsRef.current = null;
		lastExtraItemsRef.current = null;
		productDatasInitializedRef.current = false;
		categoryFromStorageInitializedRef.current = false;

		router.back();
	};

	const handleUnsavedChanges = function () {
		setShowBackModal(false);
		router.back();
	};

	return (
		<TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
			<Wrapper>
				<TopHeader title={productDatas ? "Edit product" : "Add Product"} routeTo={handleShowModal} otherStyle={{ paddingHorizontal: 0 }} />
				<KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
					<ScrollView
						showsVerticalScrollIndicator={false}
						contentContainerStyle={{ flexGrow: 1, paddingBottom: 50 }}
						keyboardShouldPersistTaps="handled">
						<View style={{ flex: 1, marginTop: 27, paddingBottom: 20 }}>
							<FormField
								onDispatch={(text) => {
									dispatch(
										setState({
											key: "storeFormData",
											value: { ...storeFormData, productName: text },
										})
									);
									if (productDatas) {
										dispatch(
											setState({
												key: "productDatas",
												value: {
													...productDatas,
													products: {
														...productDatas.products,
														product_name: text,
													},
												},
											})
										);
									}
								}}
								disable={isAddingProducts || isUpdatingProducts}
								rules={{ required: "product name is required" }}
								control={control}
								name="product_name"
								placeholder="Product name"
								label="Product name"
							/>
							<ClickDropdownSheet
								onClick={() => shoowCategoryDropDown(true)}
								// onClick={() => router.push("/AddCategory")}
								mgTop={20}
								titleColor={Colors.gray.medium}
								bgColor={Colors.background.modal}
								title="Product category"
								selectedVal={category?.name ?? "Select category"}
								placeholder="Select category"
							/>
							<FormField
								onDispatch={(text) => {
									dispatch(
										setState({
											key: "storeFormData",
											value: { ...storeFormData, productPrice: text },
										})
									);
									if (productDatas) {
										dispatch(
											setState({
												key: "productDatas",
												value: {
													...productDatas,
													products: {
														...productDatas.products,
														price: text,
													},
												},
											})
										);
									}
								}}
								disable={isAddingProducts || isUpdatingProducts}
								rules={{ required: 'product price"is required' }}
								control={control}
								name="product_price"
								surfixText={<Naira />}
								placeholder="Product price"
								label="Product price"
								viewStyle={{ marginTop: 20 }}
								keyboardType="numeric"
							/>
							<TextDescription
								control={control}
								name="description"
								title="Product description"
								placeHolder="Product description"
								maxChar={MAX_CHAR_LIMIT}
								editable={!(isAddingProducts || isUpdatingProducts)}
								rules={{
									required: "Description is required",
									validate: (value) => value.length <= MAX_CHAR_LIMIT || `Cannot exceed ${MAX_CHAR_LIMIT} characters`,
								}}
								onDispatch={(text) => {
									dispatch(
										setState({
											key: "storeFormData",
											value: { ...storeFormData, description: text },
										})
									);
								}}
							/>
							<AppPicker
								storeKey="productStatus"
								productData="productData"
								placeholder="Product Status"
								bgStyle={Colors.background.modal}
								label="Product Status"
								placeholderColor="rgba(236, 236, 236, .2)"
								viewStyle={{ marginTop: 20 }}
								options={productStatus}
								selectedValue={selectedStatus}
								onValueChange={setSelectedStatus}
							/>
							<FormField
								disable={isAddingProducts || isUpdatingProducts}
								control={control}
								name="available_quantity"
								placeholder="0"
								rules={{ required: "Available quantity is required" }}
								label="Available quantity"
								keyboardType="numeric"
								viewStyle={{ marginTop: 20 }}
								onDispatch={(text) => {
									if (productDatas) {
										dispatch(
											setState({
												key: "productDatas",
												value: {
													...productDatas,
													products: {
														...productDatas.products,
														quantity: text ? Number(text) : undefined,
													},
												},
											})
										);
									}
								}}
							/>
							<View>
								<Typography size={16} weight="500" color={Colors.gray.medium} style={{ marginTop: 20 }}>
									Add at least 1 image
								</Typography>

								<View className="flex-row items-center">
									<TouchableOpacity
										onPress={selectImages}
										className="h-20 w-20 border-dotted border-gray-400 border rounded-xl my-2 flex-row justify-center items-center">
										<Image source={Icons.image} className="w-5 h-5" />
									</TouchableOpacity>
									<View className="flex-row items-center">
										<DraggableFlatlist
											setSelectedImg={setSelectedImg}
											setIsDeleteImage={setIsDeleteImage}
											productId={productDatas?.products?.id}
											productImages={productImages}
										/>
									</View>
								</View>
								<Typography size={14} weight="400" color={Colors.gray.medium}>
									The first picture is the main product image. Drag to reorder.
								</Typography>
								<Typography size={12} weight="600" color={"#DC6803"} style={{ marginTop: 6, marginBottom: 5 }}>
									{"Png, Jpg format "} <Text>•</Text> {" Max. 5MB"}
								</Typography>
							</View>
							{((complementaryItems as any)?.compItems?.length > 0 || (extraItems as any)?.length > 0) && (
								<Typography size={20} weight="500" color={Colors.white.light} style={{ marginVertical: 20 }}>
									Additional items
								</Typography>
							)}
							{extrasGroupsData.length > 0 && (
								<AdditionalItems
									heading={"Extras"}
									data={extrasGroupsData}
									onEdit={() => router.push("/(product)/AddExtra")}
									onDelete={() => setDeleteExtra(true)}
								/>
							)}

							{complementaryGroupsData.length > 0 && complementaryItems && (
								<AdditionalItems
									heading="Complementary"
									data={complementaryGroupsData.map((group: any) => {
										// Find the corresponding complementary item to get minNum and maxNum
										const compItem = (complementaryItems as any)?.find((item: any) => {
											const itemGroupId = item.compItems?.[0]?.id;
											return String(itemGroupId) === String(group.id) || Number(itemGroupId) === Number(group.id);
										});
										return {
											...group,
											minNum: compItem?.minNum || 0,
											maxNum: compItem?.maxNum || 1,
										};
									})}
									onEdit={(item) => {
										// Find the complementary item that matches this group
										const compItem = (complementaryItems as any)?.find((comp: any) => {
											const compGroupId = comp.compItems?.[0]?.id;
											return String(compGroupId) === String(item.id) || Number(compGroupId) === Number(item.id);
										});

										// Get the selected groups (compItems) from the complementary item and enrich with names from storeGroups
										let selectedGroupsData: any[] = [];
										if (compItem?.compItems && Array.isArray(compItem.compItems)) {
											selectedGroupsData = compItem.compItems.map((compItemGroup: any) => {
												const groupId = compItemGroup.id;
												// Find the group in storeGroups to get the name
												const groupFromStore = storeGroups?.data?.groups?.find(
													(g: any) => String(g.id) === String(groupId) || Number(g.id) === Number(groupId)
												);
												return {
													id: String(groupId),
													name: groupFromStore?.name || item.name || "",
												};
											});
										} else {
											// Fallback if compItems not available
											selectedGroupsData = [{ id: String(item.id), name: item.name }];
										}

										router.push({
											pathname: "/AddComplementary",
											params: {
												editComplementary: JSON.stringify({
													groupId: item.id,
													groupName: item.name,
													minNum: compItem?.minNum || item.minNum || 0,
													maxNum: compItem?.maxNum || item.maxNum || 1,
													selectedGroups: selectedGroupsData, // Pass the selected groups for prefilling
												}),
											},
										});
									}}
									onDelete={() => setDeleteComplimentaryItems(true)}
								/>
							)}
						</View>

						<RemoveImgSheet
							onRightBtnClick={() => removeImage(selectedImg)}
							img={images.removeImgPic}
							snapPoints={["50%"]}
							variant={"danger"}
							loading={isDeletingProductsImage}
							visible={isDeleteImage}
							onClose={() => setIsDeleteImage(false)}
							title="Remove image"
							rightText="Remove image"
							subTitle="Confirm that you want to remove this image from your product."
						/>
						<ExtraAndComplementaryProductStore
							selectedGroups={selectedGroups}
							setSelectedGroups={setSelectedGroups}
							isCreateGroup={false}
							singleSelection={true}
							source="add_product"
							data={productCats || []}
							addcategory={true}
							visible={categoryDropDown}
							onSelect={(selected) => setCategory(selected)}
							title={"Select product category"}
							onClose={() => shoowCategoryDropDown(false)}
							height={535}
							showImage={true}
							actionButtonTitle="Add category"
							onActionButtonPress={() => {
								shoowCategoryDropDown(false);
								router.push("/(product)/AddCategory");
							}}
							customBtn={
								<AppButton
									isLoading={false}
									disabled={selectedGroups.length === 0}
									handlePress={() => {
										if (selectedGroups.length > 0) {
											dispatch(
												setState({
													key: "storeFormData",
													value: {
														...storeFormData,
														selectedCategory: selectedGroups[0],
													},
												})
											);
											if (productDatas) {
												dispatch(
													setState({
														key: "productDatas",
														value: {
															...productDatas,
															products: {
																...productDatas.products,
																category_name: selectedGroups[0].name,
																category_id: selectedGroups[0].id,
															},
														},
													})
												);
											}
											setCategory(selectedGroups[0]);
										}
										shoowCategoryDropDown(false);
									}}
									title="Save"
									style={{ paddingHorizontal: 12 }}
									height={56}
								/>
							}
						/>

						<BlockUserModal
							visible={deleteExtra}
							onCancel={() => handleDeleteExtraItem("extras")}
							title="Delete additional item"
							showClosBtn={true}
							img={Icons.trash}
							onBlock={() => {
								setDeleteExtra(false);
								router.push("/(product)/EditItem");
							}}
							onClose={() => {
								setDeleteExtra(false);
							}}
							subTitle1="Deleting this item will remove it from your product permanently."
							subTitle2="Are you sure you want to delete this item?"
							leftBtnText="Delete "
							rightBtnText="Edit  item"
							variant={"primary"}
						/>
						<BlockUserModal
							visible={deleteComplimentaryItems}
							onCancel={() => handleDeleteExtraItem("complementaryItem")}
							title="Delete additional item"
							showClosBtn={true}
							img={Icons.trash}
							onBlock={() => {
								setDeleteComplimentaryItems(false);
								router.push("/AddComplementary");
							}}
							onClose={() => {
								setDeleteComplimentaryItems(false);
							}}
							subTitle1="Deleting this item will remove it from your product permanently."
							subTitle2="Are you sure you want to delete this item?"
							leftBtnText="Delete permanently"
							rightBtnText="Edit additional item"
							variant={"primary"}
						/>
					</ScrollView>
					<TouchableOpacity onPress={() => setShowAdditionalItemModal(true)} className="flex-row items-center mb-3 mt-2">
						<FontAwesome6 name="add" size={20} color="#006C60" />
						<Typography weight="500" size={14} color="#006C60" style={{ marginLeft: 8 }}>
							Additional items
						</Typography>
					</TouchableOpacity>
					<View className="h-[76px] flex-row justify-between items-center px-3">
						<AppButton variant="secondary" disabled={disable} title="See preview" height={56} style={{ width: "49%" }} handlePress={handlePreview} />
						<AppButton
							isLoading={isAddingProducts || isUpdatingProducts}
							disabled={disable || isAddingProducts || isUpdatingProducts}
							handlePress={handleSubmit(onSubmit)}
							title="Save product"
							style={{ width: "49%" }}
							height={56}
						/>
					</View>
					<AdditionalItemModal visible={showAdditionalItemModal} onClose={() => setShowAdditionalItemModal(false)} />
					<BlockUserModal
						visible={showBackModal}
						title="Unsaved changes"
						onCancel={handleDiscard}
						showClosBtn={true}
						onBlock={handleUnsavedChanges}
						img={Icons.warning}
						onClose={() => {
							setShowBackModal(false);
						}}
						subTitle1="You're about to leave without saving this item. If you exit now, your progress will be lost and the item won't be saved."
						subTitle2="Would you like to save before leaving?"
						leftBtnText="Exit and discard"
						rightBtnText="Save "
						variant={"primary"}
					/>
				</KeyboardAvoidingView>
			</Wrapper>
		</TouchableWithoutFeedback>
	);
};

export default AddProduct;

const styles = StyleSheet.create({
	uploadCard: {
		backgroundColor: Colors.gray.light,
		width: "100%",
		height: 236,
		borderRadius: 40,
		borderWidth: 1,
		borderColor: "#454545",
		marginTop: 35,
		marginBottom: 20,
		alignItems: "center",
		justifyContent: "center",
	},
	uploadedImage: {
		width: "100%",
		height: "100%",
		borderRadius: 40,
	},
	defaultImage: {
		width: 100,
		height: 90,
	},
	add: {
		position: "absolute",
		width: 40,
		height: 40,
		top: "50%",
		left: "50%",
		transform: [{ translateX: -20 }, { translateY: -20 }],
	},
	uploadInfo: {
		flexDirection: "row",
		alignItems: "center",
		gap: 4,
	},
	buttonContainer: {
		paddingVertical: 16,
	},
});

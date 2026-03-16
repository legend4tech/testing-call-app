import ClickDropdownSheet from "@/components/bottomsheet/ClickDropdownSheet";
import ExtraAndComplementaryProductStore from "@/components/bottomsheet/ExtraAndComplementaryProductStore";
import AppButton from "@/components/buttons/AppButton";
import FormField from "@/components/formatting/FormField";
import DraggableFlatlist from "@/components/screen-components/DraggableFlatlist";
import AppPicker, { PickerOption } from "@/components/ui/AppPicker";
import TextDescription from "@/components/ui/TextDescription";
import TopHeader from "@/components/ui/TopHeader";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";

import Typography from "@/components/formatting/Typography";
import Icons from "@/constants/Icons";
import { ImageAsset } from "@/helpers/types/store/store.types";
import showToast from "@/helpers/utils/showToast";
import useGetProductCategories from "@/hooks/products/useGetProductCategories";
import useCreateServices from "@/hooks/services/useCreateServices";
import { useStore } from "@/hooks/store/useStore";

import RemoveImgSheet from "@/components/bottomsheet/RemoveImgSheet";
import BlockUserModal from "@/components/modals/BlockUserModal";
import { AdditionalItemModal } from "@/components/modals/product/AdditionalItemModal";
import AdditionalItems from "@/components/ui/AdditionalItems";
import GradientText from "@/components/ui/GradientText";
import images from "@/constants/images";
import { getObject, removeStoredItem, setObject } from "@/helpers/utils/appmmkvStorage";
import useRemoveServicesImage from "@/hooks/services/useRemoveServices";
import useUpdateServices from "@/hooks/services/useUpdateServices";
import { globalProfileImage } from "@/hooks/useImage";
import { setState } from "@/redux/reducers/storeSlice";
import { RootState } from "@/redux/store";
import { FontAwesome6 } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, TouchableOpacity, View } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { categoryType, ComplementaryItem } from "./AddProduct";
import { BottomSheetModal } from "@/components/ui/CustomBottomSheet";
const serviceStatus = [
	{
		label: "Available",
		value: "Available",
	},
	{
		label: "Unavailable",
		value: "Unavailable",
	},
];
const AddServices = () => {
	const storeInfo = useSelector((state: RootState) => state.user.storeInfo);
	const { updateProduct } = useLocalSearchParams();
	const editService = Array.isArray(updateProduct) ? updateProduct[0] : updateProduct;

	// Memoize parsedProduct to prevent it from being recreated on every render
	const parsedProduct = useMemo(() => {
		let parsed: any = {};
		try {
			if (editService && typeof editService === "string") {
				parsed = JSON.parse(editService);
				// Validate that this is actually service data, not product data
				if (parsed?.product && !parsed?.service) {
					console.warn("⚠️ Product data detected in AddServices component, resetting");
					parsed = {};
				}
			}
		} catch (error) {
			console.error("❌ Error parsing service data:", error);
			parsed = {};
		}

		return parsed;
	}, [editService]);

	const dispatch = useDispatch();

	const productImages: ImageAsset[] = useSelector((state: RootState) => state.userStore.selectedProductImages) ?? [];

	// Memoize defaultValues to prevent react-hook-form from resetting on every render
	const defaultFormValues = useMemo(
		() => ({
			service_name: parsedProduct?.service?.service_name || "",
			service_description: parsedProduct?.service?.description || "",
		}),
		[parsedProduct]
	);

	const { control, handleSubmit, reset } = useForm<ServiceFormData>({
		defaultValues: defaultFormValues,
	});
	const [showAdditionalItemModal, setShowAdditionalItemModal] = useState(false);
	const isServiceStore = (storeInfo?.store_type as string | undefined) === "Service";

	const [selectedGroups, setSelectedGroups] = useState<categoryType[]>([]);
	interface ServiceFormData {
		service_name: string;
		service_description?: string;
	}
	const [category, setCategory] = useState<categoryType>(() => {
		if (parsedProduct?.service) {
			const serviceData = parsedProduct.service;
			// Check for category in service data
			if (serviceData.category_name || serviceData.category_id) {
				return {
					name: serviceData.category_name || "Select category",
					id: serviceData.category_id?.toString() || "",
				};
			}
		}
		return { name: "Select category", id: "" };
	});

	const { data: serviceCategories } = useGetProductCategories();
	const { isDeletingServiceImage, deleteServiceImage } = useRemoveServicesImage();
	// Memoize productCats to prevent unnecessary re-renders
	const productCats = useMemo(() => serviceCategories?.data?.categories, [serviceCategories?.data?.categories]);
	const { addServices, isAddingServices } = useCreateServices();
	const { updateService, isUpdatingServices } = useUpdateServices();
	const { storeGroups } = useStore();
	const [showBackModal, setShowModal] = useState(false);

	// Use refs to track last processed data to prevent infinite loops
	const lastParsedProductRef = useRef<string | null>(null);
	const categoryProcessedRef = useRef<boolean>(false);
	const productCatsLoadedRef = useRef<boolean>(false);

	// Track if productCats have loaded
	useEffect(() => {
		if (productCats && Array.isArray(productCats) && productCats.length > 0) {
			productCatsLoadedRef.current = true;
		}
	}, [productCats]);

	// Update category when productCats are loaded if we only have category_id
	useEffect(() => {
		if (parsedProduct?.service && productCats && Array.isArray(productCats)) {
			const serviceData = parsedProduct.service;
			const categoryId = serviceData.category_id;
			const serviceId = serviceData?.id;

			// Create a stable ID for parsedProduct using service ID or editService
			const parsedProductId = serviceId?.toString() || editService || null;

			// Only process if parsedProduct has changed
			if (lastParsedProductRef.current === parsedProductId && categoryProcessedRef.current) {
				// Same parsedProduct and already processed - only update if productCats just loaded and we need category name
				if (categoryId && !serviceData.category_name && productCatsLoadedRef.current) {
					setCategory((currentCategory) => {
						// Only update if current category ID matches and name is still "Select category"
						if (currentCategory?.id === categoryId?.toString() && currentCategory?.name === "Select category") {
							const foundCategory = productCats.find((cat: any) => cat.id === categoryId || cat.id?.toString() === categoryId?.toString());
							if (foundCategory) {
								return {
									name: foundCategory.name,
									id: categoryId?.toString() || "",
								};
							}
						}
						return currentCategory;
					});
				}
				return; // Skip rest of processing if parsedProduct hasn't changed
			}

			// Process parsedProduct for the first time or if it changed
			lastParsedProductRef.current = parsedProductId;
			categoryProcessedRef.current = false;

			// If we have category_id but no category_name, find it from productCats
			if (categoryId && !serviceData.category_name) {
				const foundCategory = productCats.find((cat: any) => cat.id === categoryId || cat.id?.toString() === categoryId?.toString());
				if (foundCategory) {
					setCategory({
						name: foundCategory.name,
						id: categoryId?.toString() || "",
					});
					categoryProcessedRef.current = true;
				} else {
					// Category not found yet, but we have ID - wait for productCats to load
					setCategory({
						name: "Select category",
						id: categoryId?.toString() || "",
					});
					categoryProcessedRef.current = true;
				}
			} else if (serviceData.category_name) {
				// We have category name already, just mark as processed
				categoryProcessedRef.current = true;
			} else {
				categoryProcessedRef.current = true;
			}
		} else {
			// Reset refs when no parsedProduct
			lastParsedProductRef.current = null;
			categoryProcessedRef.current = false;
		}
	}, [editService, productCats]); // Removed parsedProduct from dependencies, use editService instead

	// Reset form when parsedProduct changes (for editing)
	useEffect(() => {
		if (parsedProduct?.service) {
			reset({
				service_name: parsedProduct.service.service_name || "",
				service_description: parsedProduct.service.description || "",
			});
		}
	}, [parsedProduct?.service?.id, reset]); // Only depend on service ID to avoid loops

	// Disable swipe back gesture on iOS when editing
	const navigation = useNavigation();
	const previousEditModeRef = useRef<boolean>(false);
	const editModeRef = useRef<boolean>(false);

	// Update ref when edit mode changes
	editModeRef.current = !!parsedProduct?.service;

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
	}, [navigation, parsedProduct?.service]);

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

	const [deleteComplimentaryItems, setDeleteComplimentaryItems] = useState(false);
	const [deleteExtra, setDeleteExtra] = useState(false);
	const [complementaryItems, setComplementaryItems] = useState<ComplementaryItem[] | undefined>();
	const [extraItems, setExtraItems] = useState<any[] | undefined>();
	const [categoryDropDown, shoowCategoryDropDown] = useState(false);
	const [pricingType, setPricingType] = useState<"Hourly" | "Fixed" | null>(() => {
		// Check if editing and service has pricing_type
		if (parsedProduct?.service?.pricing_type) {
			return parsedProduct.service.pricing_type === "Hourly" ? "Hourly" : "Fixed";
		}
		return null;
	});
	const [showPricingTypeModal, setShowPricingTypeModal] = useState(false);
	const [packages, setPackages] = useState<any[]>([]);
	// const { storeFormData } = useSelector((state: RootState) => state.userStore);
	const [isDeleteImage, setIsDeleteImage] = useState(false);

	// Get groups from storeGroups - these have products and services arrays
	const groupsWithItems = storeGroups?.data?.groups || [];

	// Get complementary groups from parsedProduct if available (for editing)
	const serviceComplementaryGroups = parsedProduct?.service?.complimentary_groups || [];

	// Get extras groups from parsedProduct if available (for editing)
	const serviceExtrasGroups = parsedProduct?.service?.extras_groups || [];

	// Get selected group IDs from complementaryItems
	const selectedGroupIds =
		complementaryItems && Array.isArray(complementaryItems)
			? complementaryItems.map((item: any) => item.compItems?.[0]?.id).filter((id: any) => id !== undefined && id !== null)
			: [];

	// Convert to both string and number sets for flexible comparison
	const selectedGroupIdsString = new Set(selectedGroupIds.map((id: any) => String(id)));
	const selectedGroupIdsNumber = new Set(selectedGroupIds.map((id: any) => Number(id)));

	// Merge groups from both parsedProduct (for editing) and storeGroups (for newly added items)
	let complementaryGroupsData: any[] = [];
	const addedGroupIds = new Set<string | number>();

	// First, add groups from parsedProduct if they exist (for editing existing groups)
	// Show groups from service only if they're selected in complementaryItems
	// Don't show if complementaryItems is empty array (user deleted them)
	const shouldShowServiceComplementary =
		serviceComplementaryGroups.length > 0 &&
		complementaryItems !== undefined &&
		complementaryItems !== null &&
		(!Array.isArray(complementaryItems) || complementaryItems.length > 0);

	if (shouldShowServiceComplementary) {
		serviceComplementaryGroups.forEach((group: any) => {
			const groupId = group?.group?.id || group?.group_id || group?.id;
			// Check if this group is in complementaryItems (selected)
			// If complementaryItems is undefined/null, show all from service (initial load)
			// If complementaryItems has items, only show selected ones
			// If complementaryItems is empty array, don't show any (user deleted)
			const isSelected =
				complementaryItems === undefined || complementaryItems === null
					? true // Show all if complementaryItems is not initialized (initial load)
					: Array.isArray(complementaryItems) && complementaryItems.length > 0
						? selectedGroupIdsString.has(String(groupId)) || selectedGroupIdsNumber.has(Number(groupId))
						: false; // Don't show if complementaryItems is empty array (user deleted)

			if (groupId && isSelected && !addedGroupIds.has(String(groupId)) && !addedGroupIds.has(Number(groupId))) {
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

	// Then, add groups from storeGroups for newly added items (not in serviceComplementaryGroups)
	// Always show groups from storeGroups if they're in complementaryItems (selected by user)
	if (groupsWithItems.length > 0 && complementaryItems && Array.isArray(complementaryItems) && complementaryItems.length > 0) {
		groupsWithItems.forEach((group: any) => {
			const groupId = group?.id;
			const isSelected = selectedGroupIdsString.has(String(groupId)) || selectedGroupIdsNumber.has(Number(groupId));
			const alreadyAdded = addedGroupIds.has(String(groupId)) || addedGroupIds.has(Number(groupId));

			if (isSelected && !alreadyAdded) {
				complementaryGroupsData.push({
					...group,
					id: groupId,
					name: group?.name || "",
					products: group?.products || [],
					services: group?.services || [],
				});
				addedGroupIds.add(String(groupId));
				addedGroupIds.add(Number(groupId));
			}
		});
	}

	const complementary_items = ((complementaryItems ?? []) as ComplementaryItem[])
		.filter((item) => item && item.compItems && item.compItems.length > 0 && item.compItems[0]?.id)
		.map((item) => {
			const groupId = item.compItems![0].id;
			return {
				group_id: groupId ? Number(groupId) : null,
				min_selections: Number(item.minNum ?? 0),
				max_selections: Number(item.maxNum ?? 1),
			};
		})
		.filter((item) => item.group_id !== undefined && item.group_id !== null && !isNaN(item.group_id));

	// Get selected extra group IDs from extraItems
	const selectedExtrasGroupIds: (string | number)[] =
		extraItems && Array.isArray(extraItems)
			? (extraItems as any[]).map((item: any) => item.id).filter((id: any) => id !== undefined && id !== null)
			: [];

	// Convert to both string and number sets for flexible comparison
	const selectedExtrasGroupIdsString = new Set(selectedExtrasGroupIds.map((id: any) => String(id)));
	const selectedExtrasGroupIdsNumber = new Set(selectedExtrasGroupIds.map((id: any) => Number(id)));

	// Merge extras from both parsedProduct (for editing) and storeGroups (for newly added items)
	const extrasGroupsData: any[] = [];
	const addedExtrasGroupIds = new Set<string | number>();

	// First, add groups from parsedProduct if they exist (for editing existing groups)
	// Show groups from service only if they're selected in extraItems
	// Don't show if extraItems is empty array (user deleted them)
	const shouldShowServiceExtras =
		serviceExtrasGroups.length > 0 && extraItems !== undefined && extraItems !== null && (!Array.isArray(extraItems) || extraItems.length > 0);

	if (shouldShowServiceExtras) {
		serviceExtrasGroups.forEach((group: any) => {
			const groupId = group?.group?.id || group?.group_id || group?.id;
			// Check if this group is in extraItems (selected)
			// If extraItems is undefined/null, show all from service (initial load)
			// If extraItems has items, only show selected ones
			// If extraItems is empty array, don't show any (user deleted)
			const isSelected =
				extraItems === undefined || extraItems === null
					? true // Show all if extraItems is not initialized (initial load)
					: Array.isArray(extraItems) && extraItems.length > 0
						? selectedExtrasGroupIdsString.has(String(groupId)) || selectedExtrasGroupIdsNumber.has(Number(groupId))
						: false; // Don't show if extraItems is empty array (user deleted)

			if (groupId && isSelected && !addedExtrasGroupIds.has(String(groupId)) && !addedExtrasGroupIds.has(Number(groupId))) {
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

	// Then, add groups from storeGroups for newly added items (not in serviceExtrasGroups)
	// Always show groups from storeGroups if they're in extraItems (selected by user)
	if (groupsWithItems.length > 0 && extraItems && Array.isArray(extraItems) && extraItems.length > 0) {
		groupsWithItems.forEach((group: any) => {
			const groupId = group?.id;
			const isSelected = selectedExtrasGroupIdsString.has(String(groupId)) || selectedExtrasGroupIdsNumber.has(Number(groupId));
			const alreadyAdded = addedExtrasGroupIds.has(String(groupId)) || addedExtrasGroupIds.has(Number(groupId));

			if (isSelected && !alreadyAdded) {
				extrasGroupsData.push({
					...group,
					id: groupId,
					name: group?.name || "",
					products: group?.products || [],
					services: group?.services || [],
				});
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
	const [selectedStatus, setSelectedStatus] = useState<PickerOption | null>(() => {
		if (parsedProduct?.service?.status) {
			const statusValue = parsedProduct.service.status;
			// Map old "Out of stock" to "Unavailable" for compatibility
			const mappedStatus = statusValue === "Out of stock" ? "Unavailable" : statusValue;
			// Map display label based on value
			const statusLabel = mappedStatus === "Unavailable" ? "Out of Stock" : mappedStatus;

			return {
				label: statusLabel,
				value: mappedStatus,
			};
		}
		return null;
	});

	const handleDiscard = function () {
		if (productImages) {
			dispatch(setState({ key: "selectedProductImages", value: null }));
		}
		router.back();
	};
	const removeImage = (imgToRemove: any) => {
		if (imgToRemove.uri) {
			const filtered = productImages.filter((img) => img.uri !== imgToRemove.uri && img.url !== imgToRemove.url);
			dispatch(setState({ key: "selectedProductImages", value: filtered }));

			setIsDeleteImage(false);
		} else if (imgToRemove.id) {
			deleteServiceImage({ image_ids: [imgToRemove.id], service_id: parsedProduct?.service?.id as string, store_id: storeInfo?.id as string });
		}
	};
	const disable = !control._formValues.service_name || !category?.id || !pricingType || !selectedStatus || productImages.length === 0;
	const handleSelect = async (mode: "gallery" | "camera") => {
		try {
			const result = await globalProfileImage(mode);
			if (!result?.canceled && result?.assets && result.assets.length > 0) {
				const newImg = result.assets[0] as ImageAsset;
				// setProductImgs((prev: any) => [...prev, result.assets[0]]);
				const newArr = [...productImages, newImg];
				dispatch(setState({ key: "selectedProductImages", value: newArr }));
			}
		} catch (err: Error | any) {
			showToast("error", err.message);
		} finally {
		}
	};

	// Use refs to track initialization to prevent infinite loops
	const categoryFromStorageInitializedRef = useRef(false);
	const lastComplementaryItemsRef = useRef<string | null>(null);
	const lastExtraItemsRef = useRef<string | null>(null);
	const isProcessingItemsRef = useRef(false);
	const serviceDatasInitializedRef = useRef(false);

	// Load packages from storage
	useFocusEffect(
		useCallback(() => {
			// If editing a service, load packages from service data first
			if (parsedProduct?.service?.packages && Array.isArray(parsedProduct.service.packages)) {
				// When editing, use service packages from API
				// Also check storage for any newly added packages and merge them
				const storedPackages = getObject("servicePackages");
				if (storedPackages && Array.isArray(storedPackages) && storedPackages.length > 0) {
					// Merge: combine service packages with storage packages, avoiding duplicates
					const servicePackageIds = new Set(parsedProduct.service.packages.map((pkg: any) => pkg.id?.toString()));
					const newPackagesFromStorage = storedPackages.filter((pkg: any) => !servicePackageIds.has(pkg.id?.toString()));
					setPackages([...parsedProduct.service.packages, ...newPackagesFromStorage]);
				} else {
					setPackages(parsedProduct.service.packages);
				}
			} else {
				// For new services or services without packages, load from storage
				const storedPackages = getObject("servicePackages");
				if (storedPackages && Array.isArray(storedPackages) && storedPackages.length > 0) {
					setPackages(storedPackages);
				} else {
					setPackages([]);
				}
			}
		}, [parsedProduct])
	);

	useFocusEffect(
		useCallback(() => {
			// Prevent multiple simultaneous executions
			if (isProcessingItemsRef.current) {
				return;
			}

			// Prefill complementary and extras from parsedProduct.service when editing
			// Only initialize if not already initialized AND state is not explicitly set to empty array (user deleted)
			const hasDeletedExtras = extraItems && Array.isArray(extraItems) && extraItems.length === 0 && lastExtraItemsRef.current === JSON.stringify([]);
			const hasDeletedComplementary =
				complementaryItems &&
				Array.isArray(complementaryItems) &&
				complementaryItems.length === 0 &&
				lastComplementaryItemsRef.current === JSON.stringify([]);

			if (parsedProduct?.service && !serviceDatasInitializedRef.current && !hasDeletedExtras && !hasDeletedComplementary) {
				const service = parsedProduct.service;

				// Transform complimentary_groups from API format to component format
				if (service.complimentary_groups && Array.isArray(service.complimentary_groups)) {
					if (service.complimentary_groups.length > 0) {
						const transformedComplementary = service.complimentary_groups
							.map((group: any) => {
								const groupId = group?.group?.id || group?.group_id || group?.id;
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
							// Save to storage so newly added items can be merged
							setObject("complementaryItem", transformedComplementary);
						} else {
							// Service has empty groups - don't overwrite storage, let storage loading handle it
							// Only set to empty if storage is also empty
							const existingStorage = getObject("complementaryItem");
							if (!existingStorage || (Array.isArray(existingStorage) && existingStorage.length === 0)) {
								setComplementaryItems([]);
								lastComplementaryItemsRef.current = JSON.stringify([]);
								setObject("complementaryItem", []);
							} else {
								// Keep existing storage data
								setComplementaryItems(existingStorage as any);
								lastComplementaryItemsRef.current = JSON.stringify(existingStorage);
							}
						}
					} else {
						// Service has empty groups - don't overwrite storage, let storage loading handle it
						const existingStorage = getObject("complementaryItem");
						if (!existingStorage || (Array.isArray(existingStorage) && existingStorage.length === 0)) {
							setComplementaryItems([]);
							lastComplementaryItemsRef.current = JSON.stringify([]);
							setObject("complementaryItem", []);
						} else {
							// Keep existing storage data
							setComplementaryItems(existingStorage as any);
							lastComplementaryItemsRef.current = JSON.stringify(existingStorage);
						}
					}
				} else {
					// No complimentary_groups property - check storage first
					const existingStorage = getObject("complementaryItem");
					if (!existingStorage || (Array.isArray(existingStorage) && existingStorage.length === 0)) {
						setComplementaryItems([]);
						lastComplementaryItemsRef.current = JSON.stringify([]);
						setObject("complementaryItem", []);
					} else {
						// Keep existing storage data
						setComplementaryItems(existingStorage as any);
						lastComplementaryItemsRef.current = JSON.stringify(existingStorage);
					}
				}

				// Transform extras_groups from API format to component format
				if (service.extras_groups && Array.isArray(service.extras_groups)) {
					if (service.extras_groups.length > 0) {
						const transformedExtras = service.extras_groups
							.map((group: any) => {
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
							// Save to storage so newly added items can be merged
							setObject("extras", transformedExtras);
						} else {
							// Service has empty groups - don't overwrite storage, let storage loading handle it
							const existingStorage = getObject("extras");
							if (!existingStorage || (Array.isArray(existingStorage) && existingStorage.length === 0)) {
								setExtraItems([]);
								lastExtraItemsRef.current = JSON.stringify([]);
								setObject("extras", []);
							} else {
								// Keep existing storage data
								setExtraItems(existingStorage as any);
								lastExtraItemsRef.current = JSON.stringify(existingStorage);
							}
						}
					} else {
						// Service has empty groups - don't overwrite storage, let storage loading handle it
						const existingStorage = getObject("extras");
						if (!existingStorage || (Array.isArray(existingStorage) && existingStorage.length === 0)) {
							setExtraItems([]);
							lastExtraItemsRef.current = JSON.stringify([]);
							setObject("extras", []);
						} else {
							// Keep existing storage data
							setExtraItems(existingStorage as any);
							lastExtraItemsRef.current = JSON.stringify(existingStorage);
						}
					}
				} else {
					// No extras_groups property - check storage first
					const existingStorage = getObject("extras");
					if (!existingStorage || (Array.isArray(existingStorage) && existingStorage.length === 0)) {
						setExtraItems([]);
						lastExtraItemsRef.current = JSON.stringify([]);
						setObject("extras", []);
					} else {
						// Keep existing storage data
						setExtraItems(existingStorage as any);
						lastExtraItemsRef.current = JSON.stringify(existingStorage);
					}
				}

				serviceDatasInitializedRef.current = true;
			}

			const getComItems = async function () {
				isProcessingItemsRef.current = true;

				try {
					const data = getObject("complementaryItem");
					const extra = getObject("extras");
					const categoryData = getObject("categoryData");

					// Create stable IDs for comparison
					const complementaryItemsId = data ? JSON.stringify(data) : "";
					const extraItemsId = extra ? JSON.stringify(extra) : "";

					// Always check storage and update if it changed (even in edit mode)
					// This ensures newly added items from storage are always loaded
					// Also check if storage has items even if ref matches (in case items were just added)
					const storageHasItems = data && Array.isArray(data) && data.length > 0;
					const currentStateHasItems = complementaryItems && Array.isArray(complementaryItems) && complementaryItems.length > 0;
					// Check if user explicitly deleted items (state is empty array and ref is empty array string)
					const userDeletedComplementary =
						complementaryItems &&
						Array.isArray(complementaryItems) &&
						complementaryItems.length === 0 &&
						lastComplementaryItemsRef.current === JSON.stringify([]);

					// Only update if storage changed AND user didn't explicitly delete
					if (lastComplementaryItemsRef.current !== complementaryItemsId) {
						// Don't reload if user explicitly deleted and storage is also empty
						if (userDeletedComplementary && !storageHasItems) {
							// User deleted, keep it deleted - don't update
						} else {
							lastComplementaryItemsRef.current = complementaryItemsId;

							// Always use storage data if it exists and has items
							// Storage contains both service items (if initialized) and newly added items
							if (storageHasItems) {
								setComplementaryItems(data as any);
							} else if (data === undefined || data === null) {
								// Only clear if storage is explicitly null/undefined
								// Don't clear if it's an empty array (might be from service initialization)
								if (!serviceDatasInitializedRef.current) {
									setComplementaryItems(undefined);
								}
							} else if (Array.isArray(data) && data.length === 0) {
								// Storage is empty array - only set if not in edit mode or service had empty groups
								// But don't overwrite if user explicitly deleted
								if (!serviceDatasInitializedRef.current && !userDeletedComplementary) {
									setComplementaryItems([]);
								}
							}
						}
					} else if (storageHasItems && !currentStateHasItems && !userDeletedComplementary) {
						// Storage has items but state doesn't (newly added items) - load them
						lastComplementaryItemsRef.current = complementaryItemsId;
						setComplementaryItems(data as any);
					}

					// Always check storage and update if it changed (even in edit mode)
					// This ensures newly added items from storage are always loaded
					// Also check if storage has items even if ref matches (in case items were just added)
					const storageHasExtraItems = extra && Array.isArray(extra) && extra.length > 0;
					const currentStateHasExtraItems = extraItems && Array.isArray(extraItems) && extraItems.length > 0;
					// Check if user explicitly deleted items (state is empty array and ref is empty array string)
					const userDeletedExtras =
						extraItems && Array.isArray(extraItems) && extraItems.length === 0 && lastExtraItemsRef.current === JSON.stringify([]);

					// Only update if storage changed AND user didn't explicitly delete
					if (lastExtraItemsRef.current !== extraItemsId) {
						// Don't reload if user explicitly deleted and storage is also empty
						if (userDeletedExtras && !storageHasExtraItems) {
							// User deleted, keep it deleted - don't update
						} else {
							lastExtraItemsRef.current = extraItemsId;

							// Always use storage data if it exists and has items
							// Storage contains both service items (if initialized) and newly added items
							if (storageHasExtraItems) {
								setExtraItems(extra as any);
							} else if (extra === undefined || extra === null) {
								// Only clear if storage is explicitly null/undefined
								// Don't clear if it's an empty array (might be from service initialization)
								if (!serviceDatasInitializedRef.current) {
									setExtraItems(undefined);
								}
							} else if (Array.isArray(extra) && extra.length === 0) {
								// Storage is empty array - only set if not in edit mode or service had empty groups
								// But don't overwrite if user explicitly deleted
								if (!serviceDatasInitializedRef.current && !userDeletedExtras) {
									setExtraItems([]);
								}
							}
						}
					} else if (storageHasExtraItems && !currentStateHasExtraItems && !userDeletedExtras) {
						// Storage has items but state doesn't (newly added items) - load them
						lastExtraItemsRef.current = extraItemsId;
						setExtraItems(extra as any);
					}

					// Only set category from storage if NOT in edit mode and not already initialized
					if (!parsedProduct?.service && categoryData && !categoryFromStorageInitializedRef.current) {
						setCategory(categoryData as categoryType);
						categoryFromStorageInitializedRef.current = true;
					} else if (!parsedProduct?.service && !categoryData) {
						setCategory({ name: "Select category", id: "" });
						categoryFromStorageInitializedRef.current = false;
					}
				} finally {
					isProcessingItemsRef.current = false;
				}
			};

			getComItems();

			return () => {
				categoryFromStorageInitializedRef.current = false;
				isProcessingItemsRef.current = false;
				// Reset initialization ref when component loses focus to allow re-initialization on next edit
				serviceDatasInitializedRef.current = false;
				lastComplementaryItemsRef.current = null;
				lastExtraItemsRef.current = null;
			};
		}, [parsedProduct])
	);
	const handleUnsavedChanges = function () {
		setShowModal(false);
		router.back();
	};
	const [selectedImg, setSelectedImg] = useState("");
	const handleDeleteExtraItem = async function (title: string) {
		// console.log("🗑️ Deleting:", title);
		try {
			if (title === "extras") {
				// Set to empty array so updateService will send empty array to remove extras
				setExtraItems([]);
				// Remove from storage
				removeStoredItem("extras");
				// Save empty array to storage to ensure it's cleared
				setObject("extras", []);
				// Reset ref so useFocusEffect will detect the change
				lastExtraItemsRef.current = JSON.stringify([]);
			} else if (title === "complementaryItem") {
				// Set to empty array so updateService will send empty array to remove complementary items
				setComplementaryItems([]);
				// Remove from storage
				removeStoredItem("complementaryItem");
				// Save empty array to storage to ensure it's cleared
				setObject("complementaryItem", []);
				// Reset ref so useFocusEffect will detect the change
				lastComplementaryItemsRef.current = JSON.stringify([]);
			}
		} catch (error) {
			console.error("❌ Error deleting items:", error);
		} finally {
			// Close the modals
			setDeleteExtra(false);
			setDeleteComplimentaryItems(false);
		}
	};
	const newLocalImages = productImages.filter((img): img is ImageAsset & { uri: string } => !!img.uri && !img.uri.startsWith("http"));

	const handlePreview = function () {
		const formData = control._formValues;

		// Validate required fields before preview
		if (!formData.service_name?.trim() || !category?.id || !pricingType || !selectedStatus || productImages.length === 0) {
			showToast("error", "Please fill in all required fields before preview");
			return;
		}

		// Ensure category_id is a valid number
		const categoryId = category?.id ? (typeof category.id === "number" ? category.id : Number(category.id)) : null;
		if (!categoryId || isNaN(categoryId)) {
			showToast("error", "Please select a valid category");
			return;
		}

		// Format packages for preview
		const formattedPackages = packages.map((pkg: any) => ({
			package_name: pkg.name || pkg.package_name || "",
			package_description: pkg.description || pkg.package_description || "",
			package_price: Number(pkg.price || pkg.package_price || 0),
			package_status: pkg.status || pkg.package_status || "available",
		}));

		// Format complementary items
		const validComplementaryItems = ((complementaryItems ?? []) as ComplementaryItem[])
			.filter((item) => item && item.compItems && item.compItems.length > 0 && item.compItems[0]?.id)
			.map((item) => {
				const groupId = item.compItems![0].id;
				return {
					group_id: groupId ? Number(groupId) : null,
					min_selections: Number(item.minNum ?? 0),
					max_selections: Number(item.maxNum ?? 1),
				};
			})
			.filter((item) => item.group_id !== undefined && item.group_id !== null && !isNaN(item.group_id));

		// Format extras groups
		const validExtrasGroups =
			extraItems && Array.isArray(extraItems)
				? (extraItems as any[])
						.map((item: any) => {
							const groupId = item.id;
							return { group_id: groupId ? Number(groupId) : null };
						})
						.filter((item: any) => item.group_id !== undefined && item.group_id !== null && !isNaN(item.group_id))
				: [];

		// For editing, preserve existing min_price and max_price from service data
		// For new services, set to 0
		const minPrice = parsedProduct?.service?.min_price || 0;
		const maxPrice = parsedProduct?.service?.max_price || 0;

		const userPayload = {
			complimentary_groups: validComplementaryItems.length > 0 ? validComplementaryItems : [],
			service_name: (formData.service_name || "").trim(),
			category_id: categoryId,
			extras_groups: validExtrasGroups.length > 0 ? validExtrasGroups : [],
			min_price: pricingType === "Fixed" ? minPrice : 0,
			max_price: pricingType === "Fixed" ? maxPrice : 0,
			description: formData.service_description || "",
			status: selectedStatus?.value || "Available",
			pricing_type: pricingType === "Fixed" ? "fixed_price" : pricingType === "Hourly" ? "hourly" : "custom",
			packages: formattedPackages,
		};

		router.push({
			pathname: "/(product)/ProductPreview",
			params: {
				product: JSON.stringify({ userPayload, productImgs: productImages }),
			},
		});
	};

	const onSubmit = function (formData: ServiceFormData) {
		try {
			// Validate required fields
			if (!formData.service_name?.trim()) {
				showToast("error", "Service name is required");
				return;
			}

			if (!category?.id) {
				showToast("error", "Please select a category");
				return;
			}

			if (!pricingType) {
				showToast("error", "Please select a pricing type");
				return;
			}

			if (!selectedStatus?.value) {
				showToast("error", "Please select a service status");
				return;
			}

			// Validate images
			const imagesToUpload = parsedProduct ? newLocalImages : productImages;
			const imagesWithUri = imagesToUpload.filter((img) => img.uri && !img.uri.startsWith("http"));

			if (imagesWithUri.length === 0 && productImages.length > 0) {
				// All images are remote (existing images), allow edit without new images
				if (!parsedProduct) {
					showToast("error", "Please add at least one image");
					return;
				}
			} else if (imagesToUpload.length === 0) {
				showToast("error", "Please add at least one image");
				return;
			}

			// Ensure all values are valid for JSON stringification
			// Filter and validate complementary_items to ensure valid JSON
			const validComplementaryItems = Array.isArray(complementary_items)
				? complementary_items.filter((item) => {
						// Ensure each item has valid structure
						return (
							item &&
							typeof item === "object" &&
							typeof item.group_id === "number" &&
							!isNaN(item.group_id) &&
							typeof item.min_selections === "number" &&
							typeof item.max_selections === "number"
						);
					})
				: [];

			// Ensure category_id is a valid number
			const categoryId = category?.id ? (typeof category.id === "number" ? category.id : Number(category.id)) : null;
			if (!categoryId || isNaN(categoryId)) {
				showToast("error", "Please select a valid category");
				return;
			}

			// Use the already constructed extrasGroups from above (line 402-409)
			// Ensure it's properly formatted - filter out any invalid entries
			const validExtrasGroups = Array.isArray(extrasGroups)
				? extrasGroups.filter((item: any) => item && typeof item === "object" && typeof item.group_id === "number" && !isNaN(item.group_id))
				: [];

			// Format packages according to API spec
			const formattedPackages = packages.map((pkg: any) => {
				// For updates: check if package has a numeric id (existing package) or needs id: null (new package)
				const packageData: any = {
					package_name: pkg.name || pkg.package_name || "",
					package_description: pkg.description || pkg.package_description || "",
					package_price: Number(pkg.price || pkg.package_price || 0),
					package_status: pkg.status || pkg.package_status || "available",
				};

				// For updates: include id if it exists (number for existing, null for new)
				if (parsedProduct?.service?.id) {
					// If package has a numeric id, it's an existing package
					if (pkg.id && typeof pkg.id === "number") {
						packageData.id = pkg.id;
					} else {
						// New package or package without id
						packageData.id = null;
					}
				}

				return packageData;
			});

			// For editing, preserve existing min_price and max_price from service data
			// For new services, set to 0
			const minPrice = parsedProduct?.service?.min_price || 0;
			const maxPrice = parsedProduct?.service?.max_price || 0;

			const payload = {
				complimentary_groups: validComplementaryItems.length > 0 ? validComplementaryItems : [],
				service_name: (formData.service_name || "").trim(),
				category_id: categoryId,
				extras_groups: validExtrasGroups.length > 0 ? validExtrasGroups : [],
				min_price: pricingType === "Fixed" ? minPrice : 0,
				max_price: pricingType === "Fixed" ? maxPrice : 0,
				description: formData.service_description || "",
				status: selectedStatus?.value || "Available",
				pricing_type: pricingType === "Fixed" ? "fixed_price" : pricingType === "Hourly" ? "hourly" : "custom",
				packages: formattedPackages,
			};

			// Debug: Log the payload to check for invalid JSON

			// Validate required fields before submission
			if (!payload.service_name || !payload.category_id || !payload.status) {
				showToast("error", "Please fill in all required fields");
				return;
			}

			// Validate price range (only for Fixed pricing)
			if (pricingType === "Fixed" && payload.min_price > payload.max_price) {
				showToast("error", "Minimum price cannot be greater than maximum price");
				return;
			}

			// Extract package images from packages that need to be uploaded
			const packageImages: ImageAsset[] = packages
				.map((pkg: any) => {
					// Check if package has an image that needs to be uploaded (local URI, not remote)
					if (pkg.image && typeof pkg.image === "string" && !pkg.image.startsWith("http")) {
						return {
							uri: pkg.image,
							fileName: `package_${pkg.id || Date.now()}.jpg`,
							assetId: pkg.id || Date.now().toString(),
						} as ImageAsset;
					}
					return null;
				})
				.filter((img): img is ImageAsset => img !== null);

			if (parsedProduct?.service?.id) {
				// For updates, only send new local images (those that need to be uploaded)
				updateService({
					images: imagesWithUri.length > 0 ? imagesWithUri : [],
					packageImages: packageImages.length > 0 ? packageImages : undefined,
					userPayload: payload,
					storeId: storeInfo?.id,
					serviceId: parsedProduct?.service?.id,
				});
			} else {
				// For new services, all images must have uri
				if (productImages.some((img) => !img.uri || img.uri.startsWith("http"))) {
					showToast("error", "All images must be valid. Please re-add images.");
					return;
				}
				addServices({
					images: productImages.filter((img): img is ImageAsset & { uri: string } => !!img.uri && !img.uri.startsWith("http")),
					packageImages: packageImages.length > 0 ? packageImages : undefined,
					userPayload: payload,
					storeId: storeInfo?.id,
				});
			}
		} catch (error: any) {
			console.error("Error submitting service:", error);
			showToast("error", error.message || "Failed to save service. Please try again.");
		}
	};
	const handleShowModal = function () {
		if (productImages.length > 0) {
			setShowModal(true);
		} else {
			router.back();
		}
	};

	return (
		<Wrapper>
			<TopHeader title={editService ? "Edit Services" : "Add Services"} routeTo={handleShowModal} otherStyle={{ paddingHorizontal: 0 }} />
			<KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
				<ScrollView
					showsVerticalScrollIndicator={false}
					contentContainerStyle={{ flexGrow: 1, paddingBottom: 50 }}
					keyboardShouldPersistTaps="handled">
					<View className="gap-y-8">
						<FormField name="service_name" label="Service name" control={control} placeholder="Enter service name" />
					<ClickDropdownSheet
						onClick={() => shoowCategoryDropDown(true)}
						titleColor={Colors.gray.medium}
						bgColor={Colors.background.modal}
						title="Service category"
						selectedVal={category?.name || "Select category"}
						placeholder="Select category"
						textColor="rgba(236, 236, 236, .2)"
					/>
					<ClickDropdownSheet
						onClick={() => setShowPricingTypeModal(true)}
						titleColor={Colors.gray.medium}
						bgColor={Colors.background.modal}
						title="Pricing type"
						selectedVal={pricingType || "Select pricing type"}
						placeholder="Select pricing type"
						textColor="rgba(236, 236, 236, .2)"
					/>
						<TextDescription
							marginTop="0"
							title="Service description (Optional)"
							maxChar={250}
							placeHolder="Service  description"
							name="service_description"
							control={control}
						/>
						<AppPicker
							// storeKey="productStatus"
							// productData="productData"
							placeholder="Service Status"
							bgStyle={Colors.background.modal}
							label="Service  Status"
							placeholderColor="rgba(236, 236, 236, .2)"
							options={serviceStatus || ""}
							selectedValue={selectedStatus}
							onValueChange={setSelectedStatus}
						/>
						<View>
							<Typography color={Colors.gray.medium2} size={16} weight="500">
								Add at least 1 image
							</Typography>

							<View className="flex-row items-center">
								<Pressable
									onPress={() => handleSelect("gallery")}
									className="h-20 w-20 border-dotted border-gray-400 border rounded-xl my-2 flex-row justify-center items-center">
									<Image source={Icons.image} className="w-5 h-5" />
								</Pressable>
								<View className="flex-row items-center">
									<DraggableFlatlist
										setSelectedImg={setSelectedImg}
										// loading={loading}
										setIsDeleteImage={setIsDeleteImage}
										productImages={productImages}
									/>
								</View>
							</View>
							<Typography color={Colors.gray.medium2} size={14}>
								The first picture is the main service image. Drag to reorder.{" "}
							</Typography>
							<Typography size={12} weight="600" color={"#DC6803"} style={{ marginTop: 6, marginBottom: 5 }}>
								Png, Jpg format • Max. 5MB
							</Typography>
						</View>
						{packages.length > 0 && (
							<View style={{ marginTop: 20 }}>
								<View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
									<Typography size={20} weight="500" color={Colors.white.light}>
										Packages
									</Typography>
									<View style={{ flexDirection: "row", gap: 24 }}>
										<TouchableOpacity onPress={() => router.push("/(product)/AddPackage")}>
											<Image source={Icons.editIcon} resizeMode="contain" style={{ width: 20, height: 20 }} />
										</TouchableOpacity>
										<TouchableOpacity
											onPress={() => {
												setPackages([]);
												setObject("servicePackages", []);
											}}>
											<Image source={Icons.trash} resizeMode="contain" style={{ width: 20, height: 20, tintColor: "#F97066" }} />
										</TouchableOpacity>
									</View>
								</View>
								{packages.map((pkg: any, index: number) => {
									// Handle different image field names from API vs local storage
									// Priority: image_url (from API) > package_image_url > package_image > image (if string) > image.url (if object)
									let packageImage: string | null = null;

									// Check image_url first (this is what API returns for package images)
									if (pkg.image_url && typeof pkg.image_url === "string") {
										packageImage = pkg.image_url;
									} else if (pkg.package_image_url && typeof pkg.package_image_url === "string") {
										packageImage = pkg.package_image_url;
									} else if (pkg.package_image && typeof pkg.package_image === "string") {
										packageImage = pkg.package_image;
									} else if (pkg.image) {
										// If image is a string (local storage), use it
										if (typeof pkg.image === "string") {
											packageImage = pkg.image;
										} else if (typeof pkg.image === "object" && pkg.image.url) {
											// If image is an object with url property
											packageImage = pkg.image.url;
										} else if (typeof pkg.image === "object" && pkg.image.uri) {
											// If image is an object with uri property
											packageImage = pkg.image.uri;
										}
									} else if (pkg.package_image_data?.url) {
										packageImage = pkg.package_image_data.url;
									}

									return (
										<View
											key={pkg.id || index}
											style={{
												backgroundColor: Colors.background.modal,
												borderRadius: 12,
												padding: 16,
												marginBottom: 12,
												flexDirection: "row",
												alignItems: "center",
											}}>
											{packageImage && (
												<Image
													source={{ uri: packageImage }}
													style={{ width: 50, height: 50, borderRadius: 25, marginRight: 12 }}
													onError={(error) => {
														console.error(`❌ Failed to load package image for package ${index}:`, error.nativeEvent.error, packageImage);
													}}
												/>
											)}
											<View style={{ flex: 1 }}>
												<Typography size={16} weight="600" color={Colors.white.light}>
													{pkg.name || pkg.package_name || "Unnamed Package"}
												</Typography>
												{(pkg.description || pkg.package_description) && (
													<Typography size={12} weight="400" color={Colors.gray.medium} style={{ marginTop: 4 }}>
														{pkg.description || pkg.package_description}
													</Typography>
												)}
												<Typography size={14} weight="600" color={Colors.white.medium} style={{ marginTop: 4 }}>
													₦ {Number(pkg.price || pkg.package_price || 0).toLocaleString()}
												</Typography>
											</View>
										</View>
									);
								})}
							</View>
						)}
						{(complementaryGroupsData.length > 0 || extrasGroupsData.length > 0) && (
							<Typography size={20} weight="500" color={Colors.white.light}>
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

									let selectedGroupsData: any[] = [];
									if (compItem?.compItems && Array.isArray(compItem.compItems)) {
										selectedGroupsData = compItem.compItems.map((compItemGroup: any) => {
											const groupId = compItemGroup.id;
											const groupFromStore = storeGroups?.data?.groups?.find(
												(g: any) => String(g.id) === String(groupId) || Number(g.id) === Number(groupId)
											);
											return {
												id: String(groupId),
												name: groupFromStore?.name || item.name || "",
											};
										});
									} else {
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
												selectedGroups: selectedGroupsData,
											}),
										},
									});
								}}
								onDelete={() => setDeleteComplimentaryItems(true)}
							/>
						)}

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
						title={"Select service category"}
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
									setCategory(selectedGroups[0]);
									shoowCategoryDropDown(false);
								}}
								title="Save"
								style={{ paddingHorizontal: 12 }}
								height={56}
							/>
						}
					/>
					</View>
				</ScrollView>
				<TouchableOpacity onPress={() => setShowAdditionalItemModal(true)} className="flex-row items-center mb-3 mt-2">
					<FontAwesome6 name="add" size={20} color="#006C60" />

					<GradientText text="Additional items" containerStyle={{ marginLeft: 6 }} />
				</TouchableOpacity>
				<View className="h-[76px] flex-row justify-between items-center px-3">
					{packages.length > 0 && (
						<AppButton variant="secondary" disabled={disable} title="See preview" height={56} style={{ width: "49%" }} handlePress={handlePreview} />
					)}
					<AppButton
						isLoading={isAddingServices || isUpdatingServices}
						// disabled={
						// 	packages.length === 0 ? disableNext || isAddingServices || isUpdatingServices : disable || isAddingServices || isUpdatingServices
						// }
						handlePress={() => {
							// If no packages exist, redirect to Add Package page
							if (packages.length === 0) {
								router.push("/(product)/AddPackage");
								return;
							}
							// Call form submit handler
							handleSubmit(onSubmit)();
						}}
						title={packages.length === 0 ? "Next" : parsedProduct?.service?.id ? "Update service" : "Save service"}
						style={{ width: packages.length === 0 ? "100%" : "49%" }}
						height={56}
					/>
				</View>
				<AdditionalItemModal visible={showAdditionalItemModal} onClose={() => setShowAdditionalItemModal(false)} />
				<BlockUserModal
					visible={deleteExtra}
					onCancel={() => {
						// Left button (Delete) - actually delete the items
						handleDeleteExtraItem("extras");
					}}
					title="Delete additional item"
					showClosBtn={true}
					img={Icons.trash}
					onBlock={() => {
						// Right button (Edit) - navigate to edit page
						setDeleteExtra(false);
						router.push("/(product)/EditItem");
					}}
					onClose={() => {
						// Close button - just close the modal
						setDeleteExtra(false);
					}}
					subTitle1={`Deleting this item will remove it from your ${isServiceStore ? "service" : "product"} permanently.`}
					subTitle2="Are you sure you want to delete this item?"
					leftBtnText="Delete "
					rightBtnText="Edit additional item"
					variant={"primary"}
				/>
				<BlockUserModal
					visible={deleteComplimentaryItems}
					onCancel={() => {
						// Left button (Delete) - actually delete the items
						handleDeleteExtraItem("complementaryItem");
					}}
					title="Delete additional item"
					showClosBtn={true}
					img={Icons.trash}
					onBlock={() => {
						// Right button (Edit) - navigate to edit page
						setDeleteComplimentaryItems(false);
						router.push("/AddComplementary");
					}}
					onClose={() => {
						// Close button - just close the modal
						setDeleteComplimentaryItems(false);
					}}
					subTitle1={`Deleting this item will remove it from your ${isServiceStore ? "service" : "product"} permanently.`}
					subTitle2="Are you sure you want to delete this item?"
					leftBtnText="Delete permanently"
					rightBtnText="Edit additional item"
					variant={"primary"}
				/>
				<BlockUserModal
					visible={showBackModal}
					title="Unsaved changes"
					onCancel={handleDiscard}
					showClosBtn={true}
					onBlock={handleUnsavedChanges}
					img={Icons.warning}
					onClose={() => {
						setShowModal(false);
					}}
					subTitle1="You're about to leave without saving this item. If you exit now, your progress will be lost and the item won't be saved."
					subTitle2="Would you like to save before leaving?"
					leftBtnText="Exit and discard"
					rightBtnText="Save "
					variant={"primary"}
				/>
				<RemoveImgSheet
					onRightBtnClick={() => removeImage(selectedImg)}
					img={images.removeImgPic}
					snapPoints={["50%"]}
					variant={"danger"}
					loading={isDeletingServiceImage}
					visible={isDeleteImage}
					onClose={() => setIsDeleteImage(false)}
					title="Remove image"
					rightText="Remove image"
					subTitle="Confirm that you want to remove this image from your product."
				/>
				<BottomSheetModal
					visible={showPricingTypeModal}
					onClose={() => setShowPricingTypeModal(false)}
					snapPoints={["60%"]}
					showCloseButton={true}
					header={
						<Typography size={20} weight="700" color={Colors.white.dark}>
							Select pricing type
						</Typography>
					}>
					<View className="mt-14">
						<Typography size={16} weight="400" color={Colors.white.dark}>
							Select how you charge clients for this service; by the hour or a fixed price
						</Typography>
						<TouchableOpacity
							onPress={() => {
								setPricingType("Hourly");
								setShowPricingTypeModal(false);
							}}
							style={{
								flexDirection: "row",
								alignItems: "center",
								padding: 10,
								backgroundColor: pricingType === "Hourly" ? Colors.background.modal : "transparent",
								borderRadius: 12,
								marginBottom: 12,
								marginTop: 24,
								borderWidth: pricingType === "Hourly" ? 1 : 0,
								borderColor: Colors.white.light,
								gap: 12,
							}}>
							<Image source={Icons.timer} style={{ width: 24, height: 24 }} resizeMode="contain" />
							<View style={{ flex: 1 }}>
								<Typography size={16} weight="600" color={Colors.white.light2}>
									Hourly
								</Typography>
								<Typography size={14} weight="400" color={Colors.gray.medium} style={{ marginTop: 4 }}>
									Charged per hour of work
								</Typography>
							</View>
						</TouchableOpacity>
						<TouchableOpacity
							onPress={() => {
								setPricingType("Fixed");
								setShowPricingTypeModal(false);
							}}
							style={{
								flexDirection: "row",
								alignItems: "center",
								padding: 10,
								backgroundColor: pricingType === "Fixed" ? Colors.background.modal : "transparent",
								borderRadius: 12,
								borderWidth: pricingType === "Fixed" ? 1 : 0,
								borderColor: Colors.white.light,
								gap: 12,
							}}>
							<Image source={Icons.fixed} style={{ width: 24, height: 24 }} resizeMode="contain" />
							<View style={{ flex: 1 }}>
								<Typography size={16} weight="600" color={Colors.white.light2}>
									Fixed
								</Typography>
								<Typography size={14} weight="400" color={Colors.gray.medium} style={{ marginTop: 4 }}>
									One price for the whole service
								</Typography>
							</View>
						</TouchableOpacity>
					</View>
				</BottomSheetModal>
			</KeyboardAvoidingView>
		</Wrapper>
	);
};

export default AddServices;

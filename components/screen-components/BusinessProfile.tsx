import React, { useState } from "react";
import { ActivityIndicator, Keyboard, Pressable, StyleSheet, TouchableWithoutFeedback, View } from "react-native";

// import StoreAnalytics from "@/components/screen-components/StoreAnalytics";

// import AppTabs from "@/components/shared/AppTabs";
// import AppMenu from "@/components/ui/AppMenu";
// import VendorGallery from "@/components/screen-components/VendorGallery";
// import ScrollBottomSpace from "@/components/utilities/ScrollBottomSpace";
import { storeTypeOption } from "@/app/(account)/CreateStore";
import { Colors } from "@/constants/Colors";

import { categoryType } from "@/app/(product)/AddProduct";
import Typography from "@/components/formatting/Typography";
import { useStore } from "@/hooks/store/useStore";
import useStoreCategories from "@/hooks/store/useStoreCategories";
import { RootState } from "@/redux/store";
import { router } from "expo-router";
import { useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import ClickDropdownSheet from "../bottomsheet/ClickDropdownSheet";
import ExtraAndComplementaryProductStore from "../bottomsheet/ExtraAndComplementaryProductStore";
import AppButton from "../buttons/AppButton";
import FormField from "../formatting/FormField";
import BagIcon from "../icons/BagIcon";
import BagLockIcon from "../icons/BagLockIcon";
import { LocationIcon } from "../icons/Location";
import AppModal from "../modals/AppModal";
import TextDescription from "../ui/TextDescription";

const option = [
	{ value: "Product", label: "Product", icon: <BagIcon /> },
	{ value: "Service", label: "Service", icon: <BagLockIcon /> },
];
interface businessProp {
	name: string | undefined;
	storeProduct: any;
	description: string;
	store_type: string | undefined;
	location: string | undefined;
	address: string;
}
const BusinessProfile = ({
	name,
	storeProduct,
	description,

	location,
	address,
}: businessProp) => {
	const { control, handleSubmit } = useForm({
		defaultValues: {
			location: Array.isArray(location) ? location.join(", ") : location || "",
			address: address || "",
			edit_store_name: name || "",
			edit_store_desc: description || "",
		},
	});

	const [selectedStoreType, setSelectedStoreType] = React.useState<storeTypeOption | null>(null);
	const [visible, setVisible] = React.useState(false);
	const [storeVisible, setStoreVisible] = React.useState(false);
	const [storeDescVisible, setStoreDescVisible] = React.useState(false);
	const storeInfo = useSelector((state: RootState) => state.user.storeInfo);
	const isServiceStore = (storeInfo?.store_type as string | undefined) === "Service";
	const [categoryDropDown, setCategoryDropDown] = useState(false);
	const [selectedGroups, setSelectedGroups] = useState<categoryType[]>([]);
	const { updateStoreCategory, isUpdatingStoreCategory, updateStore, isUpdating } = useStore();

	const { StoresCategory } = useStoreCategories();
	const storeCategories = StoresCategory?.data;
	const [originalCategoryId, setOriginalCategoryId] = useState<number | null>(null);
	React.useEffect(() => {
		if (storeCategories && storeInfo?.category_ids?.length) {
			const userCategories = storeCategories?.filter((cat: any) => storeInfo?.category_ids?.includes(cat.id as number));

			if (userCategories?.length > 0) {
				setSelectedGroups(userCategories); // prefill
				// setCategory(userCategories[0]);    // set first as main category
				setOriginalCategoryId(userCategories[0]?.id as number);
			}
		}
	}, [storeCategories, storeInfo?.category_ids]);

	const prepareUpdateData = () => {
		const selectedIds = selectedGroups?.map((item) => item.id) as number[];

		// ❌ don't always force originalCategoryId back in
		// Only add it if you *require* at least one category
		if (originalCategoryId && selectedIds?.length === 0) {
			return {
				storeId: storeInfo?.id as string,
				category_ids: [originalCategoryId],
			};
		}

		return {
			storeId: storeInfo?.id as string,
			category_ids: selectedIds,
		};
	};
	const onSubmit = async (data: any) => {
		updateStore({
			id: storeInfo?.id, // ✅ required
			data: {
				name: data.edit_store_name, // ✅ goes inside data
			},
		});
	};

	const onSubmitDescription = async (data: any) => {
		updateStore({
			id: storeInfo?.id, // ✅ required
			data: {
				description: data.edit_store_desc, // ✅ goes inside data
			},
		});
	};
	const onSubmitStoreType = async (newStoreType: string) => {
		if (!newStoreType || !storeInfo?.id) return; // Early return if invalid

		// Call the update (assuming updateStore returns a promise; if not, adjust based on your hook)
		await updateStore({
			id: storeInfo?.id,
			data: {
				store_type: newStoreType,
			},
		});

		// Optionally close the modal after successful update (uncomment if desired)
		// setVisible(false);
	};

	// ✅ onPress handler for each item - now async and specific to the item
	const handleStoreTypePress = async (item: { value: string; label: string; icon: React.ReactNode }) => {
		// Set the selected type immediately for UI feedback
		setSelectedStoreType(item);

		// Update the store type (this will trigger isUpdating = true in your hook)
		await onSubmitStoreType(item.value);
	};

	return (
		<TouchableWithoutFeedback accessible={false} onPress={Keyboard.dismiss}>
			<View className="px-4 pt-3">
				<View className="gap-y-6 ">
					<ClickDropdownSheet
						onClick={() => setStoreVisible(true)}
						titleColor={Colors.gray.medium}
						bgColor={Colors.background.modal}
						title="Store name"
						selectedVal={storeInfo?.name || ""}
						surfixIcon={<View />}
					/>
					<TextDescription
						placeholderColor="#fff"
						placeHolder={storeInfo?.description}
						editable={false}
						onPress={() => setStoreDescVisible(true)}
						name="vendor_store_description"
						control={control}
						marginTop="mt-0"
						title="Description"
						maxChar={200}
					/>

					<ClickDropdownSheet
						onClick={() => setVisible(true)}
						titleColor={Colors.gray.medium}
						bgColor={Colors.background.modal}
						title="Store type"
						selectedVal={storeInfo?.store_type}
					/>

					<ClickDropdownSheet
						onClick={() => setCategoryDropDown(true)}
						titleColor={Colors.gray.medium}
						bgColor={Colors.background.modal}
						title="Store category"
						selectedVal={(storeInfo?.category_names?.length ?? 0) > 0 ? storeInfo?.category_names?.map((item) => item).join(", ") : "select category"}
					/>

					<ClickDropdownSheet
						onClick={() => router.push({ pathname: "/(account)/SelectStoreLocations", params: { action: "edit-location" } })}
						titleColor={Colors.gray.medium}
						bgColor={Colors.background.modal}
						title="Location"
						selectedVal={Array.isArray(location) ? location.join(", ") : location || ""}
						surfixIcon={
							<Pressable onPress={() => router.push({ pathname: "/(account)/SelectStoreLocations", params: { action: "edit-location" } })}>
								<LocationIcon />
							</Pressable>
						}
					/>

					{/* <FormField editable={false} onPress={() => router.push({ pathname: "/(account)/SetStoreAddress/[action]", params: { action: "edit-address" } })} surfixText={<Pressable onPress={() => router.push("/(account)/SetStoreAddress/set-address")}> <LocationIcon /></Pressable>} 
          value={address||""}
            label="Store address" control={control}
            name="address" /> */}
					<FormField
						editable={false}
						onPress={() =>
							router.push({
								pathname: "/(account)/SetStoreAddress/[action]",
								params: { action: "edit-address" },
							})
						}
						surfixText={
							<Pressable onPress={() => router.push("/(account)/SetStoreAddress/set-address")}>
								<LocationIcon />
							</Pressable>
						}
						value={typeof address === "string" ? address : ""}
						label="Store address"
						control={control}
						name="address"
					/>
				</View>

				<AppModal onClose={() => setVisible(false)} visible={visible} showButtons={false} animationType="slide" isLoading={isUpdating} padding="0">
					<View style={{ gap: 0, padding: 7 }}>
						{option?.map((item, index) => (
							<Pressable
								key={index}
								onPress={() => handleStoreTypePress(item)}
								style={[
									{
										flexDirection: "row",
										alignItems: "center",
										columnGap: 4,
										paddingVertical: 8,
										paddingHorizontal: 8,
									},

									index !== option.length - 1 && {
										borderBottomWidth: 1,
										borderBottomColor: "#454545",
									},
								]}>
								{item.icon}
								<Typography weight="400" size={16} color="#ECECEC">
									{item.label}
								</Typography>
								<View className="ml-auto">
									{isUpdating && selectedStoreType?.value === item.value && <ActivityIndicator size="small" color={Colors.white.light} />}
								</View>
							</Pressable>
						))}
					</View>
				</AppModal>
				<AppModal
					onClose={() => setStoreVisible(false)}
					onAction={handleSubmit(onSubmit)}
					rightTitle="Update"
					disabled={isUpdating}
					isLoading={isUpdating}
					visible={storeVisible}
					animationType="slide"
					title="Update name"
					style={{ paddingVertical: 30 }}>
					<View style={{ paddingBottom: 20 }} className="gap-y-8">
						<FormField control={control} editable={!isUpdating} name="edit_store_name" placeholder="store name" />
					</View>
				</AppModal>
				<AppModal
					onClose={() => setStoreDescVisible(false)}
					onAction={handleSubmit(onSubmitDescription)}
					rightTitle="Update"
					disabled={isUpdating}
					isLoading={isUpdating}
					visible={storeDescVisible}
					animationType="slide"
					title="Update Desc"
					style={{ paddingVertical: 30 }}>
					<View style={{ paddingBottom: 20 }} className="gap-y-8">
						<TextDescription
							placeholderColor="#fff"
							editable={!isUpdating}
							name="edit_store_desc"
							placeHolder=""
							control={control}
							marginTop="mt-0"
							title="Description"
							maxChar={200}
						/>
					</View>
				</AppModal>
				<ExtraAndComplementaryProductStore
					selectedGroups={selectedGroups}
					setSelectedGroups={setSelectedGroups}
					isCreateGroup={false}
					data={storeCategories}
					// singleSelection={true}
					loading={isUpdatingStoreCategory}
					visible={categoryDropDown}
					unSelectCategory={true}
					// onSelect={(selected) => setCategory(selected)}
					title={"Select store category"}
					onClose={() => setCategoryDropDown(false)}
					height={535}
					showImage={true}
					customBtn={
						<AppButton
							isLoading={isUpdatingStoreCategory}
							disabled={selectedGroups.length === 0 && !originalCategoryId}
							handlePress={() => {
								// updateStoreCategory(data)
								const data = prepareUpdateData();
								updateStoreCategory(data);

								// if (selectedGroups.length > 0) {
								//   setCategory(selectedGroups[0]);
								// }
							}}
							title="Save"
							style={{ paddingHorizontal: 12 }}
							height={48}
						/>
					}
				/>

				<View className="flex-row mt-8 gap-x-8">
					<View className="gap-y-2">
						<Typography size={18} weight="700">
							0
						</Typography>
						<Typography size={14} weight="600" color={Colors.white.dark}>
							Categories
						</Typography>
					</View>
					<View className="h-20 w-[2px] bg-gray-900" />
					<View className="gap-y-2">
						<Typography size={18} weight="700">
							{storeProduct?.length}
						</Typography>
						<Typography size={14} weight="600" color={Colors.white.dark}>
							{isServiceStore ? "Services" : "Products"}
						</Typography>
					</View>
					<View className="h-20 w-[2px] bg-gray-900" />
					<View className="gap-y-2">
						<Typography size={18} weight="700">
							0
						</Typography>
						<Typography size={14} weight="600" color={Colors.white.dark}>
							Rating
						</Typography>
					</View>
				</View>
			</View>
		</TouchableWithoutFeedback>
	);
};

export default BusinessProfile;

const styles = StyleSheet.create({
	imageContainer: {
		alignItems: "center",
		marginBottom: 70,
	},
	storeBanner: {
		width: "100%",
		height: 150,
	},
	profilePic: {
		width: 120,
		height: 120,
		borderRadius: 60,
		position: "absolute",
		bottom: -60,
		alignItems: "center",
	},
});

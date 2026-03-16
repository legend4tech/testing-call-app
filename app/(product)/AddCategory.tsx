import Info from "@/assets/svgs/info-circle.svg";
import FormField from "@/components/formatting/FormField";
import Typography from "@/components/formatting/Typography";
import TopHeader from "@/components/ui/TopHeader";
import { Colors } from "@/constants/Colors";
import * as ImageManipulator from "expo-image-manipulator";
import React, { useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import RemoveImgSheet from "@/components/bottomsheet/RemoveImgSheet";
import AppButton from "@/components/buttons/AppButton";
import TextDescription from "@/components/ui/TextDescription";
import Wrapper from "@/components/ui/Wrapper";
import Icons from "@/constants/Icons";
import images from "@/constants/images";
import { ImageAsset } from "@/helpers/types/store/store.types";
import showToast from "@/helpers/utils/showToast";
import useProduct from "@/hooks/products/useProduct";
import { globalProfileImage } from "@/hooks/useImage";
import { uploadStoreProfileImage } from "@/services/storeServices";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import {
	ActivityIndicator,
	Image,
	Keyboard,
	KeyboardAvoidingView,
	Platform,
	Pressable,
	ScrollView,
	StyleSheet,
	TouchableWithoutFeedback,
	View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AboutCategory from "@/components/bottomsheet/AboutCategory";

const safeParseCategoryItem = (rawParam: any): any => {
	const itemString = Array.isArray(rawParam) ? rawParam[0] : rawParam;

	const cleanString = itemString ?? "";
	const isInvalid = cleanString === "undefined" || cleanString === "null" || cleanString.trim() === "";

	if (isInvalid) {
		return null;
	}

	// 3. Use try...catch for parsing errors
	try {
		return JSON.parse(cleanString);
	} catch (e) {
		// You can log the error here if you want: console.warn("Parse Error:", e);
		return null; // Return null on JSON parse failure
	}
};
// -------------------------------------------------------------------

const AddCategory = () => {
	const insets = useSafeAreaInsets();
	const [selectedImg, setSelectedImg] = useState("");
	// const [visible, setVisible] = useState(false)
	const [categoryInfo, setCategoryInfo] = useState(false);
	const [productImageId, setProductImageId] = useState("");
	const [error, setError] = useState<boolean>(false);
	const { categoryItem } = useLocalSearchParams();
	const [loading, setLoading] = useState(false);
	const productCategory = useMemo(() => {
		return safeParseCategoryItem(categoryItem);
	}, [categoryItem]);
	const [isDeleteImage, setIsDeleteImage] = useState(false);
	const { addCategory, isAddingCategory, editCategory, isEditingCategory } = useProduct();
	const [productImgs, setProductImgs] = useState<ImageAsset[]>(
		productCategory?.icon_url ? [{ assetId: "existing-category-image", uri: productCategory.icon_url }] : []
	);

	const removeImage = (imgToRemove: any) => {
		if (imgToRemove.uri) {
			const filtered = productImgs.filter((img) => img.uri !== imgToRemove.uri && img.url !== imgToRemove.url);
			setProductImgs(filtered);
			setIsDeleteImage(false);
		} else if (imgToRemove.id) {
			// deleteProductImage logic here
		}
	};

	const handleSelect = async (mode: "gallery" | "camera") => {
		try {
			setLoading(true);
			const result = await globalProfileImage(mode);
			if (!result?.canceled && result?.assets && result.assets.length > 0) {
				const asset = result.assets[0];
				
				const compressedImage = await ImageManipulator.manipulateAsync(asset.uri, [{ resize: { width: 800 } }], {
					compress: 0.7,
					format: ImageManipulator.SaveFormat.JPEG,
				});
				
				// Upload image first - if this fails, don't add to images array
				const data = await uploadStoreProfileImage(compressedImage);
				
				// Only add to images array if upload succeeded
				if (data) {
					setProductImgs((prev: any) => [...prev, result.assets[0]]);
					setProductImageId(data);
				} else {
					throw new Error("Image upload failed. Please try again.");
				}
			}
		} catch (err: Error | any) {
			// Remove image from array if upload failed
			setProductImgs([]);
			setProductImageId("");
			const errorMessage = err?.message || err?.response?.data?.message || "Image upload failed. Please try again or use a different image.";
			showToast("error", errorMessage);
		} finally {
			setLoading(false);
		}
	};

	const defaultFormValues = {
		category_name: productCategory?.name ?? "",
		category_description: productCategory?.description ?? "",
	};

	const {
		control,
		handleSubmit,
		watch,
		formState: { errors },
		reset,
	} = useForm({
		mode: "onChange",
		defaultValues: defaultFormValues,
	});

	const onSubmit = function (data: any) {
		const { category_name, category_description } = data;
		
		// Validate image upload for new categories
		if (!productCategory) {
			if (productImgs.length === 0 || !productImageId) {
				setError(true);
				showToast("error", "Please upload a category image. Image upload is required.");
				return;
			}
		}

		const catData = {
			name: category_name,
			description: category_description,
			icon: productImageId,
		};

		if (productImgs.length === 0 && !productCategory) {
			setError(true);
			showToast("error", "Please upload a category image. Image upload is required.");
			return;
		}

		if (productCategory) {
			const data = {
				name: category_name,
				description: category_description,
				icon: productImageId.length > 0 ? productImageId : productCategory.icon,
			};
			const categoryId = productCategory.id;

			editCategory({ data, categoryId });
		} else {
			// Double check image is uploaded before creating
			if (!productImageId) {
				showToast("error", "Image upload failed. Please upload the image again before creating the category.");
				setError(true);
				return;
			}
			addCategory(catData);
		}
	};

	const categoryName = watch("category_name");
	const categoryDesc = watch("category_description");
	const handleSelectImage = (img: any) => {
		setIsDeleteImage(true);
		setSelectedImg(img);
	};

	return (
		<Wrapper useBottomSafeArea={false}>
			<TouchableWithoutFeedback
				onPress={() => {
					Keyboard.dismiss();
				}}
				accessible={false}>
				<KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
					{/* ... (rest of your component content) ... */}
					<View className="flex-row justify-between items-center">
						<TopHeader title={productCategory ? "Edit category" : "New category"} otherStyle={{ paddingHorizontal: 0 }} />
						<Pressable onPress={() => setCategoryInfo(true)}>
							<Info />
						</Pressable>
					</View>
					<ScrollView style={{ backgroundColor: Colors.primary.main, flex: 1 }}>
						<View className="mt-5">
							<FormField
								label="Category name"
								control={control}
								disable={loading}
								maxLength={40}
								rules={{
									required: "This field  is required",
									maxLength: {
										value: 40,
										message: "Category Name cannot exceed 40 characters",
									},
								}}
								name="category_name"
								placeholder="e.g. Motorcycle"
							/>
							<TextDescription
								control={control}
								maxChar={100}
								editable={!loading}
								rules={{
									required: "This field  is required",
									maxLength: {
										value: 100,
										message: "Category Name cannot exceed 40 characters",
									},
								}}
								name="category_description"
								title="Category description"
								placeHolder="e.g. Find bikes for sale, repair services, and everything you need to stay on the road"
							/>
						</View>
						<View>
							<Typography size={16} weight="500" color={Colors.gray.medium} style={{ marginTop: 20 }}>
								Category image
							</Typography>

							<View className="">
								{productImgs.length > 0 ? (
									<View className="relative my-2 w-20 h-20">
										<Image source={{ uri: productImgs?.at(0)?.uri }} style={{ width: "100%", height: "100%", borderRadius: 12 }} resizeMode="cover" />
										{/* <Pressable disabled={loading} style={{ position: "absolute", top: 8 }} className="h-4 w-4 bg-[#6A6A6A] "> */}
										<Pressable onPress={() => handleSelectImage(productImgs?.at(0))} className="absolute right-[3] top-2 bg-[#6A6A6A] rounded-xl">
											<Ionicons name="close-sharp" size={14} color="white" />
											{/* </Pressable> */}
										</Pressable>
										{loading && (
											<View style={styles.loadingOverlay}>
												<ActivityIndicator size="large" color={Colors.white.medium2} />
											</View>
										)}
									</View>
								) : (
									<Pressable
										onPress={() => handleSelect("gallery")}
										className="h-20 w-20 border-dotted border-gray-400 border rounded-xl my-2 flex-row justify-center items-center">
										<Image source={Icons.image} className="w-5 h-5" />
									</Pressable>
								)}
							</View>

							<Typography size={12} weight="600" color="#DC6803">
								{" "}
								Png, Jpg format • Max. 5MB{" "}
							</Typography>

							{error && (
								<Typography color="#F04438" size={16} weight="500">
									This field is required
								</Typography>
							)}
						</View>
					</ScrollView>

					<AboutCategory visible={categoryInfo} onClose={() => setCategoryInfo(false)} />

					<View style={{ bottom: insets.bottom }}>
						<AppButton
							title={productCategory ? "Update category" : "Create category"}
							isLoading={isAddingCategory || isEditingCategory}
							handlePress={handleSubmit(onSubmit)}
							disabled={!categoryName || !categoryDesc || isEditingCategory || isAddingCategory || loading}
						/>
					</View>
				</KeyboardAvoidingView>
			</TouchableWithoutFeedback>

			<RemoveImgSheet
				onRightBtnClick={() => removeImage(selectedImg)}
				img={images.removeImgPic}
				snapPoints={["50%"]}
				variant={"danger"}
				//   loading={isDeletingProductsImage}
				visible={isDeleteImage}
				onClose={() => setIsDeleteImage(false)}
				title="Remove image"
				rightText="Remove image"
				subTitle="Confirm that you want to remove this image from your product."
			/>
		</Wrapper>
	);
};
export default AddCategory;
const styles = StyleSheet.create({
	loadingOverlay: {
		...StyleSheet.absoluteFillObject,
		justifyContent: "center",
		alignItems: "center",
		backgroundColor: "rgba(0, 0, 0, 0.45)", //Correctly apply the opacity
	},
});

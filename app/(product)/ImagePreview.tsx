import RemoveImgSheet from "@/components/bottomsheet/RemoveImgSheet";
import BackButton from "@/components/buttons/BackButton";
import Typography from "@/components/formatting/Typography";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import Icons from "@/constants/Icons";
import images from "@/constants/images";
import { ImageEditor } from "expo-crop-image";
import { router, useLocalSearchParams } from "expo-router";
import React, { useRef, useState } from "react";

import { ImageAsset } from "@/helpers/types/store/store.types";
import { setState } from "@/redux/reducers/storeSlice";
import { RootState } from "@/redux/store";
import { Dimensions, FlatList, Image, Pressable, TouchableOpacity, View, ViewToken } from "react-native";
import { useDispatch, useSelector } from "react-redux";
const pImages = [images.abacha, Icons.rice, images.egusi];

const { width } = Dimensions.get("window");

const ImagePreview = () => {
	const { type } = useLocalSearchParams<{ type?: string }>();
	const isVendorImage = type === "vendorImage";

	const productImages: ImageAsset[] = useSelector((state: RootState) => state.userStore.selectedProductImages) ?? [];
	const goBack = () => router.back();
	const [featuredIndex, setFeaturedIndex] = useState(0);
	const [activeIndex, setActiveIndex] = useState(0);
	const flatListRef = useRef<FlatList>(null);
	const [cropVisible, setCropVisible] = useState(false);
	const [cropUri, setCropUri] = useState<string | null>(null);

	const [isDeleteImage, setIsDeleteImage] = useState(false);
	const dispatch = useDispatch();

	const handleEditImage = () => {
		const current = productImages[activeIndex];
		const imgUri = current?.uri || current?.url;

		if (!imgUri) return;

		setCropUri(imgUri);
		setCropVisible(true);
	};

	const handleMakeProductImage = () => {
		const currentImage = productImages[activeIndex];
		if (!currentImage) return;

		setFeaturedIndex(activeIndex);
		dispatch(setState({ key: "selectedProductImages", value: [currentImage] }));
		router.replace("/AddProduct");
	};

	const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
		if (viewableItems.length > 0) {
			setActiveIndex(viewableItems[0].index || 0);
		}
	}).current;

	const handleSelectImage = () => {
		setIsDeleteImage(true);
	};

	const removeImage = (assetId: string) => {
		const filtered = productImages.filter((img) => img.assetId !== assetId);
		dispatch(setState({ key: "selectedProductImages", value: filtered }));

		setIsDeleteImage(false);
	};

	return (
		<Wrapper paddingH={0}>
			<View className="h-full w-full py-[10px] flex-1 bg-primary">
				<View className="flex-row justify-between items-center mb-6 px-4">
					<View className="flex-row items-center">
						<BackButton handlePress={goBack} otherStyles="width: 10%" />
						<Typography size={20} weight="700" style={{ marginLeft: 10, color: Colors.white.dark }}>
							Image {activeIndex + 1}/{productImages.length}
						</Typography>
					</View>
					{!isVendorImage && (
						<TouchableOpacity onPress={handleMakeProductImage} className="h-10 flex-row justify-center items-center">
							<Typography size={18} weight="500" color={activeIndex === featuredIndex ? Colors.gray.medium2 : Colors.primary.blue}>
								{activeIndex === featuredIndex ? "Product image" : "Make product image"}
							</Typography>
						</TouchableOpacity>
					)}
				</View>

				<View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
					<FlatList
						ref={flatListRef}
						horizontal
						pagingEnabled
						data={productImages}
						keyExtractor={(item, index) => index.toString()}
						showsHorizontalScrollIndicator={false}
						onViewableItemsChanged={onViewableItemsChanged}
						viewabilityConfig={{ viewAreaCoveragePercentThreshold: 50 }}
						renderItem={({ item, index }) => (
							<>
								<Image
									source={typeof item === "string" ? { uri: item } : item}
									style={{ width: width * 1, height: pImages[index]?.height || width * 1, alignSelf: "center" }}
								/>
								{!isVendorImage && (
									<RemoveImgSheet
										onRightBtnClick={() => removeImage(item.assetId)}
										img={images.removeImgPic}
										variant={"danger"}
										visible={isDeleteImage}
										onClose={() => setIsDeleteImage(false)}
										title="Remove image"
										rightText="Remove image"
										subTitle="Confirm that you want to remove this image from your product."
									/>
								)}
							</>
						)}
					/>

					{cropUri && !isVendorImage && (
						<ImageEditor
							imageUri={cropUri}
							isVisible={cropVisible}
							fixedAspectRatio={1} // crop ratio
							minimumCropDimensions={{ width: 100, height: 100 }}
							onEditingCancel={() => setCropVisible(false)}
							onEditingComplete={(cropped) => {
								setCropVisible(false);
								const updated = [...productImages];
								updated[activeIndex] = {
									...updated[activeIndex],
									uri: cropped.uri,
									width: cropped.width,
									height: cropped.height,
								};
								dispatch(
									setState({
										key: "selectedProductImages",
										value: updated,
									})
								);
							}}
						/>
					)}
				</View>
			</View>
			{!isVendorImage ? (
				<View className="px-4 flex-row justify-between items-center">
					<Pressable onPress={handleEditImage} className="flex-row items-center">
						<Image source={Icons.editIcon} className="mr-2 h-6 w-6" />
						<Typography color={Colors.white.light} size={18} weight="500">
							Edit
						</Typography>
					</Pressable>
					<Pressable onPress={() => handleSelectImage()} disabled={productImages.length === 1} className="flex-row items-center">
						<Image source={Icons.trash} className="mr-2 h-6 w-6" style={{ tintColor: "#B42318" }} />
						<Typography color="#B42318" size={18} weight="500">
							Remove
						</Typography>
					</Pressable>
				</View>
			) : (
				<View />
			)}
		</Wrapper>
	);
};

export default ImagePreview;

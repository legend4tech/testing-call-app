import ClickDropdownSheet from "@/components/bottomsheet/ClickDropdownSheet";
import AppButton from "@/components/buttons/AppButton";
import BackButton from "@/components/buttons/BackButton";
import FormField from "@/components/formatting/FormField";
import Typography from "@/components/formatting/Typography";
import { LocationOutline } from "@/components/icons/LocationOutline";
import AppModal from "@/components/modals/AppModal";
import CheckoutModal from "@/components/modals/CheckoutModal";
import VendorStoreMap from "@/components/screen-components/VendorStoreMap";
import ProfileImage from "@/components/ui/ProfileImage";
import { StoreMenuPopup } from "@/components/ui/StoreMenuPopup";
import TextDescription from "@/components/ui/TextDescription";
import { Colors } from "@/constants/Colors";
import Icons from "@/constants/Icons";
import images from "@/constants/images";
import { handleError } from "@/helpers/utils/request";
import { getData, storeData } from "@/helpers/utils/storage";
import { useStore } from "@/hooks/store/useStore";
import useStoreCategories from "@/hooks/store/useStoreCategories";
import { globalProfileImage } from "@/hooks/useImage";
import { RootState } from "@/redux/store";
import { uploadStoreProfileImage } from "@/services/storeServices";
import { useFocusEffect } from "@react-navigation/native";
import * as ImageManipulator from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { StatusBar } from "expo-status-bar";
import { useForm } from "react-hook-form";
import { ActivityIndicator, Image, Pressable, StyleSheet, View } from "react-native";
import { KeyboardAwareScrollView, useKeyboardHandler } from "react-native-keyboard-controller";
import { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSelector } from "react-redux";
import { categoryType } from "../(product)/AddProduct";
import SelectStoreCategories from "@/components/bottomsheet/SelectStoreCategories";

const option = [
	{ value: "Product", label: "Product", icon: Icons.bag },
	{ value: "Service", label: "Service", icon: Icons.briefcaseIcon },
];

const dropdownRoutes = [
	{ id: 1, label: "Add product", url: "/(product)/AddProduct" },
	{ id: 2, label: "Groups", url: "/(product)/Groups" },
	{ id: 3, label: "Items", url: "/(product)/Items" },
	{ id: 4, label: "Call settings", url: "/(product)/AddProduct" },
	{ id: 5, label: "Analytics", url: "/(product)/AddProduct" },
	{ id: 6, label: "Team", url: "/(product)/AddProduct" },
];

export type storeTypeOption = {
	value: string;
	label: string;
	[key: string]: any;
};

const CreateStore = () => {
	const router = useRouter();
	const [showModal, setShowModal] = useState<boolean>(false);
	const [selectedStoreType, setSelectedStoreType] = React.useState<storeTypeOption | null>(null);
	const [visible, setVisible] = React.useState(false);
	const [bannerImgeId] = React.useState("");
	const [profileImageId, setProfileImageId] = React.useState("");
	const [loading] = React.useState(false);
	const [loadingProfile, setLoadingProfile] = React.useState(false);

	const userInfo = useSelector((state: RootState) => state.user.userInfo);

	const [tempLocation, setTempLocation] = useState<string[]>([]);
	const [storeLatitude, setStoreLatitude] = useState<number>();
	const [storeLongitude, setStoreLongitude] = useState<number>();
	const [temporaryAddress, setTemporaryAdress] = useState<string | null>();
	const { control, watch, trigger, setValue } = useForm({
		mode: "onChange",
	});

	const storeNameValue = watch("storeName") || "";
	const storeDescValue = watch("store_description") || "";
	const [categoryDropDown, shoowCategoryDropDown] = useState(false);
	const [selectedGroups, setSelectedGroups] = useState<categoryType[]>([]);
	const { StoresCategory } = useStoreCategories();
	const [category, setCategory] = useState<categoryType>(() => {
		// if (storeFormData?.selectedCategory) {
		//   return storeFormData.selectedCategory;
		// }
		// if (productDatas) {
		//   return {
		//     name: productDatas?.products.category_name,
		//     id: productDatas?.products.category_id,
		//   };

		return { name: "Select category", id: "" };
	});
	const [userCoords, setUserCoords] = useState<{ latitude: number; longitude: number } | null>(null);

	useEffect(() => {
		async function getCoordinates(city: string, country: string) {
			try {
				const response = await fetch(
					`https://nominatim.openstreetmap.org/search?city=${encodeURIComponent(city)}&country=${encodeURIComponent(country)}&format=json`,
					{
						headers: {
							"User-Agent": "KudiCall/1.0.0 (com.sundaydavid.kudicall; mobile app)",
							Referer: "https://kudicall.com",
							"Accept-Language": "en",
						},
					}
				);

				// Check if response is blocked (HTML instead of JSON)
				const contentType = response.headers.get("content-type");
				if (contentType && !contentType.includes("application/json")) {
					console.warn("Nominatim service blocked. Consider using an alternative geocoding service.");
					return;
				}

				// Get raw text to handle potential HTML response
				const text = await response.text();

				// Check if response is HTML (blocked)
				if (text.trim().startsWith("<html>") || text.trim().startsWith("<!DOCTYPE")) {
					console.warn("Nominatim service blocked - HTML response received. Consider using an alternative geocoding service.");
					return;
				}

				// Try parsing JSON safely
				let data;
				try {
					data = JSON.parse(text);
				} catch (err) {
					console.error("Invalid JSON received from Nominatim:", text.substring(0, 200));
					return;
				}

				if (Array.isArray(data) && data.length > 0) {
					const { lat, lon } = data[0];
					const coords = { latitude: parseFloat(lat), longitude: parseFloat(lon) };
					// console.log("Fetched coords:", coords);
					setUserCoords(coords); // ✅ update state here
				} else {
					console.warn("No location found for:", city, country);
				}
			} catch (error) {
				console.error("Error fetching coordinates:", error);
			}
		}

		if (userInfo?.city && userInfo?.country) {
			getCoordinates(userInfo.city, userInfo.country);
		}
	}, [userInfo]);

	const storeCategories = StoresCategory?.data;

	// console.log("storeCategories", JSON.stringify(storeCategories, null, 2));

	const [profileImage, setProfileImage] = useState<ImagePicker.ImagePickerAsset | null>(null);
	const { createStore, isPending } = useStore();
	const [isStoreCreated] = useState(false);
	const [showDropDown, setShowDropDown] = useState(false);
	const disable =
		!storeNameValue || !profileImage || !storeDescValue || !tempLocation || !temporaryAddress || !selectedStoreType || loading || loadingProfile;
	const data = {
		banner_image_id: bannerImgeId,
		logo_image_id: profileImageId,
		description: storeDescValue.trim(),
		contact_email: userInfo?.email || "",
		name: storeNameValue.trim(),
		category_ids: selectedGroups?.map((item) => item.id),
		location: tempLocation.length > 0 ? tempLocation : [""],
		address: temporaryAddress || "",
		store_type: selectedStoreType?.value || "",
		latitude: storeLatitude ?? 0,
		longitude: storeLongitude ?? 0,
	};

	type Location = string[];

	useFocusEffect(
		// useCallback is important to prevent an infinite loop
		useCallback(() => {
			async function getlocation() {
				try {
					// Fetch all the data you need
					const locations = await getData<Location>("tempLocation");
					const latitude = await getData<number>("storeLatitude");
					const longitude = await getData<number>("storeLongitude");
					const address = await getData<string>("temporaryAddress");
					// ... fetch other data

					// Update state with fetched data
					if (Array.isArray(locations)) {
						setTempLocation(locations);
						setValue("storeLocation", locations.join(", "), { shouldValidate: true });
					} else {
						setTempLocation([]);
					}

					if (typeof latitude === "number") {
						setStoreLatitude(latitude);
					} else {
						setStoreLatitude(undefined);
					}

					if (typeof longitude === "number") {
						setStoreLongitude(longitude);
					} else {
						setStoreLongitude(undefined);
					}

					if (typeof address === "string") {
						setTemporaryAdress(address);
						setValue("storeAddress", address, { shouldValidate: true });
					} else {
						setTemporaryAdress(undefined);
					}

					// ... update other states
				} catch (e) {
					console.error(e);
				}
			}

			getlocation();

			return () => {};
		}, [])
	);

	const handleSelect = async (mode: "gallery" | "camera") => {
		try {
			const result = await globalProfileImage(mode);

			// Check if result is null (permission denied or cancelled)
			if (!result) {
				setShowModal(false);
				return;
			}

			if (!result.canceled && result.assets && result.assets.length > 0) {
				const asset = result.assets[0];

				setProfileImage(asset);
				storeData("profileImg", asset);
				setShowModal(false);
				setLoadingProfile(true);
				const compressedImage = await ImageManipulator.manipulateAsync(asset.uri, [{ resize: { width: 800 } }], {
					compress: 0.7,
					format: ImageManipulator.SaveFormat.JPEG,
				});

				const data = await uploadStoreProfileImage(compressedImage);
				setProfileImageId(data);
				storeData("profileImgId", data);

				// console.log("profile successful ", data);
			}
		} catch (err: any) {
			console.error("Error selecting image:", err);
			handleError(err);
			setShowModal(false);
		} finally {
			setLoadingProfile(false);
		}
	};

	const insets = useSafeAreaInsets();
	const paddingb = 0;
	const useGranualAnimation = function () {
		const height = useSharedValue(insets.bottom + paddingb);
		useKeyboardHandler(
			{
				onMove: (e) => {
					"worklet";
					height.value = Math.max(e.height + insets.bottom, insets.bottom + paddingb);
				},
				onEnd: (e) => {
					"worklet";
					height.value = e.height > 0 ? e.height + insets.bottom : insets.bottom + paddingb;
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

	// This is the handler function for updating the store type
	const handleStoreTypeSelect = (selectedType: storeTypeOption) => {
		// 1. Update the local state to show the selected label
		setSelectedStoreType(selectedType);

		setValue("storeType", selectedType.value, { shouldValidate: true });

		// 3. Hide the modal
		setVisible(false);
	};
	const handleCreateStore = function () {
		createStore(data);
	};

	return (
		<View style={{ flex: 1, backgroundColor: Colors.primary.main }}>
			{/* Fixed Map Background */}
			<View style={styles.fixedMapContainer}>
				<VendorStoreMap 
					latitude={storeLatitude || userCoords?.latitude} 
					longitude={storeLongitude || userCoords?.longitude} 
					height={287} 
				/>
				<View style={styles.mapOverlay} />
			</View>

			{/* Fixed Back Button */}
			<View style={[styles.fixedBackButton, { top: insets.top + 4 }]}>
				<BackButton handlePress={() => router.back()}  />
          <Typography size={16} weight="700" color={Colors.white.mediumLight}>Create store</Typography>
			</View>

			{/* Fixed Profile Picture */}
			<Pressable onPress={() => setShowModal(true)} style={styles.profilePic} className="relative">
				<View className="relative overflow-hidden w-full h-full rounded-[60px]">
					<Image
						source={profileImage ? { uri: profileImage.uri } : images.profilePhoto}
						style={{ width: "100%", height: "100%", borderRadius: 60, backgroundColor: Colors.primary.main }}
					/>

					{loadingProfile && (
						<View className="bg-black/45 w-full h-full absolute flex justify-center items-center">
							<ActivityIndicator size="large" color={Colors.white.medium2} />
						</View>
					)}
				</View>

				{!loadingProfile && (
					<Pressable onPress={() => setShowModal(true)} className="absolute top-2 z-[900000px] right-2">
						<Image source={Icons.pictureEditIcon} className="h-8 w-8" tintColor={Colors.gray.medium2} />
					</Pressable>
				)}
			</Pressable>

			<KeyboardAwareScrollView
				bottomOffset={240}
				keyboardShouldPersistTaps="handled"
				style={{ backgroundColor: 'transparent', flex: 1 }}
				contentContainerStyle={{ paddingBottom: 140, paddingTop: 300 }}>
				<StoreMenuPopup visible={showDropDown} data={dropdownRoutes} onClose={() => setShowDropDown(false)} />

				<View style={[styles.form, { backgroundColor: Colors.primary.main }]}>
					<View style={styles.formField}>
						<FormField
							maxLength={40}
							rules={{
								required: "Store name is required",
								maxLength: {
									value: 40,
									message: "Store Name cannot exceed 40 characters",
								},
							}}
							// textIcon={<Person fill="gray" fillOpacity={0.5} />}
							trigger={trigger}
							placeholder="What is the name of your store?"
							label="Enter store name"
							control={control}
							name="storeName"
						/>

					</View>
					<View style={styles.formField}>
						<TextDescription
							//  textIcon={<TextLeft fill="gray" fillOpacity={0.5} />}
							marginTop={"0"}
							title="Describe your store"
							maxChar={200}
							editable={true}
							control={control}
							name={"store_description"}
						/>
					</View>

					<View style={styles.formField}>
						{/* 
            <FormField onPress={() => setVisible(true)} editable={false} surfixText={<Pressable onPress={() => setVisible(true)}><Ionicons name="chevron-down-outline" size={20} color={Colors.white.dark} className="" /></Pressable>
            } textIcon={<Briefcase fill="gray" fillOpacity={0.5} />} trigger={trigger} placeholder="What type of business do you do?" label="Store type" control={control}
              name="storeType" /> */}

						<ClickDropdownSheet
							onClick={() => setVisible(true)}
							// mgTop={20}
							// textIcon={<Briefcase fill="gray" fillOpacity={0.5} />}
							bgColor={Colors.background.modal}
							title="Store type"
							placeholder="What type of business do you do?"
							titleColor={Colors.gray.medium}
							selectedVal={selectedStoreType?.value ? selectedStoreType.value : "What type of business do you do?"}
						/>
					</View>
					<View style={styles.formField}>
						<ClickDropdownSheet
							onClick={() => shoowCategoryDropDown(true)}
							// mgTop={20}
							// textIcon={<BagLockIcon stroke={Colors.gray.medium} />}
							bgColor={Colors.background.modal}
							title="Store category"
							titleColor={Colors.gray.medium}
							placeholder="Select store category"
							selectedVal={
								selectedGroups.map((item) => item.name).join(" ,") ? selectedGroups.map((item) => item.name).join(" ,") : "Select store category"
							}
						/>
					</View>
					<AppModal onClose={() => setVisible(false)} visible={visible} showButtons={false} animationType="slide">
						<View style={{ gap: 24 }}>
							{option.map((item, index) => (
								<Pressable
									key={index}
									onPress={() => {
										setVisible(false);
										handleStoreTypeSelect(item);
										setSelectedStoreType(item);
										// storeData("storeType", item);
									}}>
									<View
										style={{
											flexDirection: "row",
											gap: 10,
											// paddingBottom: index !== option.length - 1 ? 20 : 0,
											// borderBottomWidth: index !== option.length - 1 ? 1 : 0,
											// borderBottomColor: "#454545",
										}}>
										{item.icon && <Image source={item.icon} style={{ width: 20, height: 20 }} />}
										<Typography weight="400" size={16} color="#ECECEC">
											{item.label}
										</Typography>
									</View>
								</Pressable>
							))}
						</View>
					</AppModal>


					<View style={styles.formField}>
						<ClickDropdownSheet
							onClick={() => router.push("/(account)/SelectStoreLocations")}
							// textIcon={<LocationIcon fill="gray" fillOpacity={0.5} />}
							bgColor={Colors.background.modal}
							title="Store location"
							placeholder="Where are your stores?"
							surfixIcon={<LocationOutline stroke={Colors.white.medium2} width={20} height={20} />}
							titleColor={Colors.gray.medium}
							selectedVal={tempLocation.length > 0 ? tempLocation.join(", ") : "Where are your stores?"}
						/>
					</View>

					<View style={styles.formField}>
						{/* <FormField onPress={() => router.push("/(account)/SetStoreAddress/set-address")} editable={false} surfixText={<Pressable onPress={() => router.push("/(account)/SetStoreAddress/set-address")}><LocationIcon fill="gray" fillOpacity={0.7} height={20} width={20} color={Colors.white.medium2} className="" /></Pressable>
            } textIcon={<MapIcon fill="gray" fillOpacity={0.5} />} trigger={trigger} placeholder="Where is your store address" label=" Store address" control={control}
              name="storeAddress" /> */}
						<ClickDropdownSheet
							onClick={() => router.push("/(account)/SetStoreAddress/set-address")}
							// textIcon={<MapIcon fill="gray" fillOpacity={0.5} />}
							bgColor={Colors.background.modal}
							title="Store address"
							placeholder="Where is your store address"
							titleColor={Colors.gray.medium}
							surfixIcon={<LocationOutline stroke={Colors.white.medium2} width={20} height={20} />}
							selectedVal={temporaryAddress ? temporaryAddress : "Where is your store address"}
						/>
					</View>
					<ProfileImage showModal={showModal} handleSelect={handleSelect} setShowModal={setShowModal} />
					<SelectStoreCategories
						selectedGroups={selectedGroups}
						setSelectedGroups={setSelectedGroups}
						data={storeCategories || []}
						visible={categoryDropDown}
						title={"Select store category"}
						onClose={() => shoowCategoryDropDown(false)}
						customBtn={
							<AppButton
								isLoading={false}
								disabled={selectedGroups.length === 0}
								handlePress={() => {
									if (selectedGroups.length > 0) {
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
				</View>
				{/* </ScrollView> */}

				<CheckoutModal
					visible={false}
					leftBtnText={"Remind me later"}
					rightBtnText={"Add member"}
					img={undefined}
					title={"Invite team members"}
					descr={"Don’t run Oma’s Kitchen alone, have your team help you with calls, sales and more. Control each member’s access with permissions"}
				/>
				<View className="px-4">
					<AppButton isLoading={isPending} height={56} disabled={disable} title="Create store" handlePress={handleCreateStore} />
				</View>
			</KeyboardAwareScrollView>
			<StatusBar style="light" />
		</View>
	);
};

export default CreateStore;

const styles = StyleSheet.create({
	fixedMapContainer: {
		position: "absolute",
		top: 0,
		left: 0,
		right: 0,
		height: 287,
		zIndex: 1,
		overflow: "hidden",
	},
	mapOverlay: {
		position: "absolute",
		top: 0,
		left: 0,
		right: 0,
		bottom: 0,
		backgroundColor: "rgba(0, 0, 0, 0.5)",
		zIndex: 2,
		pointerEvents: "none",
	},
	fixedBackButton: {
		position: "absolute",
		left: 16,
		zIndex: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
	},
	imageContainer: {
		alignItems: "center",
		marginBottom: 16,
		minHeight: 287, // Match map height to prevent layout shift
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
		top: 287 - 60, // Position at bottom of map
		alignSelf: "center",
		zIndex: 5,
		alignItems: "center",
	},
	cameraIcon: {
		position: "absolute",
		right: 14,
		bottom: 14,
		backgroundColor: "#333",
		padding: 8,
		borderRadius: 50,
	},
	form: {
		flex: 1,
		padding: 16,
		marginTop: 50,
	},
	formField: {
		marginBottom: 16,
		zIndex: 999,
	},
	iconLabelContainer: {
		flexDirection: "row",
		alignItems: "center",
		marginBottom: 4,
		gap: 5,
	},
	label: {
		marginLeft: 8,
		color: "#fff",
		fontSize: 14,
	},
	input: {
		backgroundColor: "#1c1c1e",
		borderRadius: 8,
		padding: 12,
		color: "#fff",
	},
	textarea: {
		backgroundColor: "#1c1c1e",
		borderRadius: 8,
		padding: 12,
		color: "#fff",
		height: 80,
	},
	charCount: {
		color: "#777",
		fontSize: 12,
		alignSelf: "flex-end",
		marginTop: 4,
	},
	prodDesc: {
		fontSize: 16,
		fontFamily: "Nunito-SemiBold",
	},
});

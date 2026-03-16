import AppButton from "@/components/buttons/AppButton";
import FormField from "@/components/formatting/FormField";
import TextDescription from "@/components/ui/TextDescription";
import TopHeader from "@/components/ui/TopHeader";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import Typography from "@/components/formatting/Typography";
import Icons from "@/constants/Icons";
import { ImageAsset } from "@/helpers/types/store/store.types";
import showToast from "@/helpers/utils/showToast";
import AppPicker, { PickerOption } from "@/components/ui/AppPicker";
import { globalProfileImage } from "@/hooks/useImage";
import { setState } from "@/redux/reducers/storeSlice";
import { RootState } from "@/redux/store";
import { FontAwesome6 } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, TouchableOpacity, View } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { getObject, setObject } from "@/helpers/utils/appmmkvStorage";

const packageStatus = [
	{
		label: "Available",
		value: "available",
	},
	{
		label: "Unavailable",
		value: "unavailable",
	},
];

interface PackageFormData {
	name: string;
	description?: string;
	price: string;
	status: string;
}

const AddPackage = () => {
	// const dispatch = useDispatch();
	// const storeInfo = useSelector((state: RootState) => state.user.storeInfo);

	const [packages, setPackages] = useState<any[]>([]);
	const [packageImage, setPackageImage] = useState<ImageAsset | null>(null);
	const [selectedStatus, setSelectedStatus] = useState<PickerOption | null>(null);

	const defaultFormValues = useMemo(
		() => ({
			name: "",
			description: "",
			price: "",
		}),
		[]
	);

	const { control, handleSubmit, reset, watch } = useForm<PackageFormData>({
		defaultValues: defaultFormValues,
	});

	// Load existing packages from storage
	useEffect(() => {
		const storedPackages = getObject("servicePackages");
		if (storedPackages && Array.isArray(storedPackages)) {
			setPackages(storedPackages);
		}
	}, []);

	const formValues = watch();

	const disable = !formValues.name || !formValues.price || !selectedStatus || !packageImage;

	const handleSelectImage = async (mode: "gallery" | "camera") => {
		try {
			const result = await globalProfileImage(mode);
			if (!result?.canceled && result?.assets && result.assets.length > 0) {
				const newImg = result.assets[0] as ImageAsset;
				setPackageImage(newImg);
			}
		} catch (err: Error | any) {
			showToast("error", err.message);
		}
	};

	const onSubmit = (formData: PackageFormData) => {
		try {
			if (!formData.name?.trim()) {
				showToast("error", "Package name is required");
				return;
			}

			if (!formData.price || Number(formData.price) <= 0) {
				showToast("error", "Please enter a valid package price");
				return;
			}

			if (!selectedStatus?.value) {
				showToast("error", "Please select a package status");
				return;
			}

			if (!packageImage) {
				showToast("error", "Please add a package image");
				return;
			}

			const newPackage = {
				id: Date.now().toString(),
				name: formData.name.trim(),
				description: formData.description?.trim() || "",
				price: Number(formData.price),
				status: selectedStatus.value, // "available" or "unavailable"
				image: packageImage.uri,
				// Store the ImageAsset reference for later use when uploading
				imageAsset: packageImage,
			};

			const updatedPackages = [...packages, newPackage];
			setPackages(updatedPackages);
			setObject("servicePackages", updatedPackages);

			// Reset form
			reset();
			setPackageImage(null);
			setSelectedStatus(null);

			showToast("success", "Package added successfully");
		} catch (error: any) {
			console.error("Error adding package:", error);
			showToast("error", error.message || "Failed to add package. Please try again.");
		}
	};

	const handleRemovePackage = (packageId: string) => {
		const updatedPackages = packages.filter((pkg) => pkg.id !== packageId);
		setPackages(updatedPackages);
		setObject("servicePackages", updatedPackages);
		showToast("success", "Package removed");
	};

	const handleNext = () => {
		if (packages.length === 0) {
			showToast("error", "Please add at least one package");
			return;
		}
		// Return to Add Service page
		router.back();
	};

	const handleSaveAndNext = () => {
	
		handleSubmit(onSubmit)();
		setTimeout(() => {
			router.back();
		}, 300);
	};

	return (
		<Wrapper>
			<TopHeader title="Add package" routeTo={() => router.back()} otherStyle={{ paddingHorizontal: 0 }} />
			<KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
				<ScrollView
					showsVerticalScrollIndicator={false}
					contentContainerStyle={{ flexGrow: 1, paddingBottom: 50 }}
					keyboardShouldPersistTaps="handled">
					<View className="gap-y-8">
						<FormField name="name" label="Package name" control={control} placeholder="Enter package name" />
						<TextDescription
							marginTop="0"
							title="Package description (Optional)"
							maxChar={250}
							placeHolder="Describe package"
							name="description"
							control={control}
						/>
						<FormField
							control={control}
							name="price"
							keyboardType="numeric"
							placeholder="0.00"
							label="Package price"
							prefixText={
								<Typography size={16} weight="600" color={Colors.white.light}>
									₦
								</Typography>
							}
						/>
						<AppPicker
							placeholder="Select package status"
							bgStyle={Colors.background.modal}
							label="Package status"
							placeholderColor="rgba(236, 236, 236, .2)"
							options={packageStatus || ""}
							selectedValue={selectedStatus}
							onValueChange={setSelectedStatus}
						/>
						<View>
							<Typography color={Colors.gray.medium2} size={16} weight="500">
								Add an image
							</Typography>
							<Pressable
								onPress={() => handleSelectImage("gallery")}
								className="h-32 w-32 border-dotted border-gray-400 border rounded-xl my-2 flex-row justify-center items-center">
								{packageImage ? (
									<Image source={{ uri: packageImage.uri }} style={{ width: "100%", height: "100%", borderRadius: 12 }} />
								) : (
									<Image source={Icons.image} className="w-5 h-5" />
								)}
							</Pressable>
							<Typography size={12} weight="600" color={"#DC6803"} style={{ marginTop: 6, marginBottom: 5 }}>
								Png, Jpg format • Max. 5MB
							</Typography>
						</View>

						{packages.length > 0 && (
							<View style={{ marginTop: 20 }}>
								<Typography size={18} weight="600" color={Colors.white.light} style={{ marginBottom: 16 }}>
									Added Packages ({packages.length})
								</Typography>
								{packages.map((pkg: any) => (
									<View
										key={pkg.id}
										style={{
											backgroundColor: Colors.background.modal,
											borderRadius: 12,
											padding: 16,
											marginBottom: 12,
											flexDirection: "row",
											alignItems: "center",
										}}>
										{pkg.image && <Image source={{ uri: pkg.image }} style={{ width: 50, height: 50, borderRadius: 25, marginRight: 12 }} />}
										<View style={{ flex: 1 }}>
											<Typography size={16} weight="600" color={Colors.white.light}>
												{pkg.name}
											</Typography>
											{pkg.description && (
												<Typography size={12} weight="400" color={Colors.gray.medium} style={{ marginTop: 4 }}>
													{pkg.description}
												</Typography>
											)}
											<Typography size={14} weight="600" color={Colors.white.medium} style={{ marginTop: 4 }}>
												₦ {Number(pkg.price || 0).toLocaleString()}
											</Typography>
										</View>
										<TouchableOpacity onPress={() => handleRemovePackage(pkg.id)}>
											<FontAwesome6 name="trash" size={18} color={Colors.white.light} />
										</TouchableOpacity>
									</View>
								))}
							</View>
						)}
					</View>
				</ScrollView>

				<TouchableOpacity
					onPress={() => {
						// Add another package - reset form but keep existing packages
						reset();
						setPackageImage(null);
						setSelectedStatus(null);
					}}
					className="flex-row items-center mb-3 mt-2 px-3">
					<FontAwesome6 name="add" size={20} color="#006C60" />
					<Typography size={16} weight="600" color="#006C60" style={{ marginLeft: 6 }}>
						Add another package
					</Typography>
				</TouchableOpacity>

				<View className="h-[76px] flex-row justify-between items-center px-3">
					<AppButton
						variant="secondary"
						disabled={disable}
						title="Add package"
						height={56}
						style={{ width: "100%" }}
						handlePress={handleSubmit(onSubmit)}
					/>
				</View>

				{!disable && (
					<View className="px-3 pb-3">
						<AppButton title="Save and next" height={56} style={{ width: "100%" }} handlePress={handleSaveAndNext} />
					</View>
				)}

				{packages.length > 0 && disable && (
					<View className="px-3 pb-3">
						<AppButton title="Next" height={56} style={{ width: "100%" }} handlePress={handleNext} />
					</View>
				)}
			</KeyboardAvoidingView>
		</Wrapper>
	);
};

export default AddPackage;

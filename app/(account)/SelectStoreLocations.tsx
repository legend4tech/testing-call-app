import AppButton from "@/components/buttons/AppButton";
import Typography from "@/components/formatting/Typography";
import GradientText from "@/components/ui/GradientText";
import TopHeader from "@/components/ui/TopHeader";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import Icons from "@/constants/Icons";
import { handleError } from "@/helpers/utils/request";
import showToast from "@/helpers/utils/showToast";
import { getObject, setObject } from "@/helpers/utils/appmmkvStorage";
import { getData, storeData } from "@/helpers/utils/storage";
import { useStore } from "@/hooks/store/useStore";
import { RootState } from "@/redux/store";
import AntDesign from "@expo/vector-icons/AntDesign";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { FlatList, Image, Pressable, View } from "react-native";
import { useSelector } from "react-redux";

export interface StoreLocation {
	state: string;
	city: string;
	fullLocation: string; // Format: "City, State"
}

const SelectStoreLocations = () => {
	const router = useRouter();
	const { action } = useLocalSearchParams<{ action?: string }>();
	const storeInfo = useSelector((state: RootState) => state.user.storeInfo);
	const { updateStore, isUpdating } = useStore();
	const [selectedLocations, setSelectedLocations] = useState<StoreLocation[]>([]);
	const [isInitialLoad, setIsInitialLoad] = useState(true);
	const isEditMode = action === "edit-location";

	// Load existing locations on mount
	useEffect(() => {
		const loadExistingLocations = async () => {
			try {
				// If in edit mode, load from storeInfo
				if (isEditMode && storeInfo?.location) {
					const storeLocations = Array.isArray(storeInfo.location)
						? storeInfo.location
						: typeof storeInfo.location === "string"
							? [storeInfo.location]
							: [];

					if (storeLocations.length > 0) {
						// Convert string array to StoreLocation array
						const convertedLocations = storeLocations.map((loc) => {
							const parts = loc.split(", ");
							if (parts.length >= 2) {
								return {
									state: parts[parts.length - 1],
									city: parts.slice(0, -1).join(", "),
									fullLocation: loc,
								};
							}
							return {
								state: "",
								city: loc,
								fullLocation: loc,
							};
						});
						setSelectedLocations(convertedLocations);
					}
				} else {
					// For create mode, try to load existing locations from storeLocations
					const savedLocations = await getObject<StoreLocation[]>("storeLocations");
					if (savedLocations && Array.isArray(savedLocations) && savedLocations.length > 0) {
						setSelectedLocations(savedLocations);
					} else {
						// If not found, try to load from tempLocation (legacy format)
						const tempLocations = await getData<string[]>("tempLocation");
						if (tempLocations && Array.isArray(tempLocations) && tempLocations.length > 0) {
							// Convert string array to StoreLocation array
							const convertedLocations = tempLocations.map((loc) => {
								const parts = loc.split(", ");
								if (parts.length >= 2) {
									return {
										state: parts[parts.length - 1],
										city: parts.slice(0, -1).join(", "),
										fullLocation: loc,
									};
								}
								return {
									state: "",
									city: loc,
									fullLocation: loc,
								};
							});
							setSelectedLocations(convertedLocations);
						}
					}
				}
			} catch (error) {
				console.error("Error loading existing locations:", error);
			} finally {
				setIsInitialLoad(false);
			}
		};

		loadExistingLocations();
	}, [isEditMode, storeInfo?.location]);

	// Handle new location selection when coming back from StateCity
	useFocusEffect(
		useCallback(() => {
			if (isInitialLoad) return;

			// Check if we're coming back from StateCity selection
			const stateCityData = getObject<{ state: string; city: string }>("selectedStateCity");
			if (stateCityData && stateCityData.state && stateCityData.city) {
				const fullLocation = `${stateCityData.city}, ${stateCityData.state}`;
				const newLocation: StoreLocation = {
					state: stateCityData.state,
					city: stateCityData.city,
					fullLocation,
				};

				// Add the new location if it doesn't already exist
				setSelectedLocations((prev) => {
					const exists = prev.some(
						(loc) => loc.state === newLocation.state && loc.city === newLocation.city
					);

					if (!exists) {
						return [...prev, newLocation];
					}
					return prev;
				});

				// Clear the selectedStateCity to prevent re-adding on next focus
				setObject("selectedStateCity", { state: "", city: "" });
			}
		}, [isInitialLoad])
	);

	const handleAddLocation = () => {
		router.push({
			pathname: "/StateCity",
			params: {
				country: "Nigeria",
			},
		});
	};

	const handleRemoveLocation = (index: number) => {
		setSelectedLocations((prev) => prev.filter((_, i) => i !== index));
	};

	const handleSave = async () => {
		if (selectedLocations.length === 0) {
			return;
		}

		// Format locations as array of strings (City, State format)
		const locationStrings = selectedLocations.map((loc) => loc.fullLocation);

		if (isEditMode) {
			// Update store location
			if (!storeInfo?.id) {
				showToast("error", "Store ID not found");
				return;
			}

			await updateStore(
				{
					id: storeInfo.id,
					data: { location: locationStrings },
				},
				{
					onSuccess: () => {
						showToast("success", "Location updated successfully");
						router.back();
					},
					onError: (error) => {
						handleError(error);
						showToast("error", "Failed to update location");
					},
				}
			);
		} else {
			// Save to storage for create mode
			storeData("tempLocation", locationStrings);
			storeData("storeLocations", selectedLocations);

			// Navigate back
			router.back();
		}
	};

	const renderLocationItem = ({ item, index }: { item: StoreLocation; index: number }) => (
		<View className="w-full mb-5 p-4 bg-[#292929] rounded-[200px] flex flex-row items-center justify-between">
			<Typography color="#ECECEC" size={16} weight="500">
				{item.fullLocation}
			</Typography>
			<View className="flex-row items-center gap-x-3">
				<Image source={Icons.countryLocation} style={{ width: 20, height: 20 }} resizeMode="contain" />
				<Pressable onPress={() => handleRemoveLocation(index)}>
					<AntDesign name="close-circle" size={20} color={Colors.gray.medium} />
				</Pressable>
			</View>
		</View>
	);

	return (
		<Wrapper>
			<View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 4 }}>
				<TopHeader title="Store Locations" otherStyle={{ paddingHorizontal: 0 }} />
				<AppButton
					handlePress={handleSave}
					disabled={selectedLocations.length === 0}
					isLoading={isUpdating}
					height={48}
					title={isEditMode ? "Update" : "Save"}
					style={{ width: 150 }}
				/>
			</View>

			<View style={{ marginTop: 20 }}>
				<FlatList
					data={selectedLocations}
					keyExtractor={(item, index) => `${item.state}-${item.city}-${index}`}
					renderItem={renderLocationItem}
					ListEmptyComponent={
						<View style={{ alignItems: "center", marginTop: 40 }}>
							<Typography color={Colors.gray.medium} size={16} weight="400">
								No locations selected yet
							</Typography>
						</View>
					}
				/>

				{selectedLocations.length > 0 && (
					<Pressable
						style={{ flexDirection: "row", alignItems: "center", marginTop: 20 }}
						onPress={handleAddLocation}>
						<AntDesign name="plus" size={20} color={Colors.primary.blue} />
						<GradientText
							text="Add another location"
							colors={["#1288FC", "#0B5297"]}
							containerStyle={{ marginLeft: 8 }}
						/>
					</Pressable>
				)}

				{selectedLocations.length === 0 && (
					<Pressable
						style={{ flexDirection: "row", alignItems: "center", marginTop: 20 }}
						onPress={handleAddLocation}>
						<AntDesign name="plus" size={20} color={Colors.primary.blue} />
						<GradientText text="Add location" colors={["#1288FC", "#0B5297"]} containerStyle={{ marginLeft: 8 }} />
					</Pressable>
				)}
			</View>
		</Wrapper>
	);
};

export default SelectStoreLocations;


import AppButton from "@/components/buttons/AppButton";
import Typography from "@/components/formatting/Typography";
import { LocationOutline } from "@/components/icons/LocationOutline";
import GradientText from "@/components/ui/GradientText";
import TopHeader from "@/components/ui/TopHeader";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import Icons from "@/constants/Icons";
import showToast from "@/helpers/utils/showToast";
import { storeData } from "@/helpers/utils/storage";
import { useStore } from "@/hooks/store/useStore";
import { RootState } from "@/redux/store";
import AntDesign from "@expo/vector-icons/AntDesign";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { debounce } from "lodash";
import React, { useCallback, useState } from "react";
import { ActivityIndicator, FlatList, Image, Keyboard, KeyboardAvoidingView, Platform, Pressable, StyleSheet, TextInput, TouchableWithoutFeedback, View } from "react-native";
import { useSelector } from "react-redux";

export interface Prediction {
	name: string;
	description: string;
}

const SetLocation = () => {
	const router = useRouter();
	const [isEditing, setIsEditing] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const [isLoadingCities, setIsLoadingCities] = useState(false);
	const [allLocations, setAllLocations] = useState<string[]>([]);
	const { action, id } = useLocalSearchParams();
	const storeInfo = useSelector((state: RootState) => state.user.storeInfo);
	const { updateStore, isUpdating } = useStore()

	const [isOpen, setIsOpen] = useState(true);
	const [searchTerm, setSearchTerm] = useState("");
	const [predictions, setPredictions] = useState<Prediction[]>([]);
	//   const { data } = getStoreById(id as string);
	//   const { updateStore } = useStore();

	// 	useEffect(() => {
	// 		if (action === "set-location") {
	// 			setIsEditing(false);
	// 		} else if (action === "edit-location" && storeInfo) {
	// 			setIsEditing(true);
	// 			setAllLocations([...storeInfo?.location.split(", ")]);
	// 		}
	// 	}, [action, data, storeInfo]);
	//   useEffect(() => {
	//     if(data?.success && data.data){
	//       setStoreInfo(data.data)
	//     }
	//   }, [data])



	const addLocation = (location: string) => {
		if (!allLocations.includes(location)) {
			setAllLocations([...allLocations, location]);
		}
		setIsOpen(false);
		setSearchTerm("");
		setPredictions([]);
	};

	const getPlacePredictions = async (input: string) => {
		if (!input) {
			setPredictions([]);
			return;
		}
		const key = process.env.EXPO_PUBLIC_MAP_KEY;
		try {
			setIsLoadingCities(true)
			const response = await fetch(`https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${input}&key=${key}`);
			const data = await response.json();

			if (data.predictions) {
				const formattedPredictions = data.predictions.map((prediction: any) => ({
					name: prediction.structured_formatting.main_text,
					description: prediction.description,
				}));
				setPredictions(formattedPredictions);
			}
		} catch (error) {
			console.error("Error fetching predictions:", error);
			setPredictions([]);
		} finally {
			setIsLoadingCities(false)
		}
	};
	
	const debouncedFetchAddress = useCallback(debounce(getPlacePredictions, 1000), []);

	const handleAddress = async () => {
		// try {
		// 	setIsLoading(true);
		// 	if (!isEditing) {
		// 		dispatch(setState({ key: "temporaryLocations", value: allLocations }));
		// 		router.back();
		// 	} else if (isEditing && storeInfo) {
		// 		if (arraysEqual(allLocations, storeInfo?.location.split(", "))) {
		// 			return router.back();
		// 		}
		// updateStore({
		//   id: id as string,
		//   data: {location: allLocations.join(", ")}
		// }, {
		//   onSuccess: (data) => {
		//     showToast("success", "Location updated successfully");
		//     router.back();
		//   }
		// })
		// 	}
		// } catch (err: Error | any) {
		// 	console.log(err);
		// } finally {
		// 	setIsLoading(false);
		// }

		if (action === "edit-location") {
			await updateStore(
				{
					id: storeInfo?.id || (id as string),
					data: { location: allLocations },
				},
				{
					onSuccess: () => {
						showToast("success", "Location updated successfully");
						router.back();
					},
					onError: (error) => {
						showToast("error", "Failed to update location");
					},
				}
			);
		} else {
			await storeData("tempLocation", allLocations);
			router.back();
		}




	};
	return (
		<TouchableWithoutFeedback onPress={() => { Keyboard.dismiss() }} accessible={false}>



			<KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
				<Wrapper>
					<View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 4 }}>
						<TopHeader title="Locations" otherStyle={{ paddingHorizontal: 0 }} />
						<AppButton
							handlePress={handleAddress}
							disabled={allLocations.length === 0 || isLoading || isUpdating}
							isLoading={isLoading || isUpdating}
							height={48}
							title={isEditing ? "Update" : "Save"}
							style={{ width: 150 }}
						/>
					</View>

					<View style={{ marginTop: 40 }}>
						<FlatList
							data={allLocations}
							keyExtractor={(item, index) => item}
							renderItem={({ item }) => (
								<View className="w-full mb-5 p-4 bg-[#292929] rounded-[200px] flex flex-row items-center justify-between">
									<Typography color="#ECECEC" size={16} weight="500">
										{item}
									</Typography>
									<Image source={Icons.countryLocation} style={{ width: 20, height: 20 }} resizeMode="contain" />
								</View>
							)}
						/>

						{isOpen && (
							<View style={{ marginBottom: 20 }}>
								<View className="w-full bg-[#141414] px-4 rounded-[200px] focus:border focus:border-secondary flex flex-row items-center">
									<TextInput
										className="flex-1 text-white font-psemibold text-base"
										value={searchTerm}
										style={styles.prodDesc}
										
										placeholder="Enter your location"
										placeholderTextColor={"rgba(236, 236, 236, .2)"}
										onChangeText={(text: string) => {
											setSearchTerm(text);
											debouncedFetchAddress(text);
										}}
									/>
									<View style={{ flexDirection: "row", alignItems: "center", gap: 2 }}>
										{searchTerm && (
											<MaterialIcons
												name="highlight-remove"
												size={20}
												color="#D92D20"
												onPress={() => {
													setSearchTerm("");
													setPredictions([]);
												}}
											/>
										)}
										<LocationOutline />
									</View>
								</View>
							</View>
						)}

						{allLocations.length>0&&<Pressable style={{ flexDirection: "row", alignItems: "center", marginTop: 20 }} onPress={() => setIsOpen(true)}>
							<AntDesign name="plus" size={20} color={Colors.primary.blue} />
							<GradientText text="Add another city" colors={["#1288FC", "#0B5297"]} containerStyle={{ marginLeft: 8 }} />
						</Pressable>}
						{isLoadingCities && <ActivityIndicator size="large" style={{ marginTop: 7 }} />}
						<View style={{ marginTop: 40, gap: 20 }}>
							{predictions.map((location: Prediction, index: number) => (
								<Pressable onPress={() => addLocation(location.name)} key={location.name + index}>
									<Typography color="#ECECEC" size={16} weight="500">
										{location.name}
									</Typography>
									<Typography size={14} weight="400" color="#BFBFBF">
										{location.description}
									</Typography>
								</Pressable>
							))}
						</View>
					</View>
				</Wrapper>
			</KeyboardAvoidingView>
		</TouchableWithoutFeedback>
	);
};
export default SetLocation;
const styles = StyleSheet.create({
	prodDesc: {
		fontSize: 16,
		height:56,
		fontFamily: "Nunito-SemiBold",
	},
});

import LocationIcon from "@/assets/svgs/location.svg";
import AppButton from "@/components/buttons/AppButton";
import Typography from "@/components/formatting/Typography";
import AppInput from "@/components/ui/AppInput";
import MapScreen from "@/components/ui/MapScreen";
import TopHeader from "@/components/ui/TopHeader";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import showToast from "@/helpers/utils/showToast";
import { storeData } from "@/helpers/utils/storage";
import { debounce } from "@/helpers/utils/utils";
import { useStore } from "@/hooks/store/useStore";
import { RootState } from "@/redux/store";
import { useFocusEffect } from '@react-navigation/native';
import * as Location from "expo-location";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";
import { useSelector } from "react-redux";
import { Prediction } from "../SetLocation/[action]";

const SetStoreAddress = () => {
  const router = useRouter();
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const { action } = useLocalSearchParams();
  	const storeInfo = useSelector((state: RootState) => state.user.storeInfo);
	const { updateStore, isUpdating } = useStore()

  const [isLoadingCities, setIsLoadingAdress] = useState(false);
  const [predictions, setPredictions] = useState([]);
  const [address, setAddress] = useState("");
  const [isLoading, ] = useState(false);

  const getPlacePredictions = async (input: string) => {
    if (!input) {
      setPredictions([]);
      return;
    }
    const key = process.env.EXPO_PUBLIC_MAP_KEY;
    try {
      setIsLoadingAdress(true)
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
      setIsLoadingAdress(false)
    }
  };
  // 🟢 This useEffect is run only once on screen mount
  // to get the user's initial location and reverse geocode
  // to set the initial address field value.
  useFocusEffect(
    useCallback(() => {
      const getUserLocation = async () => {
        try {
          const { status } = await Location.requestForegroundPermissionsAsync();
          if (status !== "granted") {
            console.log("Permission to access location was denied");
            return;
          }
          const location = await Location.getCurrentPositionAsync({});
          setLatitude(location.coords.latitude);
          setLongitude(location.coords.longitude);

          // Perform reverse geocode to get and set the initial address
          const fetchedAddress = await Location.reverseGeocodeAsync({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude
          });

          if (fetchedAddress.length > 0) {
            const formattedAddress = `${fetchedAddress[0].name || ''}, ${fetchedAddress[0].city || ''}, ${fetchedAddress[0].region || ''}`;
            setAddress(formattedAddress);
          }
        } catch (error) {
          console.error("Error getting location:", error);
        }
      };
      getUserLocation();
    }, [])
  );

  // 🟢 Debounced function to convert typed address to coordinates
  const fetchCoordinates = useMemo(
    () => debounce(async (text: string) => {
      try {
        if (!text) return;
        
        const coords = await Location.geocodeAsync(text);
        if (coords.length > 0) {
          setLatitude(coords[0].latitude);
          setLongitude(coords[0].longitude);
        }
      } catch (err: any) {
        console.error("Error during geocoding:", err);
        showToast("error", err.message);
      }
    }, 1500),
    []
  );
  const debouncedGetPlacePredictions = useMemo(
    () => debounce(getPlacePredictions, 1500),
    []
  );
  const handleAddressChange = (text: string) => {
    // This is the only place the address state is updated
    setAddress(text);
    fetchCoordinates(text);
    debouncedGetPlacePredictions(text)
  };

  // const handleAddress = async () => {
  //   try {
  //     if (latitude !== null && longitude !== null) {
  //       await storeData("storeLongitude", longitude);
  //       await storeData("storeLatitude", latitude);
  //     }
  //     await storeData("temporaryAddress", address);
  //     router.back();


  //   }  else if(action===" edit-address"){
  //     await updateStore(
	// 			{
	// 				id: storeInfo?.id ,
	// 				data: { longitude: longitude as number,latitude:latitude as number,address:address },
	// 			},
	// 			{
	// 				onSuccess: () => {
	// 					showToast("success", "Location updated successfully");
	// 					router.back();
	// 				},
	// 				onError: (error) => {
	// 					showToast("error", "Failed to update location");
	// 				},
	// 			}
	// 		);
    
  //   } catch (err) {
  //     console.error("Error during storing data:", err);
  //   }

  
  // };
const handleAddress = async () => {
  // Use a single try...catch block to wrap ALL logic
  try {
    
    if (action === "edit-address") {
      // 1. Logic for editing an existing address
      await updateStore(
        {
          id: storeInfo?.id,
          data: { longitude: longitude as number, latitude: latitude as number, address: address },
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
      // 2. Default logic for storing a new/temporary address
      if (latitude !== null && longitude !== null) {
        await storeData("storeLongitude", longitude);
        await storeData("storeLatitude", latitude);
      }
      await storeData("temporaryAddress", address);
      router.back();
    }
  
  // 3. Catch any error from EITHER action
  } catch (err:any) {
    console.error("Error during address handling:", err);
    showToast("error",err)
    // Optional: show a generic error to the user if the specific onError didn't run
    // showToast("error", "An unexpected error occurred."); 
  }
};


  const addLocation = (locationName: string) => {
    setAddress(locationName);
    setPredictions([]); 
  };
  if (action === "viewMap") {
    return (
      <View style={{ flex: 1 }}>
        <View className="absolute z-30 top-14 left-2">

          <TopHeader />
        </View>
        <MapScreen
          latitude={latitude}
          longitude={longitude}
        />
      </View>
    );
  }
  return (
    <Wrapper useBottomSafeArea={false} paddingH={0}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 4,paddingHorizontal:16 }}>
        <TopHeader title="Store address" otherStyle={{ paddingHorizontal: 0 }} />
        <AppButton
          isLoading={isLoading||isUpdating}
          disabled={address === "" || isLoading ||isUpdating}
          title={action ==="edit-address"? "Edit" : "Save"}
          handlePress={handleAddress}
          height={48}
          style={{ width: 150 }}
        />
      </View>


        <View style={[styles.formField,{paddingHorizontal:16 }]}>
          <AppInput
            icon={<LocationIcon/>}
            placeholder="Type an address"
            title="Where is your store address"
            handleChangeText={handleAddressChange}
            value={address}
          />
          {isLoadingCities && <ActivityIndicator size="large" color={Colors.gray.medium2} />}
          {predictions.length > 0 && <View style={{ marginTop: 40, gap: 20 }}>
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
          </View>}
          <Typography size={18} color={Colors.white.dark}>
            Drag map to move the pin to your store location
          </Typography>
          <Typography size={18} color="#DC6803">
            Setting location on map lets users find directions to your store easily.
          </Typography>
        </View>

        <View className="flex-1">
          <MapScreen
            latitude={latitude}
            longitude={longitude}
          />
        </View>
    </Wrapper>


  );
};

export default SetStoreAddress;

const styles = StyleSheet.create({
  formField: {
    marginVertical: 24,
    gap: 12,
  },
  iconLabelContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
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
});
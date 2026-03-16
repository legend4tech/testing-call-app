import LiveLocationSheet from "@/components/bottomsheet/LiveLocationSheet";
import BackButton from "@/components/buttons/BackButton";
import Typography from "@/components/formatting/Typography";
import { GasStationIcon } from "@/components/icons/GasStationIcon";
import { LocationFill } from "@/components/icons/LocationFill";
import { Logistic } from "@/components/icons/Logistic";
import { SchoolIcon } from "@/components/icons/SchoolIcon";
import { StoreIcon } from "@/components/icons/StoreIcon";
import VendorStoreMap, {
  VendorStoreMapRef,
} from "@/components/screen-components/VendorStoreMap";
import { BottomSheetModal } from "@/components/ui/CustomBottomSheet";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import { stopLocationSharing as stopLocationSharingApi } from "@/helpers/utils/chatApi";
import EventBus from "@/helpers/utils/eventBus";
import useGetNearbyPlaces from "@/hooks/useGetNearbyPlaces";
import { RootState } from "@/redux/store";
import { MaterialIcons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { Image } from "expo-image";
import * as Location from "expo-location";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  Easing,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { useSelector } from "react-redux";

const LiveLocation = () => {
  const [showLiveLocationSheet, setShowLiveLocationSheet] =
    React.useState(false);
  const [showLiveLocationPreviewSheet, setShowLiveLocationPreviewSheet] =
    React.useState(true);
  // Separate state to track if modal should be reduced (30%) or full (70%)
  const [isModalReduced, setIsModalReduced] = React.useState(false);
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const bottomSheetRef = useRef<any>(null);
  const mapRef = useRef<VendorStoreMapRef>(null);

  // Animation refs for smooth closing
  const slideAnim = useRef(new Animated.Value(0)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const [isClosing, setIsClosing] = useState(false);
  const { data } = useLocalSearchParams<{ data: string }>();
  const userData = data ? JSON.parse(data as string) : null;
  const {
    latitude: reduxLatitude,
    longitude: reduxLongitude,
    userInfo,
  } = useSelector((state: RootState) => state.user);

  // Extract sender's location if viewing a shared location
  const [senderLocationState, setSenderLocationState] = useState<{
    latitude: number;
    longitude: number;
    session_id?: string;
    status?: string;
    is_active?: boolean;
    expires_at?: string;
    comment?: string | null;
  } | null>(userData?.location || null);
  const isViewingSharedLocation = userData?.isViewingSharedLocation === true;
  const isCurrentUser = userData?.isCurrentUser === true;
  const messageId = userData?.messageId;
  const userName = userData?.userName || userData?.name || "User";
  const userAvatar = userData?.userAvatar || userData?.profile_image_url;

  // Listen for location updates if viewing a shared location
  useEffect(() => {
    if (!isViewingSharedLocation || !senderLocationState?.session_id) {
      return;
    }

    const handleLocationUpdate = (data: any) => {
      if (
        data?.session_id === senderLocationState.session_id &&
        data?.latitude &&
        data?.longitude
      ) {
        console.log(
          "📍 [LiveLocation] Received location update for shared location:",
          {
            session_id: data.session_id,
            latitude: data.latitude,
            longitude: data.longitude,
          }
        );
        setSenderLocationState((prev) => {
          if (prev && prev.session_id === data.session_id) {
            return {
              ...prev,
              latitude: data.latitude,
              longitude: data.longitude,
            };
          }
          return prev;
        });
      }
    };

    EventBus.on("location_update_received", handleLocationUpdate);
    return () => {
      EventBus.off("location_update_received", handleLocationUpdate);
    };
  }, [isViewingSharedLocation, senderLocationState?.session_id]);

  // Determine which location to use:
  // - If viewing someone else's shared location, use sender's location
  // - Otherwise, use current user's location
  const mapLocation = useMemo(() => {
    if (
      isViewingSharedLocation &&
      senderLocationState?.latitude &&
      senderLocationState?.longitude
    ) {
      console.log(
        "📍 [LiveLocation] Using SENDER location (viewing shared location):",
        {
          latitude: senderLocationState.latitude,
          longitude: senderLocationState.longitude,
          session_id: senderLocationState.session_id,
          status: senderLocationState.status,
          is_active: senderLocationState.is_active,
        }
      );
      return {
        latitude: senderLocationState.latitude,
        longitude: senderLocationState.longitude,
      };
    } else {
      // Use current user's location
      const lat = userLocation?.latitude || reduxLatitude || null;
      const lng = userLocation?.longitude || reduxLongitude || null;
      console.log("📍 [LiveLocation] Using CURRENT USER location:", {
        latitude: lat,
        longitude: lng,
        source: userLocation
          ? "userLocation state"
          : reduxLatitude
            ? "Redux"
            : "null",
        isViewingSharedLocation,
        hasSenderLocation: !!senderLocationState,
      });
      return lat && lng ? { latitude: lat, longitude: lng } : null;
    }
  }, [
    isViewingSharedLocation,
    senderLocationState,
    userLocation,
    reduxLatitude,
    reduxLongitude,
  ]);

  // Get nearby places using Google Places API - use the map location
  const currentLat = mapLocation?.latitude || null;
  const currentLng = mapLocation?.longitude || null;
  const {
    data: nearbyPlaces,
    isPending: isLoadingPlaces,
    error: placesError,
  } = useGetNearbyPlaces({
    lat: currentLat,
    lng: currentLng,
    radius: 2000, // 2km radius
  });

  // Log the response
  useEffect(() => {
    if (nearbyPlaces) {
      console.log("📍 Nearby Places Data:", {
        count: nearbyPlaces.length,
        places: nearbyPlaces,
        userLocation: { lat: currentLat, lng: currentLng },
      });
    }
    if (placesError) {
      console.error("❌ Error fetching nearby places:", placesError);
    }
  }, [nearbyPlaces, placesError, currentLat, currentLng]);

  // Transform nearby places to match locationOptions format
  const locationOptions = useMemo(() => {
    const defaultOption = {
      id: "1",
      label: "Send my current location",
      desc: "Accuracy up to 3meters",
      icon: (
        <View className="h-11 w-11 bg-[#A0CFFE] rounded-full flex-row justify-center items-center">
          <LocationFill fill={"#0B5297"} />
        </View>
      ),
      action: "current_location" as const,
    };

    if (!nearbyPlaces || nearbyPlaces.length === 0) {
      return [defaultOption];
    }

    // Map Google Places results to locationOptions format
    const placeOptions = nearbyPlaces.slice(0, 10).map((place, index) => {
      // Determine icon based on place type
      let iconComponent;
      const types = place.types || [];

      if (
        types.some(
          (t: string) => t.includes("gas_station") || t.includes("fuel")
        )
      ) {
        iconComponent = <GasStationIcon color={"#DADADA"} />;
      } else if (
        types.some(
          (t: string) =>
            t.includes("school") ||
            t.includes("university") ||
            t.includes("education")
        )
      ) {
        iconComponent = <SchoolIcon color={"#DADADA"} />;
      } else if (
        types.some(
          (t: string) =>
            t.includes("store") ||
            t.includes("shopping_mall") ||
            t.includes("supermarket")
        )
      ) {
        iconComponent = <StoreIcon color="#DADADA" />;
      } else if (
        types.some(
          (t: string) =>
            t.includes("restaurant") || t.includes("food") || t.includes("cafe")
        )
      ) {
        iconComponent = <Logistic color={"#DADADA"} />;
      } else {
        // Default icon
        iconComponent = <LocationFill fill={"#DADADA"} />;
      }

      return {
        id: `place-${place.place_id}`,
        label: place.name,
        desc: place.vicinity || "",
        icon: iconComponent,
        action: "place" as const,
        placeData: place, // Store full place data for later use
      };
    });

    return [defaultOption, ...placeOptions];
  }, [nearbyPlaces]);

  // Get user location on mount if permission already granted
  useEffect(() => {
    const getLocationIfPermitted = async () => {
      try {
        const { status } = await Location.getForegroundPermissionsAsync();
        if (status === "granted") {
          // Permission already granted, get location
          const location = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          });
          setUserLocation({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          });
        } else if (reduxLatitude && reduxLongitude) {
          // Use Redux location if available
          setUserLocation({
            latitude: reduxLatitude,
            longitude: reduxLongitude,
          });
        }
      } catch (error) {
        console.error("❌ Error getting location:", error);
        // Fallback to Redux location if available
        if (reduxLatitude && reduxLongitude) {
          setUserLocation({
            latitude: reduxLatitude,
            longitude: reduxLongitude,
          });
        }
      }
    };

    getLocationIfPermitted();
  }, [reduxLatitude, reduxLongitude]);

  // Handle stop location sharing
  const handleStopLocationSharing = async () => {
    if (!senderLocationState?.session_id) {
      Alert.alert(
        "Error",
        "Cannot stop location sharing: session ID not found"
      );
      return;
    }

    try {
      await stopLocationSharingApi(senderLocationState.session_id);
      console.log("✅ Location sharing stopped");
      // Emit event to notify ChatBoard
      EventBus.emit("live_location_stopped", {
        messageId,
        sessionId: senderLocationState.session_id,
      });
      // Navigate back to ChatBoard
      router.back();
    } catch (error) {
      console.error("❌ Error stopping location sharing:", error);
      Alert.alert(
        "Error",
        "Failed to stop location sharing. Please try again."
      );
    }
  };

  // Ensure bottom sheet presents on mount
  useEffect(() => {
    if (showLiveLocationPreviewSheet && bottomSheetRef.current) {
      // Small delay to ensure component is fully mounted
      setTimeout(() => {
        bottomSheetRef.current?.present();
      }, 100);
    }
  }, [showLiveLocationPreviewSheet]);

  // Animate in on mount
  useEffect(() => {
    const screenHeight = Dimensions.get("window").height;
    // Start from bottom (off-screen)
    slideAnim.setValue(screenHeight);
    backdropOpacity.setValue(0);

    // Animate in
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
        easing: Easing.out(Easing.ease),
      }),
      Animated.timing(backdropOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Handle backdrop press - smooth close animation
  const handleBackdropPress = () => {
    if (isClosing) return;
    setIsClosing(true);

    const screenHeight = Dimensions.get("window").height;

    // Animate out
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: screenHeight,
        duration: 350,
        useNativeDriver: true,
        easing: Easing.in(Easing.ease),
      }),
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: 350,
        useNativeDriver: true,
      }),
    ]).start(() => {
      router.back();
    });
  };

  const handleClick = () => {
    // Center the map on user's location
    mapRef.current?.centerOnLocation();
  };

  const handleShareLocation = async () => {
    try {
      // First, check the current permission status
      const { status: currentStatus } =
        await Location.getForegroundPermissionsAsync();

      let finalStatus = currentStatus;

      // If permission is not granted, request it
      if (currentStatus !== "granted") {
        console.log(
          "📍 Location permission not granted, requesting permission..."
        );
        const { status: requestedStatus } =
          await Location.requestForegroundPermissionsAsync();
        finalStatus = requestedStatus;
      }

      // If permission is still not granted after request, show error and return
      if (finalStatus !== "granted") {
        if (finalStatus === "denied") {
          Alert.alert(
            "Location Permission Required",
            "Location permission was denied. Please enable it in your device settings to share your live location.",
            [
              { text: "Cancel", style: "cancel" },
              {
                text: "Open Settings",
                onPress: () => {
                  if (Platform.OS === "ios") {
                    Linking.openURL("app-settings:");
                  } else {
                    Linking.openSettings();
                  }
                },
              },
            ]
          );
        } else {
          Alert.alert(
            "Location Permission Required",
            "Location permission is required to share your live location. Please grant permission when prompted.",
            [{ text: "OK" }]
          );
        }
        return;
      }

      console.log("✅ Location permission granted, getting location...");

      // Get current location after permission is granted
      try {
        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        setUserLocation({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });
        console.log(
          "✅ Location obtained:",
          location.coords.latitude,
          location.coords.longitude
        );
      } catch (locationError) {
        console.error("❌ Error getting location:", locationError);
        // Still open sheet, will use Redux location if available
      }

      // Permission is granted, proceed with opening the share location sheet
      setShowLiveLocationSheet(true);
    } catch (error) {
      console.error("❌ Error requesting location permission:", error);
      Alert.alert(
        "Error",
        "Failed to request location permission. Please try again.",
        [{ text: "OK" }]
      );
    }
  };

  const handleSendCurrentLocation = async () => {
    try {
      // Check and request location permission
      const { status: currentStatus } =
        await Location.getForegroundPermissionsAsync();
      let finalStatus = currentStatus;

      if (currentStatus !== "granted") {
        const { status: requestedStatus } =
          await Location.requestForegroundPermissionsAsync();
        finalStatus = requestedStatus;
      }

      if (finalStatus !== "granted") {
        if (finalStatus === "denied") {
          Alert.alert(
            "Location Permission Required",
            "Location permission was denied. Please enable it in your device settings to share your location.",
            [
              { text: "Cancel", style: "cancel" },
              {
                text: "Open Settings",
                onPress: () => {
                  if (Platform.OS === "ios") {
                    Linking.openURL("app-settings:");
                  } else {
                    Linking.openSettings();
                  }
                },
              },
            ]
          );
        } else {
          Alert.alert(
            "Location Permission Required",
            "Location permission is required to share your location. Please grant permission when prompted.",
            [{ text: "OK" }]
          );
        }
        return;
      }

      // Get current location
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const locationData = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        accuracy: location.coords.accuracy || undefined,
        type: "static_location", // Mark as static location
      };

      // Emit event to ChatBoard to send the location message
      EventBus.emit("static_location_shared", {
        location: locationData,
      });

      // Navigate back to ChatBoard
      router.back();
    } catch (error) {
      console.error("❌ Error getting/sending location:", error);
      Alert.alert("Error", "Failed to get your location. Please try again.", [
        { text: "OK" },
      ]);
    }
  };

  const handleShareLiveLocation = (
    durationMinutes: number,
    comment?: string
  ) => {
    // Use userLocation if available, otherwise fallback to Redux
    const locationToShare =
      userLocation ||
      (reduxLatitude && reduxLongitude
        ? {
            latitude: reduxLatitude,
            longitude: reduxLongitude,
          }
        : null);

    if (!locationToShare) {
      Alert.alert("Error", "Location not available. Please try again.");
      return;
    }

    // Emit event to ChatBoard
    EventBus.emit("live_location_shared", {
      location: locationToShare,
      durationMinutes,
      comment,
    });

    // Navigate back to ChatBoard
    router.back();
  };

  const { height } = Dimensions.get("window");
  // Use mapLocation (sender's location if viewing shared, otherwise current user's location)
  const mapLatitude = mapLocation?.latitude || 40.7128;
  const mapLongitude = mapLocation?.longitude || -74.006;

  // Log the final location being used for the map
  useEffect(() => {
    console.log("📍 [LiveLocation] Final map location:", {
      mapLatitude,
      mapLongitude,
      isViewingSharedLocation,
      senderLocation: senderLocationState
        ? {
            latitude: senderLocationState.latitude,
            longitude: senderLocationState.longitude,
            session_id: senderLocationState.session_id,
          }
        : null,
      currentUserLocation: {
        userLocation: userLocation,
        reduxLocation: { latitude: reduxLatitude, longitude: reduxLongitude },
      },
    });
  }, [
    mapLatitude,
    mapLongitude,
    isViewingSharedLocation,
    senderLocationState,
    userLocation,
    reduxLatitude,
    reduxLongitude,
  ]);

  return (
    <Wrapper paddingH={0} useBottomSafeArea={false}>
      <View style={{ flex: 1 }}>
        {/* Backdrop - blur view that can be tapped to close */}
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          activeOpacity={1}
          onPress={handleBackdropPress}
        >
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              {
                opacity: backdropOpacity,
              },
            ]}
          >
            <BlurView
              intensity={Platform.OS === "ios" ? 80 : 50}
              tint="dark"
              style={StyleSheet.absoluteFill}
            >
              {/* Dark overlay for better contrast */}
              <View
                style={[
                  StyleSheet.absoluteFill,
                  { backgroundColor: "rgba(0, 0, 0, 0.5)" },
                ]}
              />
            </BlurView>
          </Animated.View>
        </TouchableOpacity>

        {/* Animated Content */}
        <Animated.View
          style={{
            flex: 1,
            transform: [{ translateY: slideAnim }],
          }}
        >
          <View className="h-full w-full py-[10px] flex-1 ">
            <View className="flex-row items-center px-4">
              <BackButton
                handlePress={handleBackdropPress}
                otherStyles="width: 10%"
              />
              <Typography
                size={20}
                weight="700"
                color={Colors.white.dark}
                style={{ marginLeft: 10 }}
              >
                Share location
              </Typography>
            </View>

            <ScrollView
              className="mt-3"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{
                paddingBottom: 30,
                position: "relative",
              }}
            >
              <VendorStoreMap
                ref={mapRef}
                latitude={mapLatitude}
                longitude={mapLongitude}
                height={height}
                userImageUrl={
                  // If viewing a shared location, use the sender's avatar
                  // Otherwise, use the current user's profile image from Redux
                  isViewingSharedLocation
                    ? userAvatar || undefined
                    : userInfo?.profile_image_url || undefined
                }
              />

              <TouchableOpacity
                onPress={handleClick}
                className="absolute right-4 top-4 rounded-full flex-row items-center justify-center h-12 w-12 bg-black/60"
              >
                <MaterialIcons
                  name="gps-fixed"
                  size={24}
                  color={Colors.white.mediumLight}
                />
              </TouchableOpacity>
              <BottomSheetModal
                ref={bottomSheetRef}
                visible={showLiveLocationPreviewSheet}
                onClose={() => setShowLiveLocationPreviewSheet(false)}
                backdropOpacity={0}
                borderTopLeftRadius={0}
                borderTopRightRadius={0}
                backgroundStyle={{
                  borderTopLeftRadius: 0,
                  borderTopRightRadius: 0,
                }} // remove rounding
                snapPoints={
                  isViewingSharedLocation || isCurrentUser
                    ? ["15%"]
                    : isModalReduced
                      ? ["20%"]
                      : ["50%"]
                }
              >
                {isViewingSharedLocation || isCurrentUser ? (
                  // Show different content when viewing shared location
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",

                      paddingVertical: 12,
                    }}
                  >
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        flex: 1,
                      }}
                    >
                      {userAvatar ? (
                        <Image
                          source={{ uri: userAvatar }}
                          style={{
                            width: 40,
                            height: 40,
                            borderRadius: 20,
                            marginRight: 12,
                          }}
                        />
                      ) : (
                        <View
                          style={{
                            width: 40,
                            height: 40,
                            borderRadius: 20,
                            backgroundColor: Colors.primary.darkBlue,
                            marginRight: 12,
                            justifyContent: "center",
                            alignItems: "center",
                          }}
                        >
                          <Typography
                            size={16}
                            weight="600"
                            color={Colors.white.main}
                          >
                            {userName.charAt(0).toUpperCase()}
                          </Typography>
                        </View>
                      )}
                      <Typography
                        size={16}
                        weight="600"
                        color={Colors.white.main}
                      >
                        {userName}
                      </Typography>
                    </View>
                    {isCurrentUser && senderLocationState?.session_id && (
                      <TouchableOpacity
                        onPress={handleStopLocationSharing}
                        style={{ paddingHorizontal: 12, paddingVertical: 6 }}
                      >
                        <Typography size={14} weight="600" color="#FF3B30">
                          Stop sharing
                        </Typography>
                      </TouchableOpacity>
                    )}
                  </View>
                ) : (
                  // Original content for sharing own location
                  <>
                    <TouchableOpacity
                      onPress={handleShareLocation}
                      className="flex-row items-center my-5  gap-2"
                    >
                      <LocationFill fill={Colors.primary.darkBlue} />
                      <Typography
                        size={18}
                        weight="600"
                        color={Colors.primary.darkBlue}
                      >
                        Share my live location
                      </Typography>
                    </TouchableOpacity>
                    {isModalReduced && (
                      <View>
                        <View className="flex-row items-center gap-2">
                          <Image
                            source={{ uri: userData?.profile_image_url || "" }}
                            className="w-11 h-11 rounded-full"
                            style={{ width: 44, height: 44, borderRadius: 22 }}
                          />
                          <Typography size={16} weight="600">
                            {" "}
                            {userData?.name}
                          </Typography>
                        </View>
                      </View>
                    )}
                    {!isModalReduced && (
                      <View className="">
                        <Typography size={16} weight="600">
                          Places near me
                        </Typography>

                        {isLoadingPlaces ? (
                          <View className="mt-6 items-center py-4">
                            <ActivityIndicator
                              size="small"
                              color={Colors.white.main}
                            />
                            <Typography
                              size={14}
                              color={Colors.white.dark}
                              style={{ marginTop: 8 }}
                            >
                              Loading nearby places...
                            </Typography>
                          </View>
                        ) : locationOptions?.length > 1 ? (
                          locationOptions?.slice(0, 4).map((items) => {
                            return (
                              <TouchableOpacity
                                key={items.id}
                                className="flex-row mt-6 items-center gap-3"
                                onPress={() => {
                                  if (
                                    items.action === "place" &&
                                    items.placeData
                                  ) {
                                    // Handle place selection
                                    const place = items.placeData;

                                    // You can emit event or navigate here
                                    EventBus.emit("location_place_selected", {
                                      name: place.name,
                                      address: place.vicinity,
                                      latitude: place.geometry?.location?.lat,
                                      longitude: place.geometry?.location?.lng,
                                    });
                                  } else if (
                                    items.action === "current_location"
                                  ) {
                                    handleSendCurrentLocation();
                                  }
                                }}
                                activeOpacity={0.7}
                              >
                                <View className="w-10">i{items.icon}</View>
                                <View style={{ flexShrink: 1 }}>
                                  <Typography
                                    numberOfLines={1}
                                    style={{ flexShrink: 1 }}
                                    size={16}
                                    weight="600"
                                  >
                                    {items?.label}
                                  </Typography>
                                  {items.desc && (
                                    <Typography
                                      size={14}
                                      style={{ flexShrink: 1 }}
                                      weight="600"
                                      color={Colors.white.dark}
                                    >
                                      {items?.desc}
                                    </Typography>
                                  )}
                                </View>
                              </TouchableOpacity>
                            );
                          })
                        ) : (
                          <Typography
                            size={14}
                            color={Colors.white.dark}
                            style={{ marginTop: 8 }}
                          >
                            No nearby places found
                          </Typography>
                        )}
                      </View>
                    )}
                  </>
                )}
              </BottomSheetModal>
            </ScrollView>
            <LiveLocationSheet
              visible={showLiveLocationSheet}
              onClose={() => setShowLiveLocationSheet(false)}
              onShare={handleShareLiveLocation}
              snapPoints={["70%"]}
            />
          </View>
        </Animated.View>
      </View>
    </Wrapper>
  );
};

export default LiveLocation;

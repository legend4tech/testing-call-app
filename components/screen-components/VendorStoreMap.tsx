/* eslint-disable react-hooks/rules-of-hooks */

import images from "@/constants/images";
import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
} from "react";
import { Image, StyleSheet, View } from "react-native";
import MapView, { Marker, Region } from "react-native-maps";
import mapstyle from "../../data/map_style.json";
import { LocationFill } from "@/components/icons/LocationFill";

interface VendorMarker {
  id: string | number;
  latitude: number;
  longitude: number;
  title?: string;
  isMainStore?: boolean;
  imageUrl?: string;
}

interface mayType {
  latitude: number | undefined;
  longitude: number | undefined;
  height?: number;
  vendors?: VendorMarker[];
  mainStoreImageUrl?: string;
  onMarkerPress?: (vendor: VendorMarker) => void;
  scrollEnabled?: boolean;
  useLocationMarker?: boolean; // Use location pin marker instead of image
  userImageUrl?: string; // User image URL for the main marker (for live location sharing)
}

export interface VendorStoreMapRef {
  centerOnLocation: () => void;
}

const VendorStoreMap = forwardRef<VendorStoreMapRef, mayType>(
  (
    {
      latitude,
      longitude,
      height = 287,
      vendors = [],
      mainStoreImageUrl,
      onMarkerPress,
      scrollEnabled = true,
      useLocationMarker = false,
      userImageUrl,
    },
    ref
  ) => {
    // Hooks must be called unconditionally at the top level - before any early returns
    const mapRef = useRef<MapView>(null);
    const hasInitialized = useRef(false);

    // Helper function to calculate distance between two coordinates (in km)
    const calculateDistance = (
      lat1: number,
      lon1: number,
      lat2: number,
      lon2: number
    ) => {
      const R = 6371; // Earth's radius in km
      const dLat = ((lat2 - lat1) * Math.PI) / 180;
      const dLon = ((lon2 - lon1) * Math.PI) / 180;
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat1 * Math.PI) / 180) *
          Math.cos((lat2 * Math.PI) / 180) *
          Math.sin(dLon / 2) *
          Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return R * c; // Distance in km
    };

    // Filter vendors to only include those within reasonable distance (10km from main store)
    const nearbyVendors = useMemo(() => {
      if (latitude === undefined || longitude === undefined) {
        return [];
      }
      const MAX_DISTANCE_KM = 10; // Maximum distance to show vendors from main store
      return vendors.filter((vendor) => {
        const distance = calculateDistance(
          latitude,
          longitude,
          vendor.latitude,
          vendor.longitude
        );
        return distance <= MAX_DISTANCE_KM;
      });
    }, [vendors, latitude, longitude]);

    // Combine main store with nearby vendors only
    const allMarkers = useMemo(() => {
      if (latitude === undefined || longitude === undefined) {
        return [];
      }
      const markers: VendorMarker[] = [
        {
          id: "main-store",
          latitude,
          longitude,
          title: "Current Store",
          isMainStore: true,
          // Use userImageUrl if provided (for live location), otherwise use mainStoreImageUrl
          imageUrl: userImageUrl || mainStoreImageUrl,
        },
        ...nearbyVendors.map((vendor) => ({
          ...vendor,
          isMainStore: false,
        })),
      ];

      return markers;
    }, [latitude, longitude, nearbyVendors, mainStoreImageUrl, userImageUrl]);

    // ALWAYS center initial region on the main store with a reasonable zoom
    const initialRegion: Region | null = useMemo(() => {
      if (latitude === undefined || longitude === undefined) {
        return null;
      }
      return {
        latitude,
        longitude,
        latitudeDelta: 0.015, // Fixed reasonable zoom level (~1.5km view)
        longitudeDelta: 0.015,
      };
    }, [latitude, longitude]);

    // Handle map ready - center on store immediately
    const handleMapReady = () => {
      if (mapRef.current && !hasInitialized.current) {
        // First, immediately center on the main store with a good zoom
        mapRef.current.animateToRegion(
          {
            latitude,
            longitude,
            latitudeDelta: 0.015,
            longitudeDelta: 0.015,
          },
          0
        ); // No animation for instant positioning

        // If there are nearby vendors, fit to show them after a short delay
        if (nearbyVendors.length > 0) {
          setTimeout(() => {
            if (mapRef.current) {
              const coordinates = [
                { latitude, longitude }, // Main store first
                ...nearbyVendors.map((v) => ({
                  latitude: v.latitude,
                  longitude: v.longitude,
                })),
              ];

              // Calculate bounds to ensure we don't zoom out too far
              const latitudes = coordinates.map((c) => c.latitude);
              const longitudes = coordinates.map((c) => c.longitude);

              const minLat = Math.min(...latitudes);
              const maxLat = Math.max(...latitudes);
              const minLng = Math.min(...longitudes);
              const maxLng = Math.max(...longitudes);

              let latDelta = (maxLat - minLat) * 2.5;
              let lngDelta = (maxLng - minLng) * 2.5;

              // If markers are very close, use default
              if (latDelta < 0.001) latDelta = 0.015;
              if (lngDelta < 0.001) lngDelta = 0.015;

              // Maximum zoom out limit - prevent showing whole world
              const MAX_DELTA = 0.05; // Maximum ~5.5km view
              latDelta = Math.min(MAX_DELTA, latDelta);
              lngDelta = Math.min(MAX_DELTA, lngDelta);

              // Use animateToRegion instead of fitToCoordinates to have better control
              mapRef.current.animateToRegion(
                {
                  latitude: (minLat + maxLat) / 2,
                  longitude: (minLng + maxLng) / 2,
                  latitudeDelta: latDelta,
                  longitudeDelta: lngDelta,
                },
                500
              );
            }
          }, 300);
        }

        hasInitialized.current = true;
      }
    };

    // Expose methods to parent component
    useImperativeHandle(ref, () => ({
      centerOnLocation: () => {
        if (
          mapRef.current &&
          latitude !== undefined &&
          longitude !== undefined
        ) {
          mapRef.current.animateToRegion(
            {
              latitude,
              longitude,
              latitudeDelta: 0.015,
              longitudeDelta: 0.015,
            },
            300
          );
        }
      },
    }));

    // Update when nearby vendors change
    useEffect(() => {
      if (
        mapRef.current &&
        hasInitialized.current &&
        nearbyVendors.length > 0
      ) {
        const coordinates = [
          { latitude, longitude },
          ...nearbyVendors.map((v) => ({
            latitude: v.latitude,
            longitude: v.longitude,
          })),
        ];

        const latitudes = coordinates.map((c) => c.latitude);
        const longitudes = coordinates.map((c) => c.longitude);

        const minLat = Math.min(...latitudes);
        const maxLat = Math.max(...latitudes);
        const minLng = Math.min(...longitudes);
        const maxLng = Math.max(...longitudes);

        let latDelta = (maxLat - minLat) * 2.5;
        let lngDelta = (maxLng - minLng) * 2.5;

        if (latDelta < 0.001) latDelta = 0.015;
        if (lngDelta < 0.001) lngDelta = 0.015;

        const MAX_DELTA = 0.05;
        latDelta = Math.min(MAX_DELTA, latDelta);
        lngDelta = Math.min(MAX_DELTA, lngDelta);

        mapRef.current.animateToRegion(
          {
            latitude: (minLat + maxLat) / 2,
            longitude: (minLng + maxLng) / 2,
            latitudeDelta: latDelta,
            longitudeDelta: lngDelta,
          },
          500
        );
      } else if (
        mapRef.current &&
        hasInitialized.current &&
        nearbyVendors.length === 0
      ) {
        // If no nearby vendors, just center on main store
        mapRef.current.animateToRegion(
          {
            latitude,
            longitude,
            latitudeDelta: 0.015,
            longitudeDelta: 0.015,
          },
          300
        );
      }
    }, [nearbyVendors.length, latitude, longitude]);

    // Handle null case AFTER all hooks are called
    if (latitude === undefined || longitude === undefined) {
      return null;
    }

    return (
      <View style={[styles.mapContainer, { height: height }]}>
        <MapView
          ref={mapRef}
          customMapStyle={mapstyle}
          zoomEnabled={scrollEnabled}
          scrollEnabled={scrollEnabled}
          pitchEnabled={scrollEnabled}
          rotateEnabled={scrollEnabled}
          zoomControlEnabled={scrollEnabled}
          style={styles.map}
          initialRegion={initialRegion || undefined}
          onMapReady={handleMapReady}
        >
          {allMarkers?.map((marker) => (
            <Marker
              key={marker.id}
              coordinate={{
                latitude: marker.latitude,
                longitude: marker.longitude,
              }}
              title={marker.title}
              onPress={() => onMarkerPress && onMarkerPress(marker)}
            >
              {useLocationMarker && marker.isMainStore ? (
                <View style={styles.locationMarkerContainer}>
                  <LocationFill fill="#0D5FB0" width={32} height={32} />
                </View>
              ) : (
                <View
                  style={[
                    styles.markerContainer,
                    marker.isMainStore && styles.mainStoreMarker,
                    userImageUrl &&
                      marker.isMainStore &&
                      styles.userMarkerContainer, // Add border for user images
                  ]}
                >
                  <Image
                    source={
                      marker.imageUrl
                        ? { uri: marker.imageUrl }
                        : images.newRice // Fallback image
                    }
                    style={styles.markerImage}
                    resizeMode="cover"
                  />
                </View>
              )}
            </Marker>
          ))}
        </MapView>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  mapContainer: {
    width: "100%",
  },
  map: {
    flex: 1,
  },
  markerContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    overflow: "hidden",
  },
  mainStoreMarker: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  markerImage: {
    width: "100%",
    height: "100%",
  },
  locationMarkerContainer: {
    alignItems: "center",
    justifyContent: "center",
    width: 40,
    height: 40,
  },
  userMarkerContainer: {
    borderWidth: 2,
    borderColor: "#0D5FB0",
  },
});

VendorStoreMap.displayName = "VendorStoreMap";

export default VendorStoreMap;

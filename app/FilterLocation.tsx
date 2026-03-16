import AppButton from '@/components/buttons/AppButton';
import BackButton from '@/components/buttons/BackButton';
import Typography from '@/components/formatting/Typography';
import Wrapper from '@/components/ui/Wrapper';
import { Colors } from '@/constants/Colors';
import showToast from '@/helpers/utils/showToast';
import { City, LocationItem, StateValue, useRegions, useStates } from '@/hooks/location/useLocationData';
import { setState } from '@/redux/reducers/userSlice';
import { RootState } from '@/redux/store';
import { Feather, MaterialIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { router, useLocalSearchParams } from 'expo-router';
import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { Dimensions, Platform, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';


const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Shimmer Placeholder Component
const ShimmerPlaceholder = ({ style }: { style: any }) => {
  const shimmer = useSharedValue(-1);

  useEffect(() => {
    shimmer.value = withRepeat(
      withTiming(1, { duration: 1500, easing: Easing.linear }),
      -1,
      false
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    const translateX = interpolate(
      shimmer.value,
      [-1, 1],
      [-SCREEN_WIDTH, SCREEN_WIDTH]
    );
    return {
      transform: [{ translateX }],
    };
  });

  return (
    <View style={[skeletonStyles.skeleton, style]}>
      <Animated.View style={[skeletonStyles.shimmer, animatedStyle]} />
    </View>
  );
};

// Region Skeleton Loader - matches exact structure of region items
const RegionSkeletonLoader = () => {
  return (
    <>
      {Array.from({ length: 8 }).map((_, index) => {
        const isLastItem = index === 7;
        return (
          <Pressable
            key={index}
            className="flex-row items-center justify-between px-3"
            style={{
              borderBottomWidth: isLastItem ? 0 : 1,
              borderBottomColor: Colors.gray.light,
              paddingBottom: 15,
              marginBottom: 15,
            }}
          >
            <View className="flex-1">
              <ShimmerPlaceholder style={skeletonStyles.regionTextSkeleton} />
            </View>
            <View className="h-6 w-6 rounded-[4px] mr-3 items-center justify-center border border-[#292929]" />
          </Pressable>
        );
      })}
    </>
  );
};

// State Skeleton Loader - matches exact structure of state items
const SkeletonLoader = () => {
  return (
    <>
      {/* "All" state item */}
      <Pressable className="flex-row items-center justify-between px-3 py-2">
        <ShimmerPlaceholder style={skeletonStyles.stateTextSkeleton} />
        <View className="h-6 w-6 rounded-[4px] mr-3 items-center justify-center border border-[#292929]" />
      </Pressable>

      {/* Regular state items with cities */}
      {Array.from({ length: 15 }).map((_, index) => {
        const isLastItem = index === 14;
        return (
          <View key={index} style={{ marginTop: 5, marginBottom: 20 }}>
            <TouchableOpacity
              className="flex-row justify-between items-center px-3 py-2"
              style={{
                borderBottomWidth: isLastItem ? 0 : 1,
                borderBottomColor: Colors.gray.light,
                paddingBottom: 10,
              }}
            >
              <View className="flex-row items-center flex-1">
                <ShimmerPlaceholder style={skeletonStyles.stateTextSkeleton} />
              </View>
              <Feather name="chevron-down" size={32} color="#1F1F1F" style={{ marginRight: 10 }} />
            </TouchableOpacity>

            {/* City items (expanded state) */}
            {Array.from({ length: 3 }).map((_, cityIndex) => {
              const isLastCity = cityIndex === 2;
              return (
                <Pressable
                  key={cityIndex}
                  className="flex-row items-center justify-between px-4 pt-4"
                  style={{
                    borderBottomWidth: isLastCity ? 0 : 1,
                    borderBottomColor: Colors.gray.light,
                    paddingBottom: 15,
                  }}
                >
                  <View className="flex-1">
                    <ShimmerPlaceholder style={skeletonStyles.cityTextSkeleton} />
                  </View>
                  <View className="h-6 w-6 rounded-[4px] mr-3 items-center justify-center border border-[#292929]" />
                </Pressable>
              );
            })}
          </View>
        );
      })}
    </>
  );
};

const skeletonStyles = StyleSheet.create({
  skeleton: {
    backgroundColor: '#1F1F1F',
    borderRadius: 8,
    overflow: 'hidden',
  },
  shimmer: {
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    position: 'absolute',
  },
  regionTextSkeleton: {
    width: 120,
    height: 12,
    borderRadius: 8,
    backgroundColor: '#1F1F1F',
  },
  stateTextSkeleton: {
    width: 100,
    height: 12,
    borderRadius: 8,
    backgroundColor: '#1F1F1F',
  },
  cityTextSkeleton: {
    width: 80,
    height: 12,
    borderRadius: 8,
    backgroundColor: '#1F1F1F',
  },
});

// Memoized City Item Component
const CityItem = memo(({
  city,
  isSelected,
  isLastItem,
  onPress
}: {
  city: City;
  isSelected: boolean;
  isLastItem: boolean;
  onPress: () => void;
}) => (
  <Pressable
    onPress={onPress}
    className="flex-row items-center justify-between px-4 pt-4"
    style={{
      borderBottomWidth: isLastItem ? 0 : 1,
      borderBottomColor: Colors.gray.light,
      paddingBottom: 15,
    }}
  >
    <View className="flex-1">
      <Typography size={18} weight="500" style={{ color: '#DADADA' }}>
        {city.name}
      </Typography>
    </View>
    <View
      className={`h-6 w-6 rounded-[4px] mr-3 items-center justify-center ${isSelected ? 'bg-[#0B5297]' : 'border border-[#292929]'
        }`}
    >
      {isSelected && <MaterialIcons name="done" size={16} color="white" />}
    </View>
  </Pressable>
));

// Memoized State Item Component
const StateItem = memo(({
  state,
  selectedCities,
  isExpanded,
  isLastItem,
  onToggle,
  onSelectCity
}: {
  state: StateValue;
  selectedCities: City[];
  isExpanded: boolean;
  isLastItem: boolean;
  onToggle: () => void;
  onSelectCity: (city: string) => void;
}) => {
  const stateCities = state.cities || [];

  // Sort cities to put "All cities" first
  const sortedCities = useMemo(() => {
    if (!stateCities || stateCities.length === 0) return [];
    const allCitiesItem = stateCities.find((city) => city.name === 'All cities');
    const otherCities = stateCities.filter((city) => city.name !== 'All cities');
    return allCitiesItem ? [allCitiesItem, ...otherCities] : stateCities;
  }, [stateCities]);

  return (
    <View style={{ marginTop: 5, marginBottom: isExpanded ? 20 : 0 }}>
      <TouchableOpacity
        onPress={onToggle}
        className="flex-row justify-between items-center px-3 py-2"
        style={{
          borderBottomWidth: isLastItem ? 0 : 1,
          borderBottomColor: Colors.gray.light,
          paddingBottom: 10,
        }}
      >
        <View className="flex-row items-center flex-1">
          <Typography size={18} weight="500" style={{ color: '#DADADA' }}>
            {state.name}
          </Typography>
        </View>
        <Feather
          name={isExpanded ? 'chevron-up' : 'chevron-down'}
          size={32}
          color="#DADADA"
          style={{ marginRight: 10 }}
        />
      </TouchableOpacity>

      {isExpanded && (
        sortedCities?.length > 0 ? (
          sortedCities.map((city, cityIndex) => (
            <CityItem
              key={`${state.id}-${city.name}`}
              city={city}
              isSelected={selectedCities.some((item) => item.name === city.name)}
              isLastItem={cityIndex === sortedCities.length - 1}
              onPress={() => onSelectCity(city.name)}
            />
          ))
        ) : (
          <Typography
            size={14}
            weight="400"
            style={{ color: 'red', marginLeft: 20, padding: 10 }}
          >
            No cities available for {state?.name}
          </Typography>
        )
      )}
    </View>
  );
});

const FilterLocationInner = () => {
  const insets = useSafeAreaInsets();
  const { filterType } = useLocalSearchParams();
  const dispatch = useDispatch();
  const userInfo = useSelector((state: RootState) => state.user.userInfo);
  const userCity = useSelector((state: RootState) => state.user.userCity);
  const [selected, setSelected] = useState<{ [key: string]: City[] }>({});
  const [expandedSections, setExpandedSections] = useState<number[]>([]);
  const [toggleCountry, setToggleCountry] = useState(true) // Nigeria selected by default
  // Initialize selected state
  useEffect(() => {
    const initialSelected: { [key: string]: City[] } = {};
    initialSelected['By Region'] = [];
    setSelected(initialSelected);
  }, []);

  // Use prefetched location data hooks
  const { data: regionData, isLoading: loadingRegions, error: regionError } = useRegions();
  const { data: stateData, isLoading: loadingStates, error: stateError } = useStates();

  // Create state-to-region mapping
  const [stateToRegionMap, setStateToRegionMap] = useState<{ [stateName: string]: string }>({});

  // Build state-to-region mapping from API data
  useEffect(() => {
    const buildMapping = async () => {
      try {
        const response = await fetch('https://api.kudicall.com/v1/regions?include=states,lgas,cities');
        const apiData: any = await response.json();
        
        if (apiData?.data) {
          const map: { [stateName: string]: string } = {};
          apiData.data.forEach((region: any) => {
            region.states?.forEach((state: any) => {
              map[state.name] = region.name;
            });
          });
          console.log('🗺️ State-to-Region mapping built:', map);
          setStateToRegionMap(map);
        }
      } catch (error) {
        console.error('Error building state-to-region mapping:', error);
      }
    };

    if (regionData && stateData) {
      buildMapping();
    }
  }, [regionData, stateData]);

  // Helper function to find region for a state
  const findRegionForState = useCallback((stateName: string): string | null => {
    return stateToRegionMap[stateName] || null;
  }, [stateToRegionMap]);

  // Auto-expand and check user's state when page mounts
  useEffect(() => {
    if (!stateData || !userInfo?.state) return;
    
    // Find the user's state in the state data
    const userState = stateData.value.find(
      (state: StateValue) => state.name.toLowerCase() === userInfo.state?.toLowerCase()
    );

    
    if (userState) {
      // Expand the state section automatically
      setExpandedSections((prev) => {
        const newExpanded = [...prev];
        
        // Expand "By State" section (ID: 200)
        const STATE_SECTION_ID = 200;
        if (!newExpanded.includes(STATE_SECTION_ID)) {
          newExpanded.push(STATE_SECTION_ID);
          console.log('✅ Expanding "By State" section (id: 200)');
        }
        
        // Expand user's state
        if (!newExpanded.includes(userState.id)) {
          newExpanded.push(userState.id);
          console.log(`✅ Expanding user state "${userState.name}" (id: ${userState.id})`);
        }
        
        console.log('📋 Expanded sections:', newExpanded);
        return newExpanded;
      });
      
      console.log('✅ Auto-expanded user state:', userState.name);
    }
  }, [stateData, userInfo?.state]);

  // Auto-select user's saved city when state data loads
  // Priority: userCity from Redux > userInfo.city
  useEffect(() => {
    if (!stateData) return;
    
    // Get the city name to search for (prefer userCity from Redux, fallback to userInfo.city)
    const cityToFind = userCity || userInfo?.city;

    if (!cityToFind) return;
    
    const newSelected: { [key: string]: City[] } = {};
    let foundCity = false;
    let stateWithCity: StateValue | null = null;
    
    // First, check if it's a region
    if (regionData && (regionData as unknown as LocationItem).value) {
      const region = ((regionData as unknown) as LocationItem).value.find(
        (r: StateValue) => r.name.toLowerCase() === cityToFind.toLowerCase()
      );
      if (region) {
        newSelected['By Region'] = [{ name: region.name, lat: region.lat, lng: region.lng }];
        foundCity = true;

        setSelected((prev) => {
          // Clear all state selections when region is selected
          const cleared: { [key: string]: City[] } = { 'By Region': newSelected['By Region'] };
          return cleared;
        });
        return;
      }
    }
    
    // If not a region, search for city in states

    stateData.value.forEach((state: StateValue) => {
      if (state.name !== 'All' && state.cities) {
        // Try exact match first
        let city = state.cities.find(
          (c) => c.name.toLowerCase() === cityToFind.toLowerCase()
        );
        
        // If no exact match, try partial match (city name contains the search term)
        if (!city) {
          city = state.cities.find(
            (c) => c.name.toLowerCase().includes(cityToFind.toLowerCase())
          );
        }
        
        if (city) {
          newSelected[state.name] = [city];
          foundCity = true;
          stateWithCity = state;

        } else {
          newSelected[state.name] = [];
        }
      }
    });
    
    setSelected((prev) => {
      // Only update if we haven't already set selections and we found the city
      const hasExistingSelections = Object.keys(prev).some(
        (key) => {
          if (key === 'By Region' || key === 'By region') {
            return prev[key] && prev[key].length > 0;
          }
          return prev[key] && prev[key].length > 0;
        }
      );
      

      if (!hasExistingSelections && foundCity && stateWithCity) {
        // Auto-expand the state that contains the user's city
        setExpandedSections((prevSections) => {
          if (!prevSections.includes(stateWithCity!.id)) {
            return [...prevSections, stateWithCity!.id];
          }
          return prevSections;
        });
        
        // Find and mark the corresponding region
        const regionName = findRegionForState(stateWithCity.name);

        
        if (regionName && regionData) {
          const region = (regionData as LocationItem)?.value?.find((r: StateValue) => r.name === regionName);

          
          if (region) {
            newSelected['By Region'] = [{ name: region.name, lat: region.lat, lng: region.lng }];

          }
        }
        

        return { ...prev, ...newSelected };
      }

      return prev;
    });
  }, [stateData, regionData, userCity, userInfo?.city, findRegionForState]);

  // Effect to ensure region is marked when a city is selected
  useEffect(() => {
    // Find if any city is selected
    let selectedStateName: string | null = null;
    
    if (stateData && Object.keys(selected).length > 0) {
      stateData.value.forEach((state: StateValue) => {
        if (state.name !== 'All' && selected[state.name] && selected[state.name].length > 0) {
          const cityArray = selected[state.name];
          if (cityArray && cityArray.length > 0 && cityArray[0].name !== 'All cities') {
            selectedStateName = state.name;
          }
        }
      });
    }

    // If a city is selected but no region is marked, mark the region
    const currentRegions = selected['By Region'] || selected['By region'] || [];
    if (selectedStateName && currentRegions.length === 0 && Object.keys(stateToRegionMap).length > 0) {
      const regionName = findRegionForState(selectedStateName);
      
      if (regionName && regionData) {
        const region = (regionData as LocationItem)?.value?.find((r: StateValue) => r.name === regionName);
        if (region) {
          console.log('🔄 Auto-marking region for selected city:', regionName);
          setSelected((prev) => ({
            ...prev,
            'By Region': [{ name: region.name, lat: region.lat, lng: region.lng }],
          }));
        }
      }
    }
  }, [selected, stateData, regionData, findRegionForState, stateToRegionMap]);

  // Memoize "All States" selection status
  const isAllStatesSelected = useMemo(() => {
    if (!stateData || Object.keys(selected).length === 0) return false;

    return stateData.value.every((stateItem) => {
      if (stateItem.name === 'All') return true;
      const cities = stateItem.cities?.filter((c) => c.name !== 'All cities') || [];
      const selectedCities = selected[stateItem.name] || [];
      return cities.every((city) =>
        selectedCities.some((item) => item.name === city.name)
      );
    });
  }, [selected, stateData]);

  // Reorder states to put the state with the saved city at the top
  const reorderedStates = useMemo(() => {
    if (!stateData) {
      console.log('⚠️ Cannot reorder: stateData missing');
      return [];
    }
    
    const states = stateData.value;
    
    // Get the saved city from Redux (this is what user saved, not current selection)
    const savedCity = userCity || userInfo?.city;
    
    // Find which state contains the saved city
    let stateWithSavedCity: StateValue | undefined = undefined;
    
    if (savedCity) {
      // Search for the saved city in all states
      for (const state of states) {
        if (state.name !== 'All' && state.cities) {
          const cityFound = state.cities.find(
            (c) => c.name.toLowerCase() === savedCity.toLowerCase()
          );
          if (cityFound) {
            stateWithSavedCity = state;
            console.log('🎯 Found saved city:', savedCity, 'in state:', state.name);
            break;
          }
        }
      }
    }
    
    // If no saved city or city not found, fall back to user's default state
    if (!stateWithSavedCity && userInfo?.state) {
      stateWithSavedCity = states.find(s => 
        s.name !== 'All' && s.name.toLowerCase() === userInfo.state?.toLowerCase()
      );
      if (stateWithSavedCity) {
        console.log('🏠 Using user\'s default state:', stateWithSavedCity.name);
      }
    }
    
    // Get all other states (excluding "All" and the state with saved city)
    const otherStates = states.filter(s => 
      s.name !== 'All' && 
      s.id !== stateWithSavedCity?.id
    );
    
    // Find "All" option
    const allOption = states.find(s => s.name === 'All');
    
    // Reorder: [All, State with Saved City, ...Other States]
    const reordered = [
      ...(allOption ? [allOption] : []),
      ...(stateWithSavedCity ? [stateWithSavedCity] : []),
      ...otherStates
    ];
    
    console.log('✅ States reordered. First 3 states:', reordered.slice(0, 3).map(s => s.name));
    
    return reordered;
  }, [stateData, userInfo?.state, userInfo?.city, userCity]);

  const toggleSection = useCallback((id: number) => {
    setExpandedSections((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const handleSelect = useCallback((parent: string, value: string) => {
    if (parent === 'By state' && value === 'All') {
      const newSelected: { [key: string]: City[] } = {};
      stateData?.value.forEach((state) => {
        if (state.name !== 'All' && state.cities) {
          newSelected[state.name] = [...state.cities];
        }
      });
      setSelected(newSelected);
      return;
    }

    setSelected((prev) => {
      const current = prev[parent] || [];

      if (parent === 'By region' || parent === 'By Region') {
        const region = (regionData as LocationItem | undefined)?.value?.find((r: StateValue) => r.name === value);
        if (!region) return prev;

        const isSelected = current.some((item) => item.name === value);
        
        // Radio button behavior: only one region can be selected at a time
        // Clear all other selections (regions and cities) when selecting a new region
        if (isSelected) {
          // Deselect if clicking the same region
          const newSelected = { ...prev };
          newSelected['By Region'] = [];
          // Also clear all state selections
          Object.keys(newSelected).forEach((key) => {
            if (key !== 'By Region' && key !== 'By region') {
              newSelected[key] = [];
            }
          });
          return newSelected;
        } else {
          // Clear all other selections, then select only this region
          const newSelected: { [key: string]: City[] } = {};
          // Clear all state selections
          Object.keys(prev).forEach((key) => {
            if (key !== 'By Region' && key !== 'By region') {
              newSelected[key] = [];
            }
          });
          // Set the selected region
          newSelected['By Region'] = [{ name: region.name, lat: region.lat, lng: region.lng }];
          return newSelected;
        }
      }

      const state = (stateData as LocationItem | undefined)?.value?.find((s: StateValue) => s.name === parent);
      const allCities = state?.cities?.filter((city:any) => city.name !== 'All cities') || [];
      const allCitiesItem = state?.cities?.find((city:any) => city.name === 'All cities');

      if (value === 'All cities') {
        return { ...prev, [parent]: state?.cities || [] };
      }

      const cityToToggle = state?.cities?.find((c) => c?.name === value);
      if (!cityToToggle) return prev;

      // Radio button behavior: only one city can be selected at a time
      // Clear all other selections (regions and other cities) first, then select only this city
      const isSelected = current.some((item) => item.name === value);
      if (isSelected) {
        // Deselect if clicking the same city
        const newSelected = { ...prev };
        // Clear all selections including regions
        Object.keys(newSelected).forEach((key) => {
          newSelected[key] = [];
        });
        return newSelected;
      } else {
        // Clear all other selections (regions and other cities), then select only this city
        const newSelected: { [key: string]: City[] } = {};
        // Clear all state selections except the current parent
        Object.keys(prev).forEach((key) => {
          if (key !== 'By Region' && key !== 'By region' && key !== parent) {
            newSelected[key] = [];
          }
        });
        // Set the selected city for the current parent
        newSelected[parent] = [cityToToggle];
        
        // Find and mark the corresponding region for this state
        if (state?.name) {
          const regionName = findRegionForState(state.name);

          
          if (regionName && regionData) {
            const region = (regionData as LocationItem)?.value?.find((r: StateValue) => r.name === regionName);

            
            if (region) {
              newSelected['By Region'] = [{ name: region.name, lat: region.lat, lng: region.lng }];

            } else {
              console.warn('⚠️ Region not found in regionData:', regionName);
              newSelected['By Region'] = [];
            }
          } else {
            console.warn(`⚠️ Could not find region for state "${state.name}". Mapping available:`, Object.keys(stateToRegionMap).length > 0);
            newSelected['By Region'] = [];
          }
        } else {
          newSelected['By Region'] = [];
        }
        
        return newSelected;
      }
    });
  }, [regionData, stateData, dispatch, findRegionForState, stateToRegionMap]);

  const handleUseExactLocation = useCallback(async () => {
    try {
      // First, check the current permission status
      const { status: currentStatus } = await Location.getForegroundPermissionsAsync();
      
      let finalStatus = currentStatus;
      
      // If permission is not granted, request it
      if (currentStatus !== "granted") {
        console.log("📍 Location permission not granted, requesting permission...");
        const { status: requestedStatus } = await Location.requestForegroundPermissionsAsync();
        finalStatus = requestedStatus;
      }
      
      // If permission is still not granted after request, show error and return
      if (finalStatus !== "granted") {
        if (finalStatus === "denied") {
          showToast("error", "Location permission was denied. Please enable it in your device settings to use exact location.");
        } else {
          showToast("error", "Location permission is required to use exact location. Please grant permission when prompted.");
        }
        return;
      }

      console.log("✅ Location permission granted, getting current location...");
      
      // Permission is granted, proceed with getting location
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const newLatitude = location.coords.latitude;
      const newLongitude = location.coords.longitude;
      
      console.log("📍 Location obtained:", { latitude: newLatitude, longitude: newLongitude });
      
      // Update latitude and longitude in Redux
      dispatch(setState({ key: "latitude", value: newLatitude }));
      dispatch(setState({ key: "longitude", value: newLongitude }));

      // Reverse geocode to get the address and update userCity
      try {
        const fetchedAddress = await Location.reverseGeocodeAsync({
          latitude: newLatitude,
          longitude: newLongitude
        });

        if (fetchedAddress.length > 0) {
          const city = fetchedAddress[0].city || fetchedAddress[0].region || fetchedAddress[0].name || '';
          if (city) {
            console.log("🏙️ Reverse geocoded city:", city);
            dispatch(setState({ key: "userCity", value: city }));
          }
        }
      } catch (geocodeError) {
        console.error("Error reverse geocoding:", geocodeError);
        // Still proceed even if reverse geocoding fails
      }

      showToast("success", "Location updated successfully");
      router.back();
    } catch (error) {
      console.error("Error getting location:", error);
      showToast("error", "Failed to get your current location. Please try again.");
    }
  }, [dispatch]);

  const handleSave = useCallback(async () => {
    // Helper function to check if a number is valid (not NaN, not null, not undefined)
    const isValidCoordinate = (coord: number | undefined | null): coord is number => {
      return coord !== undefined && coord !== null && !isNaN(coord) && isFinite(coord);
    };

    // Check for selected CITY first (cities take priority over regions)
    let selectedCity: City | null = null;
    let selectedState: StateValue | null = null;

    // Check all states for selected cities
    if (stateData && stateData.value) {
      stateData.value.forEach((state: StateValue) => {
        if (state.name !== 'All' && selected[state.name] && selected[state.name].length > 0) {
          const cityArray = selected[state.name];
          if (cityArray && cityArray.length > 0) {
            const city = cityArray[0];
            if (city && typeof city === 'object' && 'name' in city && city.name) {
              selectedCity = city;
              selectedState = state;
            }
          }
        }
      });
    }

    // Update userCity, latitude, and longitude in Redux if a city is selected
    if (selectedCity && 'name' in selectedCity && selectedState) {
      const city = selectedCity as City;
      const cityName = city.name;
      const state = selectedState as StateValue;
      
      // Check if "All cities" was selected by comparing selected cities array length with state's cities array length
      const selectedCitiesForState = selected[state.name] || [];
      const allStateCities = state.cities || [];
      const isAllCitiesSelected = selectedCitiesForState.length === allStateCities.length && allStateCities.length > 0;
      
      // Determine coordinates based on selection
      let latitude: number | undefined;
      let longitude: number | undefined;


      if (isAllCitiesSelected || cityName?.toLowerCase().trim() === 'all cities') {
        // If "All cities" is selected, use the state's coordinates
        if (isValidCoordinate(state.lat) && isValidCoordinate(state.lng)) {
          latitude = state.lat;
          longitude = state.lng;
          console.log('Using state coordinates for "All cities":', { latitude, longitude });
        }
      } else if (isValidCoordinate(city.lat) && isValidCoordinate(city.lng)) {
        // If a specific city is selected and has valid coordinates, use the city's coordinates
        latitude = city.lat;
        longitude = city.lng;
        console.log('Using city coordinates:', { latitude, longitude });
      } else if (isValidCoordinate(state.lat) && isValidCoordinate(state.lng)) {
        // Fallback to state coordinates if city coordinates are not available
        latitude = state.lat;
        longitude = state.lng;
        console.log('Using state coordinates as fallback:', { latitude, longitude });
      }

      // If coordinates are still missing, try to geocode the city name
      if (!isValidCoordinate(latitude) || !isValidCoordinate(longitude)) {
        try {
          // Try geocoding with city name and state name for better accuracy
          const geocodeQuery = cityName === 'All cities' 
            ? `${state.name}, Nigeria`
            : `${cityName}, ${state.name}, Nigeria`;
          console.log('Geocoding query:', geocodeQuery);
          const geocoded = await Location.geocodeAsync(geocodeQuery);
          console.log('Geocoding result:', geocoded);
          
          if (geocoded && geocoded.length > 0) {
            latitude = geocoded[0].latitude;
            longitude = geocoded[0].longitude;
            console.log('Geocoded coordinates:', { latitude, longitude });
          } else {
            console.warn('No geocoding results found for:', geocodeQuery);
          }
        } catch (geocodeError) {
          console.error("Error geocoding city:", geocodeError);
          // If geocoding fails, show error but still update the city name
          showToast("error", "Could not get coordinates for selected location. Please try again.");
        }
      }

      // Update userCity in Redux
      // If "All cities" is selected, save the state name instead
      const cityToSave = isAllCitiesSelected ? state.name : cityName;
 
      // Always save the city/state name first
      console.log('💾 Saving city to userCity:', cityToSave);
      dispatch(setState({ key: 'userCity', value: cityToSave }));
      
      // Update latitude and longitude in Redux if coordinates are available
      if (isValidCoordinate(latitude) && isValidCoordinate(longitude)) {
        dispatch(setState({ key: 'latitude', value: latitude }));
        dispatch(setState({ key: 'longitude', value: longitude }));
        console.log('Saved coordinates:', { latitude, longitude });
        router.back();
      } else {
        // If we still don't have valid coordinates, show error but still navigate back
        console.warn('Invalid coordinates, but saving city name:', cityToSave);
        showToast("error", "Could not determine location coordinates. Please try selecting a different city.");
        // Still navigate back even if coordinates are invalid, so the city name is saved
        router.back();
      }
      return; // Exit early after saving city
    }

    // If no city is selected, check if a region is selected (fallback)
    const selectedRegions = selected['By Region'] || [];
    if (selectedRegions.length > 0) {
      const selectedRegion = selectedRegions[0];
      if (selectedRegion && 'name' in selectedRegion) {
        const regionName = selectedRegion.name;
        let latitude: number | undefined = selectedRegion.lat;
        let longitude: number | undefined = selectedRegion.lng;

        // If coordinates are missing, try to geocode the region name
        if (!isValidCoordinate(latitude) || !isValidCoordinate(longitude)) {
          try {
            const geocodeQuery = `${regionName}, Nigeria`;
            console.log('Geocoding region:', geocodeQuery);
            const geocoded = await Location.geocodeAsync(geocodeQuery);
            
            if (geocoded && geocoded.length > 0) {
              latitude = geocoded[0].latitude;
              longitude = geocoded[0].longitude;
              console.log('Geocoded region coordinates:', { latitude, longitude });
            }
          } catch (geocodeError) {
            console.error("Error geocoding region:", geocodeError);
          }
        }

        // Save region name and coordinates
        console.log('💾 Saving region to userCity:', regionName);
        dispatch(setState({ key: 'userCity', value: regionName }));
        if (isValidCoordinate(latitude) && isValidCoordinate(longitude)) {
          dispatch(setState({ key: 'latitude', value: latitude }));
          dispatch(setState({ key: 'longitude', value: longitude }));
          console.log('Saved region:', regionName, 'with coordinates:', { latitude, longitude });
        }
        router.back();
        return;
      }
    }

    // If no city or region is selected, just navigate back
    router.back();
  }, [selected, stateData, dispatch]);

  // Render Region Section
  const renderRegionSection = () => {
    const REGION_SECTION_ID = 100; // Use high ID to avoid conflicts with state IDs
    const isExpanded = expandedSections.includes(REGION_SECTION_ID);
    const selectedItems = selected['By Region'] || [];

    return (
      <View>
        <TouchableOpacity
          onPress={() => toggleSection(REGION_SECTION_ID)}
          style={{
            marginBottom: 12,
            backgroundColor: '#29292933',
            paddingVertical: 8,
            paddingHorizontal: 12,
          }}
          className="flex-row justify-between items-center"
        >
          <Typography style={{ color: '#ECECEC' }} size={20} weight="600">
            By Region
          </Typography>
          <Feather
            name={isExpanded ? 'chevron-up' : 'chevron-down'}
            size={32}
            color="#ECECEC"
            style={{ marginRight: 10 }}
          />
        </TouchableOpacity>

        {isExpanded && (
          <View>
            {loadingRegions ? (
              <RegionSkeletonLoader />
            ) : regionData ? (
              ((regionData as unknown) as LocationItem).value.map((val: StateValue, index: number) => {
                const isSelected = selectedItems.some((item) => item.name === val.name);
                const isLastItem = index === ((regionData as unknown) as LocationItem).value.length - 1;

                return (
                  <Pressable
                    onPress={() => handleSelect('By Region', val.name)}
                    key={val.id}
                    className="flex-row items-center justify-between px-3"
                    style={{
                      borderBottomWidth: isLastItem ? 0 : 1,
                      borderBottomColor: Colors.gray.light,
                      paddingBottom: 15,
                      marginBottom: 15,
                    }}
                  >
                    <View className="flex-1">
                      <Typography size={18} weight="400" style={{ color: '#DADADA' }}>
                        {val.name}
                      </Typography>
                    </View>
                    <View
                      className={`h-6 w-6 rounded-[4px] mr-3 items-center justify-center ${isSelected ? 'bg-[#0B5297]' : 'border border-[#292929]'
                        }`}
                    >
                      {isSelected && <MaterialIcons name="done" size={16} color="white" />}
                    </View>
                  </Pressable>
                );
              })
            ) : null}
          </View>
        )}
      </View>
    );
  };

  // Render State Section
  const renderCountrySection = () => {
    const COUNTRY_SECTION_ID = 300; // Use high ID to avoid conflicts with state IDs
    const isSectionExpanded = expandedSections.includes(COUNTRY_SECTION_ID);


    return (
      <View>
        <TouchableOpacity
          onPress={() => toggleSection(COUNTRY_SECTION_ID)}
          style={{
            marginBottom: 12,
            backgroundColor: '#29292933',
            paddingVertical: 8,
            paddingHorizontal: 12,
          }}
          className="flex-row justify-between items-center"
        >
          <Typography style={{ color: '#ECECEC' }} size={20} weight="600">
            By Country
          </Typography>
          <Feather
            name={isSectionExpanded ? 'chevron-up' : 'chevron-down'}
            size={32}
            color="#ECECEC"
            style={{ marginRight: 10 }}
          />
        </TouchableOpacity>

        {isSectionExpanded && (
          <View className='flex-row justify-between px-4 pb-2'>
            <View className='flex-row items-center gap-x-2'>
              <Text style={{ fontSize: 24 }}>🇳🇬</Text>
              <Typography size={18} weight="500" color={Colors.gray.medium}>Nigeria</Typography>
            </View>
            <Pressable
              disabled={true}
              className={`h-6 w-6 rounded-[4px] mr-3 items-center justify-center bg-[#454545] opacity-100`}
            >
              <MaterialIcons name="done" size={16} color="white" />
            </Pressable>
          </View>
        )}
      </View>
    );
  };
  
  const renderStateSection = () => {
    const STATE_SECTION_ID = 200; // Use high ID to avoid conflicts with state IDs
    const isSectionExpanded = expandedSections.includes(STATE_SECTION_ID);

    return (
      <View>
        <TouchableOpacity
          onPress={() => toggleSection(STATE_SECTION_ID)}
          style={{
            marginBottom: 12,
            backgroundColor: '#29292933',
            paddingVertical: 8,
            paddingHorizontal: 12,
          }}
          className="flex-row justify-between items-center"
        >
          <Typography style={{ color: '#ECECEC' }} size={20} weight="600">
            By State
          </Typography>
          <Feather
            name={isSectionExpanded ? 'chevron-up' : 'chevron-down'}
            size={32}
            color="#ECECEC"
            style={{ marginRight: 10 }}
          />
        </TouchableOpacity>

        {isSectionExpanded && (
          <View>
            {loadingStates ? (
              <SkeletonLoader />
            ) : stateData ? (
              reorderedStates?.map((state: StateValue, index: number) => {
                if (state.name === 'All') {
                  return (
                    <Pressable
                      key={state.id}
                      onPress={() => handleSelect('By state', 'All')}
                      className="flex-row items-center justify-between px-3 py-2"
                    >
                      <Typography size={18} weight="500" style={{ color: '#DADADA' }}>
                        {state?.name}
                      </Typography>
                      <View
                        className={`h-6 w-6 rounded-[4px] mr-3 items-center justify-center ${isAllStatesSelected ? 'bg-[#0B5297]' : 'border border-[#292929]'
                          }`}
                      >
                        {isAllStatesSelected && <MaterialIcons name="done" size={16} color="white" />}
                      </View>
                    </Pressable>
                  );
                }

                return (
                  <StateItem
                    key={state?.id}
                    state={state}
                    selectedCities={selected[state.name] || []}
                    isExpanded={expandedSections.includes(state.id)}
                    isLastItem={index === reorderedStates?.length - 1}
                    onToggle={() => toggleSection(state.id)}
                    onSelectCity={(city) => handleSelect(state.name, city)}
                  />
                );
              })
            ) : null}
          </View>
        )}
      </View>
    );
  };

  return (
    <Wrapper paddingH={0} useTopSafeArea={Platform.OS === 'ios' ? false : true} useBottomSafeArea={false}>
      <>
      {Platform.OS === 'ios' && (
          <View
            style={{
              width: '100%',
              alignItems: 'center',
              paddingTop: 8,
              paddingBottom: 4,
            }}
          >
            <View
              style={{
                width: 60,
                height: 5,
                backgroundColor: Colors.gray.medium,
                borderRadius: 3,
              }}
            />
          </View>
        )}
      </>
      <View className="h-full w-full py-[10px] flex-1 bg-primary">
        <View className="flex-row items-center px-3">
        { Platform.OS === "android" && <BackButton handlePress={() => router.back()} otherStyles="width: 10%" />}
          <Typography size={20} weight="700" style={{ marginLeft: 10, color: '#B5B5B5' }}>
            {filterType === 'location' ? 'Filter by location' : 'Location'}
          </Typography>
        </View>

        <View style={{ flex: 1, marginTop: 30 }}>
          {(regionError || stateError) && (
            <Text style={{ color: 'red', fontSize: 14, padding: 10, textAlign: 'center' }}>
              {regionError?.message || stateError?.message || 'Failed to load data'}
            </Text>
          )}

          <ScrollView
            scrollEnabled={!loadingRegions && !loadingStates}
            contentContainerStyle={{ paddingBottom: 200 }}
            showsVerticalScrollIndicator={false}
          >
            {renderCountrySection()}
            {renderRegionSection()}
            {renderStateSection()}
          </ScrollView>
        </View>
      </View>

      <View
        className="flex-row justify-between items-center"
        style={{ position: 'absolute', right: 20, left: 20, bottom: insets.bottom }}
      >
        <AppButton
          variant="secondary"
          title={filterType === 'location' ? 'Discard' : 'Use exact location'}
          height={56}
          disabled={loadingRegions || loadingStates}
          style={{ width: '48%' }}
          handlePress={filterType === 'location' ? () => router.back() : handleUseExactLocation}
        />
        <AppButton
          title="Save"
          style={{ width: '48%' }}
          height={56}
          disabled={loadingRegions || loadingStates}
          handlePress={handleSave}
        />
      </View>
    </Wrapper>
  );
};

const FilterLocation = () => (
  <FilterLocationInner />
);

export default FilterLocation;



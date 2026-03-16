import { useQuery } from '@tanstack/react-query';

export interface LocationItem {
  id: number;
  label: string;
  value: StateValue[];
}

export interface StateValue {
  id: number;
  name: string;
  cities?: City[];
  lat?: number;
  lng?: number;
}

export interface City {
  name: string;
  lat?: number;
  lng?: number;
}

// API Response interfaces
interface ApiRegion {
  id: number;
  name: string;
  code: string;
  states: ApiState[];
}

interface ApiState {
  id: number;
  region_id: number;
  name: string;
  iso2: string;
  country_code: string;
  latitude: string;
  longitude: string;
  cities: ApiCity[];
}

interface ApiCity {
  id: number;
  lga_id: number | null;
  state_id: number;
  name: string;
  latitude: string;
  longitude: string;
}

interface ApiResponse {
  success: boolean;
  message: string;
  data: ApiRegion[];
}

// Fetch regions with coordinates
export const useRegions = () => {
  return useQuery<LocationItem>({
    queryKey: ['regions'],
    queryFn: async (): Promise<LocationItem> => {
      const response = await fetch('https://api.kudicall.com/v1/regions?include=states,lgas,cities');
      if (!response.ok) {
        throw new Error(`Regions fetch failed: ${response.status}`);
      }

      const apiData: ApiResponse = await response.json();
      const regionsData = apiData.data || [];

      // Transform API regions to StateValue format
      const regionValues: StateValue[] = regionsData.map((region: ApiRegion) => {
        // Try to get coordinates from first state if available
        const firstState = region.states?.[0];
        const lat = firstState?.latitude ? parseFloat(firstState.latitude) : undefined;
        const lng = firstState?.longitude ? parseFloat(firstState.longitude) : undefined;

        return {
          id: region.id,
          name: region.name,
          lat,
          lng,
        };
      });

      return {
        id: 1,
        label: 'By region',
        value: regionValues,
      } as LocationItem;
    },
    staleTime: 1000 * 60 * 60 * 24, // 24 hours
    gcTime: 1000 * 60 * 60 * 24 * 7, // 7 days
    retry: 1,
  });
};

// Fetch states with cities
export const useStates = () => {
  return useQuery<LocationItem>({
    queryKey: ['states'],
    queryFn: async (): Promise<LocationItem> => {
      const response = await fetch('https://api.kudicall.com/v1/regions?include=states,lgas,cities');
      if (!response.ok) {
        throw new Error(`States fetch failed: ${response.status}`);
      }

      const apiData: ApiResponse = await response.json();
      const regionsData = apiData.data || [];

      // Flatten all states from all regions
      const allStates: StateValue[] = [];
      
      regionsData.forEach((region: ApiRegion) => {
        region.states?.forEach((state: ApiState) => {
          // Transform cities from API format to City format
          const cities: City[] = state.cities?.map((city: ApiCity) => ({
            name: city.name,
            lat: city.latitude ? parseFloat(city.latitude) : undefined,
            lng: city.longitude ? parseFloat(city.longitude) : undefined,
          })) || [];

          // Add "All cities" option at the beginning if there are cities
          const citiesWithAll = cities.length > 0 
            ? [{ name: 'All cities', lat: state.latitude ? parseFloat(state.latitude) : undefined, lng: state.longitude ? parseFloat(state.longitude) : undefined }, ...cities]
            : [];

          allStates.push({
            id: state.id,
            name: state.name,
            cities: citiesWithAll.length > 0 ? citiesWithAll : undefined,
            lat: state.latitude ? parseFloat(state.latitude) : undefined,
            lng: state.longitude ? parseFloat(state.longitude) : undefined,
          });
        });
      });

      return {
        id: 2,
        label: 'By state',
        value: [{ id: 0, name: 'All' }, ...allStates] as StateValue[],
      } as LocationItem;
    },
    staleTime: 1000 * 60 * 60 * 24,  // 24 hours
    gcTime: 1000 * 60 * 60 * 24 * 7,  // 7 days
    retry: 1,
  });
};


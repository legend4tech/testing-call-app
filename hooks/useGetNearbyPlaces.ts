import { useQuery } from '@tanstack/react-query';

export interface NearbyPlace {
  place_id: string;
  name: string;
  vicinity?: string;
  types?: string[];
  geometry?: {
    location: {
      lat: number;
      lng: number;
    };
  };
  icon?: string;
}

interface UseGetNearbyPlacesProps {
  lat: number | null;
  lng: number | null;
  radius?: number; // in meters, default 1000 (1km)
  type?: string; // e.g., 'gas_station', 'store', 'school', etc. Leave empty for all types
}

const useGetNearbyPlaces = ({ lat, lng, radius = 2000, type }: UseGetNearbyPlacesProps) => {
  const { data, isPending, error } = useQuery({
    queryKey: ['nearbyPlaces', lat, lng, radius, type],
    enabled: !!lat && !!lng,
    queryFn: async () => {
      const key = process.env.EXPO_PUBLIC_MAP_KEY;
      if (!key) {
        console.error('❌ Google Maps API key not configured');
        throw new Error('Google Maps API key not configured');
      }

      // Build the API URL
      let url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${lat},${lng}&radius=${radius}&key=${key}`;
      
      // Add type filter if specified
      if (type) {
        url += `&type=${type}`;
      }

      console.log('🔍 Fetching nearby places:', { lat, lng, radius, type, url: url.replace(key, 'API_KEY') });

      const response = await fetch(url);
      const result = await response.json();

      console.log('📍 Google Places API Response:', {
        status: result.status,
        resultsCount: result.results?.length || 0,
        results: result.results?.slice(0, 3).map((p: any) => ({
          name: p.name,
          vicinity: p.vicinity,
          types: p.types,
        })),
        fullResponse: result,
      });

      if (result.status === 'OK' && result.results) {
        const places = result.results.map((place: any) => ({
          place_id: place.place_id,
          name: place.name,
          vicinity: place.vicinity,
          types: place.types || [],
          geometry: place.geometry,
          icon: place.icon,
        })) as NearbyPlace[];

        console.log('✅ Processed nearby places:', places);
        return places;
      }

      if (result.status === 'ZERO_RESULTS') {
        console.log('⚠️ No places found nearby');
        return [];
      }

      console.error('❌ Google Places API error:', result.status, result.error_message);
      return [];
    },
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  return { data: data || [], isPending, error };
};

export default useGetNearbyPlaces;


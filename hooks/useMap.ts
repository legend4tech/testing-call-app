import showToast from "@/helpers/utils/showToast";

interface Coordinates {
  latitude: number;
  longitude: number;
}
export const getCoordinatesFromAddress = async (address: string): Promise<Coordinates> => {
  try {
    const key = process.env.EXPO_PUBLIC_MAP_KEY;
    if (!key) {
      throw new Error('Map API key is not configured');
    }

    const encodedAddress = encodeURIComponent(address);
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?address=${encodedAddress}&key=${key}`
    );

    if (!response.ok) {
      throw new Error(`Geocoding request failed: ${response.statusText}`);
    }

    const data = await response.json();

    if (data.status !== 'OK') {
      throw new Error(`Geocoding failed: ${data.status}`);
    }

    if (!data.results?.[0]?.geometry?.location) {
      throw new Error('No location data found in geocoding response');
    }

    const { lat, lng } = data.results[0].geometry.location;
    return {
      latitude: lat,
      longitude: lng
    };
  } catch (error) {
    console.error('Error getting coordinates:', error);
    showToast('error', error instanceof Error ? error.message : 'Failed to get coordinates');
    throw error;
  }
};

export const getAddressFromCoordinates = async (latitude: number, longitude: number) => {
  try {
    const key = process.env.EXPO_PUBLIC_MAP_KEY;
    if (!key) {
      throw new Error('Map API key is not configured');
    }

    const response = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${key}`
    );
    
    if (!response.ok) {
      throw new Error(`Failed to fetch address: ${response.statusText}`);
    }

    const data = await response.json();
    if (data.status === 'ZERO_RESULTS') {
      throw new Error('No address found for these coordinates');
    }
    
    if (data.results?.[0]?.formatted_address) {
      return data.results[0].formatted_address;
    } else {
      throw new Error('Invalid address data received');
    }
  } catch (error) {
    console.error('Error getting address:', error);
    showToast('error', error instanceof Error ? error.message : 'Failed to get address');
  }
};
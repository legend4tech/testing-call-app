import { useState } from "react";

interface FoodDetectionResult {
  food_description: string;
  image_url: string;
  image_id: string;
  detected_at: string;
}

interface FoodDetectionResponse {
  success: boolean;
  message: string;
  data: FoodDetectionResult;
}

export const useFoodDetection = () => {
  const [loading, setLoading] = useState(false);
  const [detectionResult, setDetectionResult] = useState<FoodDetectionResult | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);

  const detectFood = async (imageUri: string): Promise<FoodDetectionResult | null> => {
    try {
      setLoading(true);
      setImageError(null); // Clear previous errors
      
      // Validate file type from URI
      const extension = imageUri.split('.').pop()?.toLowerCase();
      const supportedTypes = ['jpg', 'jpeg', 'png', 'webp'];
      
      if (!extension || !supportedTypes.includes(extension)) {
        setImageError("Unsupported file type. Please use JPG, PNG, or WebP");
        return null;
      }

      const formData = new FormData();
      
      // Create proper file object for React Native using URI
      formData.append('image', {
        uri: imageUri,
        name: `food-image.${extension}`,
        type: `image/${extension === 'jpg' ? 'jpeg' : extension}`,
      } as any);

      const response = await fetch('https://api.kudicall.com/v1/food-detection/detect', {
        method: 'POST',
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        body: formData,
      });

      const res: FoodDetectionResponse = await response.json();

      if (res && res.success) {
        setDetectionResult(res.data);
        return res.data;
      } else {
        setImageError("Failed to search by image.");
        return null;
      }
    } catch (error) {
      console.error("Food detection error:", error);
      setImageError("Error detecting image");
      return null;
    } finally {
      setLoading(false);
    }
  };

  const clearResult = () => {
    setDetectionResult(null);
  };

  const clearError = () => {
    setImageError(null);
  };

  return {
    detectFood,
    clearResult,
    clearError,
    loading,
    detectionResult,
    imageError,
    setImageError,
  };
};
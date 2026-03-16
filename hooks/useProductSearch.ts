import { useState } from 'react';

export const useProductSearch = () => {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Personal function for product search API call
  const searchProductsAPI = async (naturalQuery: string) => {
    const encodedQuery = encodeURIComponent(naturalQuery);
    const primaryUrl = `https://api.kudicall.com/v1/search/products?natural_query=${encodedQuery}`;
    const fallbackUrl = `https://api.kudicall.com/v1/search/products/enhanced?keyword=${encodedQuery}`;
    
    
    try {
      // Try primary API first
      const primaryResponse = await fetch(primaryUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (primaryResponse.ok) {
        const primaryData = await primaryResponse.json();
        
        
        // Check if the response indicates success
        if (primaryData?.success) {
          return primaryData;
        }
      }
      
      // If primary API fails (503, quota finished, or success=false), try fallback
      
      const fallbackResponse = await fetch(fallbackUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!fallbackResponse.ok) {
        throw new Error(`Both APIs failed. Fallback HTTP error! status: ${fallbackResponse.status}`);
      }

      const fallbackData = await fallbackResponse.json();
      
      return fallbackData;
      
    } catch (error) {
      console.error("Both API endpoints failed:", error);
      throw error;
    }
  };

  const searchProducts = async (naturalQuery: string): Promise<any[] | null> => {
    try {
      setLoading(true);
      setError(null);

      if (!naturalQuery.trim()) {
        setError("Search query cannot be empty");
        return null;
      }

      // Use the personal API function with fallback logic
      const response = await searchProductsAPI(naturalQuery);

      if (response?.success) {
        setResults(response.data.products || response.data || []);
        return response.data.products || response.data || [];
      } else {
        // Only set "No products found" if both APIs returned successfully but with no results
        setError("No products found");
        setResults([]);
        return null;
      }
    } catch (error) {
      console.error("Both product search APIs failed:", error);
      // Only show error message after both APIs have been tried
      setError("Unable to search products. Please try again later.");
      setResults([]);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const clearResults = () => {
    setResults([]);
    setError(null);
  };

  return {
    searchProducts,
    clearResults,
    loading,
    results,
    error,
    setError,
  };
};
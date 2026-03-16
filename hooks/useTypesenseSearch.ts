// // Create this file at: hooks/useTypesenseSearch.ts
// // Or if you have a different hooks structure: hooks/useTypesenseSearch.tsx

// import { useEffect, useState } from 'react';
// import debounce from 'lodash/debounce';
// // Configuration - Replace with your actual values or use environment variables
// const TYPESENSE_API_KEY = 'p2QVd3WnhON0U5cjlqeE9mVg98wCuK0sEu98Kn8xz7CopA';
// const TYPESENSE_URL = 'https://dev.kudicall.com/collections/products/documents/search';

// // TypeScript interfaces
// interface TypesenseSearchParams {
//   query: string;
//   perPage?: number;
//   enabled?: boolean;
// }

// interface TypesenseDocument {
//   id: string;
//   product_name?: string;
//   description?: string;
//   [key: string]: any; // Allow other fields from your Typesense schema
// }

// interface TypesenseSearchResult {
//   data: TypesenseDocument[] | null;
//   isPending: boolean;
//   error: Error | null;
// }

// /**
//  * Hook to search Typesense
//  * @param query - Search query string
//  * @param perPage - Number of results per page (default: 10)
//  * @param enabled - Whether to enable the search (default: true)
//  */
// export const useTypesenseSearch = ({ 
//   query, 
//   perPage = 10,
//   enabled = true 
// }: TypesenseSearchParams): TypesenseSearchResult => {
//   const [data, setData] = useState<TypesenseDocument[] | null>(null);
//   const [isPending, setIsPending] = useState(false);
//   const [error, setError] = useState<Error | null>(null);

//   useEffect(() => {
//     // Don't search if disabled or query is empty
//     if (!enabled || !query || query.trim().length === 0) {
//       setData(null);
//       setIsPending(false);
//       return;
//     }

//     const searchTypesense = async () => {
//       setIsPending(true);
//       setError(null);

//       try {
//         // Build query parameters
//         const params = new URLSearchParams({
//           q: query,
//           query_by: 'product_name,description',
//           per_page: perPage.toString(),
//         });

//         const response = await fetch(`${TYPESENSE_URL}?${params.toString()}`, {
//           method: 'GET',
//           headers: {
//             'X-TYPESENSE-API-KEY': TYPESENSE_API_KEY,
//           },
//         });

//         if (!response.ok) {
//           throw new Error(`Typesense search failed: ${response.statusText}`);
//         }

//         const result = await response.json();
        
//         // Extract hits from Typesense response
//         const hits = result?.hits?.map((hit: any) => hit.document) || [];
//         setData(hits);
//       } catch (err) {
//         console.error('Typesense search error:', err);
//         setError(err instanceof Error ? err : new Error('Unknown error'));
//         setData(null);
//       } finally {
//         setIsPending(false);
//       }
//     };

//     searchTypesense();
//   }, [query, perPage, enabled]);

//   return { data, isPending, error };
// };

// /**
//  * Alternative: Manual search function for one-off searches
//  * @param query - Search query string
//  * @param perPage - Number of results per page
//  */
// export const searchTypesense = async (
//   query: string, 
//   perPage: number = 10
// ): Promise<TypesenseDocument[]> => {
//   try {
//     const params = new URLSearchParams({
//       q: query,
//       query_by: 'product_name,description',
//       per_page: perPage.toString(),
//     });

//     const response = await fetch(`${TYPESENSE_URL}?${params.toString()}`, {
//       method: 'GET',
//       headers: {
//         'X-TYPESENSE-API-KEY': TYPESENSE_API_KEY,
//       },
//     });

//     if (!response.ok) {
//       throw new Error(`Typesense search failed: ${response.statusText}`);
//     }

//     const result = await response.json();
//     return result?.hits?.map((hit: any) => hit.document) || [];
//   } catch (error) {
//     console.error('Typesense search error:', error);
//     throw error;
//   }
// };

// export default useTypesenseSearch;
// hooks/useTypesenseSearch.ts
import debounce from 'lodash/debounce';
import { useCallback, useEffect, useState } from 'react';

// Configuration - Replace with your actual values or use environment variables
const TYPESENSE_API_KEY = 'p2QVd3WnhON0U5cjlqeE9mVg98wCuK0sEu98Kn8xz7CopA';
const TYPESENSE_URL = 'https://dev.kudicall.com/collections/products/documents/search';

// TypeScript interfaces
interface TypesenseSearchParams {
  query: string;
  perPage?: number;
  latitude?:number;
  longitude?:number
  enabled?: boolean;
  delay?: number; // debounce delay in ms
}

interface TypesenseDocument {
  id: string;
  product_name?: string;
  description?: string;
  [key: string]: any;
}

interface TypesenseSearchResult {
  data: TypesenseDocument[] | null;
  isPending: boolean;
  error: Error | null;
}

/**
 * Hook to search Typesense with lodash debounce
 */
export const useTypesenseSearch = ({
  query,
  perPage = 10,
  enabled = true,
  delay = 500,
  latitude,
  longitude
}: TypesenseSearchParams): TypesenseSearchResult => {
  const [data, setData] = useState<TypesenseDocument[] | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  // Actual search function
  const searchTypesense = useCallback(
    async (searchQuery: string) => {
      if (!enabled || !searchQuery.trim()) {
        setData(null);
        setIsPending(false);
        return;
      }

      setIsPending(true);
      setError(null);

      try {
        const params = new URLSearchParams({
          q: searchQuery,
          query_by: 'product_name,description',
          per_page: perPage.toString(),
        });

//         }
        const response = await fetch(`${TYPESENSE_URL}?${params.toString()}`, {
          method: 'GET',
          headers: {
            'X-TYPESENSE-API-KEY': TYPESENSE_API_KEY,
          },
        });

        if (!response.ok) {
          throw new Error(`Typesense search failed: ${response.statusText}`);
        }

        const result = await response.json();
        const hits = result?.hits?.map((hit: any) => hit.document) || [];
        setData(hits);
      } catch (err) {
        console.error('Typesense search error:', err);
        setError(err instanceof Error ? err : new Error('Unknown error'));
        setData(null);
      } finally {
        setIsPending(false);
      }
    },
    [enabled, perPage]
  );

  // Create a debounced version that only fires after delay
  const debouncedSearch = useCallback(debounce(searchTypesense, delay), [searchTypesense, delay]);

  // Run search when query changes
  useEffect(() => {
    if (!enabled) return;

    debouncedSearch(query);

    // Cancel any pending debounce when component unmounts or query changes
    return () => {
      debouncedSearch.cancel();
    };
  }, [query, enabled, debouncedSearch]);

  return { data, isPending, error };
};

export default useTypesenseSearch;

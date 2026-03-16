import { apiCall } from '@/helpers/utils/request'
import { useQuery } from '@tanstack/react-query'

interface UseGetVendorsByCategoryProps {
  lat: number | undefined
  lng: number | undefined
  categoryNames?: string[]
  excludeStoreId?: string
}

const useGetVendorsByCategory = ({ lat, lng, categoryNames = [], excludeStoreId }: UseGetVendorsByCategoryProps) => {
  // Create keywords string from category names
  const keywords = categoryNames.length > 0 
    ? categoryNames.join(',')
    : '';

  const { data, isPending } = useQuery({
    queryKey: ["vendorsByCategory", keywords, lat, lng, excludeStoreId],
    enabled: !!lat && !!lng && keywords.length > 0,
    queryFn: () => apiCall(
      `/recommendations/vendors/keywords?keywords=${encodeURIComponent(keywords)}&latitude=${lat}&longitude=${lng}&max_distance_km=15&limit=50&offset=0`,
      "GET"
    )
  })

  // Filter out the current store if excludeStoreId is provided
  const filteredData = data?.data?.items 
    ? {
        ...data,
        data: {
          ...data.data,
          items: excludeStoreId 
            ? data.data.items.filter((vendor: any) => vendor?.id?.toString() !== excludeStoreId.toString())
            : data.data.items
        }
      }
    : data;

  return { data: filteredData, isPending }
}

export default useGetVendorsByCategory



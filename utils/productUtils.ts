/**
 * Utility functions for product-related operations
 * Ensures consistent product ID extraction across the application
 */

/**
 * Extracts product ID from various product structures
 * Handles different API response formats:
 * - { product: { id: "123" } }
 * - { product_id: "123" }
 * - { id: "123" }
 * - Direct product object with id
 * 
 * @param product - Product object in any format
 * @returns Normalized product ID as string, or null if not found
 */
export const extractProductId = (product: any): string | null => {
  if (!product) return null;
  
  // Try all possible ID locations in order of priority
  // Check nested product.id first, then product_id, then id
  const id = product?.product?.id || 
             product?.product?.product_id ||
             product?.product_id || 
             product?.id;
  
  // Return normalized string ID or null
  // Handle edge cases like empty strings, 0, etc.
  if (id === null || id === undefined || id === '') {
    return null;
  }
  
  return String(id);
};

/**
 * Normalizes an ID to string format for consistent comparison
 * Handles number, string, null, and undefined values
 * 
 * @param id - ID in any format
 * @returns Normalized ID as string, or null if invalid
 */
export const normalizeProductId = (id: any): string | null => {
  if (id === null || id === undefined) return null;
  return String(id);
};

/**
 * Compares two product IDs for equality
 * Handles type mismatches (number vs string)
 * 
 * @param id1 - First product ID
 * @param id2 - Second product ID
 * @returns True if IDs match, false otherwise
 */
export const compareProductIds = (id1: any, id2: any): boolean => {
  const normalized1 = normalizeProductId(id1);
  const normalized2 = normalizeProductId(id2);
  
  if (!normalized1 || !normalized2) return false;
  
  return normalized1 === normalized2;
};


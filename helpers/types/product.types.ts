// Define the Product interface (adjust based on your actual product fields)
export interface Product {
  id: string;
  name: string;
  price: number;
  // Add other fields as needed
}

// Define the shape of the API response's data property
export interface StoreProductsResponse {
  products: Product[];
}

// Define the ApiResponse structure based on the log
export interface ProductApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}

// Define the structure of the infinite query data
export interface InfiniteQueryData {
  pages: Array<ProductApiResponse<StoreProductsResponse>>;
  pageParams: Array<number>;
}
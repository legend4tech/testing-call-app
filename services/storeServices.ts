import { BASE_URL } from "@/config/axiosInstance";
import { StoreDataType } from "@/helpers/types/store/store.types";
import { apiCall, handleError, makeRequest } from "@/helpers/utils/request";

import { getData } from "@/helpers/utils/storage";
import * as ImageManipulator from "expo-image-manipulator";

import { compressImage } from "@/helpers/utils/utils";
import axios from "axios";
import * as FileSystem from "expo-file-system/legacy";
import { Platform } from "react-native";
type ImageLike = {
	uri?: string;
	url?: string;
	fileName?: string | null | undefined;
};
export interface storeProductType {
	userPayload: Record<string, any>;
	Images: ImageLike[];
	productId?: number;
	storeId?: string;
}
export interface storeServiceType {
	userPayload: Record<string, any>;
	images: ImageLike[];
	storeId?: string | undefined;
	serviceId?: number | string;
	packageImages?: ImageLike[];
	removeImages?: string[];
}
// Better MIME type detection
const getImageMimeType = (uri: string) => {
	const extension = uri.split(".").pop()?.toLowerCase();
	switch (extension) {
		case "jpg":
		case "jpeg":
			return "image/jpeg";
		case "png":
			return "image/png";
		case "gif":
			return "image/gif";
		case "webp":
			return "image/webp";
		default:
			return "image/jpeg";
	}
};

// Use it in the loop

export const createStore = async (data: StoreDataType) => {
	return makeRequest("POST", "/stores", data);
};

export const uploadBannerImage = async (compressedImage: ImageManipulator.ImageResult) => {
	try {
		const token = await getData("userToken");

		const result = await apiCall("/stores/banner/upload-url", "GET");

		const { upload_url, image_id } = result?.data;

		if (!upload_url || !image_id) {
			throw new Error("Upload URL or image_id not received from server");
		}

		// STEP 2: Ensure the file exists locally
		const fileInfo = await FileSystem.getInfoAsync(compressedImage.uri);
		if (!fileInfo.exists) {
			throw new Error("File not found at " + compressedImage.uri);
		}

		// STEP 3: Upload using fetch + FormData (recommended for Cloudflare)
		const formData = new FormData();
		formData.append("file", {
			uri: compressedImage.uri,
			type: "image/jpeg", // or "image/png" depending on the image
			name: "banner.jpg",
		} as any);

		const uploadResponse = await fetch(upload_url, {
			method: "POST",
			body: formData,
		});

		if (!uploadResponse.ok) {
			const errorText = await uploadResponse.text();
			console.error("Upload failed:", errorText);
			throw new Error("Failed to upload image to Cloudflare");
		}

		// STEP 4: Return the image_id to pass into createStore
		return image_id;
	} catch (error: any) {
		console.error(" Error uploading banner image:", error.message);
		handleError(error);
		throw error;
	}
};

export const uploadStoreProfileImage = async (compressedImage: ImageManipulator.ImageResult) => {
	try {
		const result = await apiCall("/stores/logo/upload-url", "GET");

		const { upload_url, image_id } = result?.data;

		if (!upload_url || !image_id) {
			throw new Error("Upload URL or image_id not received from server");
		}

		// STEP 2: Ensure the file exists locally
		const fileInfo = await FileSystem.getInfoAsync(compressedImage.uri);
		if (!fileInfo.exists) {
			throw new Error("File not found at " + compressedImage.uri);
		}

		// STEP 3: Upload using fetch + FormData (recommended for Cloudflare)
		const formData = new FormData();
		formData.append("file", {
			uri: compressedImage.uri,
			type: "image/jpeg",
			name: "banner.jpg",
		} as any);

		const uploadResponse = await fetch(upload_url, {
			method: "POST",
			body: formData,
		});

		if (!uploadResponse.ok) {
			const errorText = await uploadResponse.text();
			console.error("Upload failed:", errorText);
			throw new Error("Failed to upload image to Cloudflare");
		}

		// STEP 4: Return the image_id to pass into createStore
		return image_id;
	} catch (error: any) {
		console.error(" Error uploading banner image:", error.message);
		handleError(error);
		throw error;
	}
};

// export const uploadStoreProducts = async ({
//   userPayload,
//   Images,
//   productId,
// }: storeProductType) => {

//   if (!Images || !userPayload) return;

//   try {
//     const token = (await getData("userToken")) as string;
//     const formData = new FormData();

//     formData.append("product_data", JSON.stringify(userPayload));

//     // Add debug logging
//     console.log("=== UPLOAD DEBUG ===");
//     console.log("Platform:", Platform.OS);
//     console.log("Images count:", Images?.length);
//     console.log("Product ID:", productId);

//     for (const image of Images) {
//       const compressed = await compressImage(image.uri as string);
//       // const mimeType = mime.lookup(compressed.uri) || "image/jpeg";
//       const mimeType = getImageMimeType(compressed.uri);
//       // Android-specific URI handling
//       const imageFile = {
//         uri: Platform.OS === 'android'
//           ? compressed.uri
//           : compressed.uri.replace('file://', ''),
//         name: image.fileName || `image_${Date.now()}.jpg`,
//         type: mimeType,
//       };

//       console.log("Image file:", imageFile);
//       formData.append("images", imageFile as any);
//     }

//     const endpoint = productId
//       ? `${BASE_URL}/products/${productId}`
//       : `${BASE_URL}/products`;

//     const method = productId ? "put" : "post";

//     // Android-specific fix: Explicitly set multipart header
//     const response = await axios[method](endpoint, formData, {
//       headers: {
//         Authorization: `Bearer ${token}`,
//         // 'Content-Type': 'multipart/form-data',
//       },
//       timeout: 60000,

//       // Android-specific axios config
//       transformRequest: [(data, headers) => {
//         // Ensure multipart is preserved
//         if (Platform.OS === 'android') {
//           headers['Content-Type'] = 'multipart/form-data';
//         }
//         return data;
//       }],
//     });

//     console.log("Success:", response.data);
//     return response.data;

//   } catch (error: any) {
//     console.error("=== UPLOAD ERROR ===");
//     console.error("Error message:", error.message);
//     console.error("Error response:", error.response?.data);
//     console.error("Status code:", error.response?.status);
//     console.error("Request config:", error.config);

//     throw error
//   }
// };

export const uploadStoreProducts = async ({ userPayload, Images, productId, storeId }: storeProductType) => {
	if (!userPayload) {
		throw new Error("Product data is required");
	}

	// CRITICAL: For new products, images are REQUIRED
	if (!productId && (!Images || !Array.isArray(Images) || Images.length === 0)) {
		console.error("❌ [PRODUCT UPLOAD] BLOCKED: New product requires images but none provided");
		throw new Error("At least one image is required to create a product. Please add an image and try again.");
	}

	console.log("📤 [PRODUCT UPLOAD] Starting upload...", {
		isEdit: !!productId,
		productId,
		imagesCount: Images?.length || 0,
		productName: userPayload.product_name,
		storeId,
	});

	try {
		const token = (await getData("userToken")) as string;
		if (!token) {
			throw new Error("Authentication token is missing");
		}

		const formData = new FormData();

		formData.append("product_data", JSON.stringify(userPayload));

		console.log("📦 [PRODUCT UPLOAD] Product data being sent:", JSON.stringify(userPayload, null, 2));

		// Only append images if they exist and are not empty
		if (Images && Array.isArray(Images) && Images.length > 0) {
			console.log(`🖼️ [PRODUCT UPLOAD] Processing ${Images.length} image(s)...`);
			for (let index = 0; index < Images.length; index++) {
				const image = Images[index];
				const compressed = await compressImage(image.uri as string);

				// Better MIME type handling
				let mimeType = "image/jpeg"; // default fallback

				if (compressed.uri) {
					const extension = compressed.uri.split(".").pop()?.toLowerCase();
					if (extension === "png") mimeType = "image/png";
					else if (extension === "jpg" || extension === "jpeg") mimeType = "image/jpeg";
					else if (extension === "webp") mimeType = "image/webp";
				}

				// Platform-specific URI handling
				let fixedUri = compressed.uri;

				if (Platform.OS === "android") {
					// Android: Ensure proper file:// prefix
					if (!fixedUri.startsWith("file://")) {
						fixedUri = `file://${fixedUri.replace("file://", "")}`;
					}
				} else if (Platform.OS === "ios") {
					// iOS: Remove file:// prefix if present
					fixedUri = fixedUri.replace("file://", "");
				}

				const imageFile = {
					uri: fixedUri,
					name: image.fileName || `image_${Date.now()}_${Math.random().toString(36).substr(2, 9)}.${mimeType.split("/")[1]}`,
					type: mimeType,
				};

				formData.append("images", imageFile as any);
				console.log(`✅ [PRODUCT UPLOAD] Image ${index + 1}/${Images.length} prepared:`, {
					name: imageFile.name,
					type: imageFile.type,
					hasUri: !!imageFile.uri,
				});
			}
			console.log(`✅ [PRODUCT UPLOAD] All ${Images.length} image(s) added to formData`);
		} else {
			console.warn("⚠️ [PRODUCT UPLOAD] No images provided - this should not happen for new products");
		}

		const endpoint = productId ? `${BASE_URL}/products/${productId}?store_id=${storeId}` : `${BASE_URL}/products?store_id=${storeId}`;

		const method = productId ? "put" : "post";

		console.log(`🚀 [PRODUCT UPLOAD] Making ${method.toUpperCase()} request to:`, endpoint);

		// Platform-specific headers
		const headers: any = {
			Authorization: `Bearer ${token}`,
		};

		// Only add Content-Type for Android
		// iOS handles it automatically and adding it causes issues
		if (Platform.OS === "android") {
			headers["Content-Type"] = "multipart/form-data";
		}

		// Log request details for debugging (only in development)

		const response = await axios[method](endpoint, formData, {
			headers,
			timeout: method.toLowerCase() === "post" ? 60000 : 120000, // 60 seconds for POST (file uploads), longer for PUT
			maxContentLength: Infinity,
			maxBodyLength: Infinity,
		});

		const responseData = response.data;

		console.log("📥 [PRODUCT UPLOAD] Response received:", {
			success: responseData?.success,
			message: responseData?.message,
			hasData: !!responseData?.data,
			productId: responseData?.data?.product?.id || responseData?.data?.id,
			imagesCount: responseData?.data?.product?.images?.length || responseData?.data?.images?.length || 0,
		});

		// Log full response for debugging
		console.log("📥 [PRODUCT UPLOAD] Full response data:", JSON.stringify(responseData, null, 2));

	
		// CRITICAL: Check if response indicates image upload failure even if success is true
		// The backend might create the item first, then upload images, and return success even if images fail
		if (responseData?.success) {
			const responseMessage = (responseData?.message || "").toLowerCase();

			// If success is true but message explicitly indicates image upload failure, treat as error
			if (
				responseMessage.includes("image") &&
				(responseMessage.includes("fail") ||
					responseMessage.includes("error") ||
					responseMessage.includes("cloudflare") ||
					responseMessage.includes("external service error") ||
					responseMessage.includes("403") ||
					responseMessage.includes("forbidden"))
			) {
				console.error("❌ [PRODUCT UPLOAD] Image upload failure detected in success response:", responseMessage);
				throw new Error("Image upload failed. Please try again or use a different image. The product was not created.");
			}

			// For new products, check if images are in response (but don't fail if they're not - API might not return them)
			if (!productId && Images && Images.length > 0) {
				const productData = responseData?.data?.product || responseData?.data;
				const responseImages = productData?.images || [];

				console.log("🔍 [PRODUCT UPLOAD] Verifying images in response:", {
					sentImagesCount: Images.length,
					receivedImagesCount: responseImages.length,
					productId: productData?.id,
					hasImages: responseImages.length > 0,
				});

				// Only log a warning if images aren't in response, but don't throw error
				// The API might successfully upload images but not include them in the response
				// We trust the API response success status and message
				if (productData && (!productData.images || productData.images.length === 0)) {
					console.warn("⚠️ [PRODUCT UPLOAD] Images not found in response, but product was created successfully.");
					console.warn("⚠️ [PRODUCT UPLOAD] This may be normal if the API doesn't return images in the response.");
					console.warn("⚠️ [PRODUCT UPLOAD] Product data:", JSON.stringify(productData, null, 2));
					// Don't throw error - trust the API success response
				} else {
					console.log("✅ [PRODUCT UPLOAD] Images confirmed in response");
				}
			}
		}

		console.log("✅ [PRODUCT UPLOAD] Upload successful");
		return responseData;
	} catch (error: any) {
		console.error("❌ [PRODUCT UPLOAD] Error occurred:", {
			message: error?.message,
			status: error?.response?.status,
			hasResponse: !!error?.response,
		});

		if (error.response?.data) {
			console.error("❌ [PRODUCT UPLOAD] Server error details:", JSON.stringify(error.response.data, null, 2));

			// Extract and log more specific error messages
			const errorData = error.response.data;
			if (errorData?.message) {
				console.error("Error message from server:", errorData.message);

				// Check if error is related to image upload
				const errorMessage = errorData.message.toLowerCase();
				if (
					errorMessage.includes("image") ||
					errorMessage.includes("upload") ||
					errorMessage.includes("cloudflare") ||
					errorMessage.includes("external service error")
				) {
					const imageUploadError = new Error("Image upload failed. Please try again or use a different image. The product was not created.");
					console.error("🚫 [PRODUCT UPLOAD] Throwing image upload error - product was NOT created:", imageUploadError.message);
					throw imageUploadError;
				}
			}
			if (errorData?.errors) {
				console.error("Validation errors:", JSON.stringify(errorData.errors, null, 2));
			}
		}

		// Provide more helpful error messages
		if (error.code === "ECONNABORTED") {
			throw new Error("Request timeout. Please check your internet connection and try again.");
		} else if (error.response?.status === 400) {
			const errorMsg = error.response?.data?.message || "Invalid product data. Please check all fields.";
			throw new Error(errorMsg);
		} else if (error.response?.status === 401) {
			throw new Error("Authentication failed. Please log in again.");
		} else if (error.response?.status === 403) {
			// 403 often indicates image upload permission issues
			const errorMsg = error.response?.data?.message || "Image upload failed due to permission error. Please try again or use a different image.";
			throw new Error(errorMsg);
		} else if (error.response?.status === 404) {
			throw new Error("Product not found. Please refresh and try again.");
		} else if (error.response?.status >= 500) {
			const errorMsg = error.response?.data?.message || "Server error. Please try again later.";
			// Check if it's an image upload error
			if (errorMsg.toLowerCase().includes("image") || errorMsg.toLowerCase().includes("upload")) {
				const imageUploadError = new Error("Image upload failed. Please try again or use a different image. The product was not created.");
				console.error("🚫 [PRODUCT UPLOAD] Throwing image upload error (500+) - product was NOT created:", imageUploadError.message);
				throw imageUploadError;
			}
			throw new Error(errorMsg);
		}

		throw error;
	}
};

export const uploadStoreServices = async ({ userPayload, images, storeId, serviceId, packageImages, removeImages }: storeServiceType) => {
	// Better validation with proper error messages
	if (!userPayload) {
		throw new Error("Service data is required");
	}

	// CRITICAL: For new services, images are REQUIRED
	if (!serviceId && (!images || images.length === 0)) {
		console.error("❌ [SERVICE UPLOAD] BLOCKED: New service requires images but none provided");
		throw new Error("At least one image is required to create a service. Please add an image and try again.");
	}

	console.log("📤 [SERVICE UPLOAD] Starting upload...", {
		isEdit: !!serviceId,
		serviceId,
		imagesCount: images?.length || 0,
		serviceName: userPayload.service_name,
		storeId,
	});

	try {
		const token = (await getData("userToken")) as string;
		if (!token) {
			throw new Error("Authentication token not found");
		}
		const formData = new FormData();

		// Format packages according to API spec
		const formattedPackages =
			userPayload.packages?.map((pkg: any) => {
				// For updates: include id if it exists (number), otherwise null for new packages
				const packageData: any = {
					package_name: pkg.name || pkg.package_name,
					package_description: pkg.description || pkg.package_description || "",
					package_price: Number(pkg.price || pkg.package_price || 0),
					package_status: pkg.status || pkg.package_status || "available",
				};

				// For updates: include id if it's a number (existing package) or null (new package)
				if (serviceId && pkg.id !== undefined) {
					packageData.id = typeof pkg.id === "number" ? pkg.id : null;
				}

				return packageData;
			}) || [];

		// Create service_data payload with formatted packages
		const serviceData = {
			...userPayload,
			packages: formattedPackages,
		};

		formData.append("service_data", JSON.stringify(serviceData));

		console.log("📦 [SERVICE UPLOAD] Service data being sent:", JSON.stringify(serviceData, null, 2));

		// Process service images only if provided (for new services) or if updating with new images
		if (images && images.length > 0) {
			console.log(`🖼️ [SERVICE UPLOAD] Processing ${images.length} image(s)...`);
			for (let index = 0; index < images.length; index++) {
				const image = images[index];
				// Skip images without uri (remote images that don't need uploading)
				if (!image.uri || image.uri.startsWith("http")) {
					continue;
				}

				const compressed = await compressImage(image.uri as string);

				// Better MIME type handling
				let mimeType = "image/jpeg"; // default fallback

				if (compressed.uri) {
					const extension = compressed.uri.split(".").pop()?.toLowerCase();
					if (extension === "png") mimeType = "image/png";
					else if (extension === "jpg" || extension === "jpeg") mimeType = "image/jpeg";
					else if (extension === "webp") mimeType = "image/webp";
				}

				// Platform-specific URI handling
				let fixedUri = compressed.uri;

				if (Platform.OS === "android") {
					// Android: Ensure proper file:// prefix
					if (!fixedUri.startsWith("file://")) {
						fixedUri = `file://${fixedUri.replace("file://", "")}`;
					}
				} else if (Platform.OS === "ios") {
					// iOS: Remove file:// prefix if present
					fixedUri = fixedUri.replace("file://", "");
				}

				const imageFile = {
					uri: fixedUri,
					name: image.fileName || `image_${Date.now()}_${Math.random().toString(36).substr(2, 9)}.${mimeType.split("/")[1]}`,
					type: mimeType,
				};

				formData.append("images", imageFile as any);
				console.log(`✅ [SERVICE UPLOAD] Image ${index + 1}/${images.length} prepared:`, {
					name: imageFile.name,
					type: imageFile.type,
					hasUri: !!imageFile.uri,
				});
			}
			console.log(`✅ [SERVICE UPLOAD] All ${images.length} image(s) added to formData`);
		} else {
			console.warn("⚠️ [SERVICE UPLOAD] No images provided - this should not happen for new services");
		}

		// Process package images (package_image_0, package_image_1, etc.)
		if (packageImages && packageImages.length > 0) {
			for (let i = 0; i < packageImages.length; i++) {
				const packageImage = packageImages[i];

				// Skip images without uri (remote images that don't need uploading)
				if (!packageImage.uri || packageImage.uri.startsWith("http")) {
					continue;
				}

				const compressed = await compressImage(packageImage.uri as string);

				// Better MIME type handling
				let mimeType = "image/jpeg"; // default fallback

				if (compressed.uri) {
					const extension = compressed.uri.split(".").pop()?.toLowerCase();
					if (extension === "png") mimeType = "image/png";
					else if (extension === "jpg" || extension === "jpeg") mimeType = "image/jpeg";
					else if (extension === "webp") mimeType = "image/webp";
				}

				// Platform-specific URI handling
				let fixedUri = compressed.uri;

				if (Platform.OS === "android") {
					// Android: Ensure proper file:// prefix
					if (!fixedUri.startsWith("file://")) {
						fixedUri = `file://${fixedUri.replace("file://", "")}`;
					}
				} else if (Platform.OS === "ios") {
					// iOS: Remove file:// prefix if present
					fixedUri = fixedUri.replace("file://", "");
				}

				const imageFile = {
					uri: fixedUri,
					name: packageImage.fileName || `package_image_${i}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}.${mimeType.split("/")[1]}`,
					type: mimeType,
				};

				formData.append(`package_image_${i}`, imageFile as any);
			}
		}

		// Add remove_images if provided (for updates)
		if (removeImages && removeImages.length > 0) {
			formData.append("remove_images", JSON.stringify(removeImages));
		}

		const endpoint = serviceId ? `${BASE_URL}/services/${serviceId}?store_id=${storeId}` : `${BASE_URL}/services?store_id=${storeId}`;
		const method = serviceId ? "put" : "post";

		// Platform-specific headers
		const headers: any = {
			Authorization: `Bearer ${token}`,
		};

		// Only add Content-Type for Android
		// iOS handles it automatically and adding it causes issues
		if (Platform.OS === "android") {
			headers["Content-Type"] = "multipart/form-data";
		}

		console.log(`🚀 [SERVICE UPLOAD] Making ${method.toUpperCase()} request to:`, endpoint);

		const response = await axios[method](endpoint, formData, {
			headers,
			timeout: method.toLowerCase() === "post" ? 60000 : 50000, // 60 seconds for POST (file uploads), longer for PUT
		});

		const responseData = response.data;

		console.log("📥 [SERVICE UPLOAD] Response received:", {
			success: responseData?.success,
			message: responseData?.message,
			hasData: !!responseData?.data,
			serviceId: responseData?.data?.service?.id || responseData?.data?.id,
			imagesCount: responseData?.data?.service?.images?.length || responseData?.data?.images?.length || 0,
		});

		// Log full response for debugging
		console.log("📥 [SERVICE UPLOAD] Full response data:", JSON.stringify(responseData, null, 2));

		// CRITICAL: Check if response indicates image upload failure even if success is true
		// The backend might create the item first, then upload images, and return success even if images fail
		if (responseData?.success) {
			const responseMessage = (responseData?.message || "").toLowerCase();

			// If success is true but message explicitly indicates image upload failure, treat as error
			if (
				responseMessage.includes("image") &&
				(responseMessage.includes("fail") ||
					responseMessage.includes("error") ||
					responseMessage.includes("cloudflare") ||
					responseMessage.includes("external service error") ||
					responseMessage.includes("403") ||
					responseMessage.includes("forbidden"))
			) {
				console.error("❌ [SERVICE UPLOAD] Image upload failure detected in success response:", responseMessage);
				throw new Error("Image upload failed. Please try again or use a different image. The service was not created.");
			}

			// For new services, check if images are in response (but don't fail if they're not - API might not return them)
			if (!serviceId && images && images.length > 0) {
				const serviceData = responseData?.data?.service || responseData?.data;
				const responseImages = serviceData?.images || [];

				console.log("🔍 [SERVICE UPLOAD] Verifying images in response:", {
					sentImagesCount: images.length,
					receivedImagesCount: responseImages.length,
					serviceId: serviceData?.id,
					hasImages: responseImages.length > 0,
				});

				// Only log a warning if images aren't in response, but don't throw error
				// The API might successfully upload images but not include them in the response
				// We trust the API response success status and message
				if (serviceData && (!serviceData.images || serviceData.images.length === 0)) {
					console.warn("⚠️ [SERVICE UPLOAD] Images not found in response, but service was created successfully.");
					console.warn("⚠️ [SERVICE UPLOAD] This may be normal if the API doesn't return images in the response.");
					console.warn("⚠️ [SERVICE UPLOAD] Service data:", JSON.stringify(serviceData, null, 2));
					// Don't throw error - trust the API success response
				} else {
					console.log("✅ [SERVICE UPLOAD] Images confirmed in response");
				}
			}
		}

		console.log("✅ [SERVICE UPLOAD] Upload successful");
		return responseData;
	} catch (error: any) {
		console.error("❌ [SERVICE UPLOAD] Error occurred:", {
			message: error?.message,
			status: error?.response?.status,
			hasResponse: !!error?.response,
		});

		if (error.response?.data) {
			console.error("❌ [SERVICE UPLOAD] Server error details:", JSON.stringify(error.response.data, null, 2));

			// Extract and check for image upload errors
			const errorData = error.response.data;
			if (errorData?.message) {
				const errorMessage = errorData.message.toLowerCase();
				if (
					errorMessage.includes("image") ||
					errorMessage.includes("upload") ||
					errorMessage.includes("cloudflare") ||
					errorMessage.includes("external service error")
				) {
					throw new Error("Image upload failed. Please try again or use a different image. The service was not created.");
				}
			}
		}

		// Provide more helpful error messages
		if (error.code === "ECONNABORTED") {
			throw new Error("Request timeout. Please check your internet connection and try again.");
		} else if (error.response?.status === 400) {
			const errorMsg = error.response?.data?.message || "Invalid service data. Please check all fields.";
			throw new Error(errorMsg);
		} else if (error.response?.status === 401) {
			throw new Error("Authentication failed. Please log in again.");
		} else if (error.response?.status === 403) {
			// 403 often indicates image upload permission issues
			const errorMsg = error.response?.data?.message || "Image upload failed due to permission error. Please try again or use a different image.";
			throw new Error(errorMsg);
		} else if (error.response?.status === 404) {
			throw new Error("Service not found. Please refresh and try again.");
		} else if (error.response?.status >= 500) {
			const errorMsg = error.response?.data?.message || "Server error. Please try again later.";
			// Check if it's an image upload error
			if (errorMsg.toLowerCase().includes("image") || errorMsg.toLowerCase().includes("upload")) {
				throw new Error("Image upload failed. Please try again or use a different image. The service was not created.");
			}
			throw new Error(errorMsg);
		}

		throw error;
	}
};
// export const uploadStoreServices = async ({
//   userPayload,
//   images,
//   storeId,
//   serviceId,
// }: storeServiceType) => {
//   // ✅ Better validation
//   if (!images || images.length === 0) {
//     throw new Error('At least one image is required');
//   }

//   if (!userPayload) {
//     throw new Error('Service data is required');
//   }

//   // ✅ Validate price logic
//   if (userPayload.min_price > userPayload.max_price) {
//     console.warn('⚠️ min_price is greater than max_price - swapping values');
//     // Swap them
//     [userPayload.min_price, userPayload.max_price] = [
//       userPayload.max_price,
//       userPayload.min_price
//     ];
//   }

//   try {
//     const token = (await getData("userToken")) as string;

//     if (!token) {
//       throw new Error('Authentication token not found');
//     }

//     const formData = new FormData();

//     // ✅ Append service data
//     formData.append("service_data", JSON.stringify(userPayload));

//     // ✅ Process and append images
//     for (let i = 0; i < images.length; i++) {
//       const image = images[i];

//       try {
//         const compressed = await compressImage(image.uri as string);

//         // ✅ Better MIME type detection
//         let mimeType = "image/jpeg";
//         const uri = compressed.uri || image.uri;
//         const extension = uri.split(".").pop()?.toLowerCase();

//         if (extension === "png") mimeType = "image/png";
//         else if (extension === "webp") mimeType = "image/webp";
//         else if (extension === "heic" || extension === "heif") mimeType = "image/jpeg"; // Convert HEIC to JPEG

//         // ✅ Platform-specific URI handling
//         let fixedUri = uri;

//         if (Platform.OS === "android") {
//           // Android needs file:// prefix
//           if (!fixedUri.startsWith("file://") && !fixedUri.startsWith("content://")) {
//             fixedUri = `file://${fixedUri}`;
//           }
//         } else if (Platform.OS === "ios") {
//           // ✅ FIX: iOS also needs file:// prefix for FormData
//           if (!fixedUri.startsWith("file://")) {
//             fixedUri = `file://${fixedUri}`;
//           }
//         }

//         // ✅ Generate proper filename
//         const fileExtension = mimeType.split("/")[1];
//         const fileName = image.fileName ||
//           `service_${Date.now()}_${i}.${fileExtension}`;

//         const imageFile = {
//           uri: fixedUri,
//           name: fileName,
//           type: mimeType,
//         };

//         console.log(`📷 Appending image ${i + 1}:`, {
//           uri: fixedUri,
//           name: fileName,
//           type: mimeType,
//           size: image.fileSize
//         });

//         formData.append("images", imageFile as any);
//       } catch (compressionError) {
//         console.error(`Failed to compress image ${i}:`, compressionError);
//         throw new Error(`Image compression failed for image ${i + 1}`);
//       }
//     }

//     // ✅ Build endpoint
//     const endpoint = productId
//       ? `${BASE_URL}/services/${productId}`
//       : `${BASE_URL}/services?store_id=${storeId}`;

//     const method = productId ? "put" : "post";

//     console.log(`🚀 Uploading to: ${endpoint}`);
//     console.log(`📦 Method: ${method.toUpperCase()}`);
//     console.log(`📝 Payload:`, userPayload);
//     console.log(`🖼️ Images count:`, images.length);

//     // ✅ Platform-specific headers
//     const headers: any = {
//       Authorization: `Bearer ${token}`,
//     };

//     // ✅ Let axios handle Content-Type for FormData automatically
//     // Don't set it manually - it needs the boundary parameter

//     const response = await axios[method](endpoint, formData, {
//       headers,
//       timeout: 60000, // Increased timeout for image uploads
//       onUploadProgress: (progressEvent) => {
//         if (progressEvent.total) {
//           const percentCompleted = Math.round(
//             (progressEvent.loaded * 100) / progressEvent.total
//           );
//           console.log(`Upload progress: ${percentCompleted}%`);
//         }
//       },
//     });

//     console.log('✅ Upload successful:', response.data);
//     return response.data;

//   } catch (error: any) {
//     // ✅ Better error logging
//     console.error('❌ Upload failed:', {
//       message: error.message,
//       status: error.response?.status,
//       statusText: error.response?.statusText,
//       data: error.response?.data,
//       endpoint: error.config?.url,
//     });

//     if (error.response?.data) {
//       console.error('Server response:', JSON.stringify(error.response.data, null, 2));

//       // Throw more specific error
//       throw new Error(
//         error.response.data.message ||
//         error.response.data.error ||
//         'Server rejected the upload'
//       );
//     }

//     throw error;
//   }
// };

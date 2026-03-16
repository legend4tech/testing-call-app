import { apiCall } from "@/helpers/utils/request";
import showToast from "@/helpers/utils/showToast";
import axios from "axios";
import { Platform } from "react-native";

const convertToMB = (bytes: number, decimals = 2) => {
  if (bytes === null || bytes === undefined) {
    return '0 MB';
  }
  const mb = bytes / (1024 * 1024);
  const formatted = mb.toFixed(decimals);
  return formatted.replace(/\.?0+$/, '')
};

export const useFileUpload = async (file: any) => {
  // Handle file size check
  if (file.fileSize) {
    const size = convertToMB(file.fileSize);
    if(Number(size) > 20) {
      showToast('error', 'File size should be less than 20 MB');
      return null;
    }
  }

  try {
    // 1. Get upload_url and image_id from backend
    const response = await apiCall('/user/signup/upload-url', 'GET');
    if (!response || !response.success || !response.data) {
      showToast('error', 'Failed to get upload URL');
      return null;
    }

    const { upload_url, image_id } = response.data;

    // 2. Prepare file data for FormData
    // Android: Handle different URI formats properly
    let fileUri = file.uri;
    if (Platform.OS === 'android') {
      if (fileUri.startsWith('content://')) {
        // Keep content:// URI as is for Android (MediaStore)
        fileUri = fileUri;
      } else if (fileUri.startsWith('file://')) {
        // Keep file:// URI as is (some Android versions need it)
        fileUri = fileUri;
      } else if (fileUri.startsWith('/')) {
        // If it's a file path without prefix, add file:// for Android
        fileUri = `file://${fileUri}`;
      }
    }

    // Determine file name and type
    const fileName = file.fileName || file.name || 'image.jpg';
    const fileType = file.mimeType || file.type || 'image/jpeg';
    
    // Extract extension from filename or URI for better type detection
    let mimeType = fileType;
    if (!mimeType || mimeType === 'image') {
      const extension = fileName.split('.').pop()?.toLowerCase() || 'jpg';
      const mimeTypes: { [key: string]: string } = {
        'jpg': 'image/jpeg',
        'jpeg': 'image/jpeg',
        'png': 'image/png',
        'gif': 'image/gif',
        'webp': 'image/webp',
      };
      mimeType = mimeTypes[extension] || 'image/jpeg';
    }

    // 3. Upload the file to Cloudflare using the upload_url
    const formData = new FormData();
    
    // Create file object for FormData
    // Android requires the URI to be properly formatted
    const fileObject: any = {
      uri: fileUri,
      name: fileName,
      type: mimeType,
    };

    formData.append('file', fileObject);

    console.log('Uploading file:', { 
      fileUri, 
      fileName, 
      mimeType, 
      platform: Platform.OS,
      uploadUrl: upload_url.substring(0, 50) + '...' // Log partial URL for debugging
    });

    // Use fetch for Android (better FormData support) and axios for iOS
    let uploadResponse;
    if (Platform.OS === 'android') {
      // Use fetch for Android - better FormData handling
      const response = await fetch(upload_url, {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json',
          // Don't set Content-Type - fetch will set it with boundary automatically
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Upload failed:', {
          status: response.status,
          statusText: response.statusText,
          error: errorText,
        });
        throw new Error(`Upload failed: ${response.status} ${response.statusText}`);
      }

      uploadResponse = await response.json();
    } else {
      // Use axios for iOS
      const axiosResponse = await axios.post(upload_url, formData, {
        headers: {
          'Accept': 'application/json',
          // Let axios automatically set Content-Type with boundary
        },
        timeout: 120000, // 120 second timeout for large files on slow networks
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
      });
      uploadResponse = axiosResponse.data;
    }

    if(uploadResponse.success) {
      return image_id;
    }
    
    console.error('Upload response not successful:', uploadResponse);
    showToast('error', 'File upload failed');
    return null;
  } catch (error: any) {
    console.error('File upload error:', error);
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      response: error.response?.data,
      status: error.response?.status,
      request: error.request ? 'Request made but no response' : 'No request made',
    });
    
    // Handle different types of network errors
    let errorMessage = 'File upload failed';
    
    if (error.code === 'NETWORK_ERROR' || error.code === 'ERR_NETWORK') {
      errorMessage = 'Network error. Please check your internet connection and try again.';
    } else if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
      errorMessage = 'Upload timeout. Please try again with a smaller image or better connection.';
    } else if (error.response?.data?.message) {
      errorMessage = error.response.data.message;
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    showToast('error', errorMessage);
    return null;
  }
};
export const useUploadFile = async (file: any) => {
  
}
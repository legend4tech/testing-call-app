import { makeRequest } from "@/helpers/utils/request";
import { getData } from "@/helpers/utils/storage";
import axios from 'axios';
import { Platform } from 'react-native';
import mime from 'react-native-mime-types';

export type PinPayload = {
  phone_number?: string;
  otp_code?:string;
  pin_id:string;
  code?:string
  recovery_session_id?:string
}
export type EmailPayload = {
  email: string;
  
}
const getMimeType = (uri: string): string => {
  const extension = uri.split('.').pop()?.toLowerCase();
  switch (extension) {
    case 'jpg':
    case 'jpeg':
      return 'image/jpeg';
    case 'png':
      return 'image/png';
    case 'gif':
      return 'image/gif';
    default:
      return 'application/octet-stream';
  }
};


export const verifyPhone = async (pin: PinPayload) => {

	return makeRequest("POST", "/auth/verify-phone", pin);
};
export const recoverUserAcct = async (email: EmailPayload) => {
	return makeRequest("POST", "/user/recovery/initiate", email);
};

export const uploadUserData = ({
  userData,
  imageUri,
}: {
  userData: any;
  imageUri?: string;
}) => {
  const formData = new FormData();

  formData.append('user', JSON.stringify(userData));

  if (imageUri) {
    const imageMime = getMimeType(imageUri) || 'image/jpeg';
    const fileName = imageUri.split('/').pop() || 'profile.jpg';

    formData.append('profile_image', {
      uri: Platform.OS === 'android' ? imageUri : imageUri.replace('file://', ''),
      name: fileName,
      type: imageMime,
    } as any);
  }
console.log("formdata frrom api",formData)
  return makeRequest('POST', '/user/signup/with-image', formData);
};





export type ImageType = {
  userPayload: Record<string, any>;
  compressedImage?: {
    uri: string;
    width: number;
    height: number;
    base64?: string;
  };
};

export const submitUserWithImage = async ({ userPayload, compressedImage }: ImageType) => {

  if(!userPayload)return
  try {
    const token = await getData('userToken') as string;
    const formData = new FormData();

    // Append user JSON as a string
    if(userPayload){

      formData.append('user_data', JSON.stringify(userPayload));
    }
    // Properly close the if block
    if (compressedImage && compressedImage.uri) {
      const mimeType = mime.lookup(compressedImage.uri) || 'image/jpeg';
      formData.append('profile_image', {
        uri: compressedImage.uri,
        name: 'profile.jpg',
        type: mimeType,
      } as any);
    }

    const response = await axios.post(
      'https://api.kudicall.com/v1/user/signup/with-image',
      formData,
      {
 	headers: {
  ...(token && { Authorization: `Bearer ${token}` }),
			// 'Content-Type': 'multipart/form-data',
      
		},
      timeout: 60000, // 60 seconds for file uploads

      transformRequest: [(data, headers) => {
        // Ensure multipart is preserved
        if (Platform.OS === 'android') {
          headers['Content-Type'] = 'multipart/form-data';
        }
        return data;
      }],
      }
    );


    return response.data;
  } catch (error: any) {
    if (error.response?.data) {
    }
    throw error;
  }
};

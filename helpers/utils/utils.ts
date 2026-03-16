import * as FileSystem from 'expo-file-system/legacy';
import * as ImageManipulator from 'expo-image-manipulator';
export const truncateText = (text: string, maxLength: number) => {
	if (text?.length <= maxLength) {
		return text;
	}

	return text?.substring(0, maxLength) + "...";
};
interface ParsedPhoneNumber {
  phone_number: string;
  code: string;
}

export const extractError = (error: any) => {
	return error?.response?.data?.error;
};

export const formatDate = (date: Date): string => {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  });
};

export const formatTime = (time: Date): string => {
  return time.toLocaleTimeString('en-US', {
		hour: '2-digit',
		minute: '2-digit',
		hour12: true,
	});
};
export const compressImage = async (imageUri: string) => {
  try {
    const compressed = await ImageManipulator.manipulateAsync(
      imageUri,
      [], // no resize operation here; just compression
      {
        compress: 0.5, // 0 to 1 (lower means more compression)
        format: ImageManipulator.SaveFormat.JPEG,
      }
    );
    return compressed;
  } catch (err) {

    return { uri: imageUri }; // fallback to original
  }
};
// export const formatNaira = (amount: number | string) => {
//   const num = typeof amount === "string" ? parseFloat(amount) : amount;

//   if (isNaN(num)) return "₦0.00";

//   return num.toLocaleString("en-NG", {
//     style: "currency",
//     currency: "NGN",
//     minimumFractionDigits: 2,
//     maximumFractionDigits: 2,
//   });
// };
export const formatNaira = (amount: number | string | null | undefined) => {
  // Handle null or undefined values first
  if (amount == null) {
    return "₦0.00";
  }

  const num = typeof amount === "string" ? parseFloat(amount) : amount;

  if (isNaN(num)) return "₦0.00";

  return num.toLocaleString("en-NG", {
    // style: "currency",
    currency: "NGN",
    // currencyDisplay: "symbol",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

// Format number with commas (no currency symbol, no decimal places)
export const formatNumberWithCommas = (amount: number | string | null | undefined): string => {
  if (amount == null) {
    return "0";
  }

  const num = typeof amount === "string" ? parseFloat(amount) : amount;

  if (isNaN(num)) return "0";

  // Format with commas, no decimal places
  return num.toLocaleString("en-NG", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
};
export const downloadImageToLocal = async (url: string): Promise<string> => {
  try {
    const localUri = FileSystem.cacheDirectory + `${Date.now()}.jpg`;
    const { uri } = await FileSystem.downloadAsync(url, localUri);
    return uri;
  } catch (error) {
    console.error("Failed to download image:", url, error);
    throw error;
  }
};
export const parsePhoneNumber = (phoneNumberInput?: string): ParsedPhoneNumber => {
  if (!phoneNumberInput) {
    return {
      phone_number: '',
      code: ''
    };
  }

  try {
    try {
      const parsed = JSON.parse(phoneNumberInput);
      if (typeof parsed === 'object' && parsed.phone_number) {
        return parsed;
      }
    } catch {}

    // Handle direct string input (e.g. "+23408139163800")
    if (phoneNumberInput.startsWith('+')) {
      // Extract country code (assuming Nigerian format where code is +234)
      const code = phoneNumberInput.slice(0, 4); // Gets "+234"
      const phoneNumber = phoneNumberInput
      
      return {
        phone_number: phoneNumber,
        code: code
      };
    }

    // If no plus sign, return the full number as phone_number
    return {
      phone_number: phoneNumberInput,
      code: ''
    };
  } catch (error) {
    console.error('Error processing phone number:', error);
    return {
      phone_number: '',
      code: ''
    };
  }
};
export default function timer(time: number) {
  if (isNaN(time) || time <= 0) {
    return "00:00";
  }

  const mins = Math.floor(time / 60);
  const secs = time % 60;

  const paddedMins = mins < 10 ? `0${mins}` : `${mins}`;
  const paddedSecs = secs < 10 ? `0${secs}` : `${secs}`;

  return `${paddedMins}:${paddedSecs}`;
}
export const formatTimeandDate =function(dateString:string){


// 1. Create a Date object from the string
const date = new Date(dateString);

// 2. Get the month, day, and year
const month = date.toLocaleString('default', { month: 'long' });
const day = date.getDate();
const year = date.getFullYear();

// 3. Format the date
const formattedDate = `${month} ${day} ${year}`;

 return formattedDate;

}
export function debounce<F extends (...args: any[]) => void>(func: F, delay: number) {
  let timeout: ReturnType<typeof setTimeout>;
  return (...args: Parameters<F>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), delay);
  };
}
export const formatName = (name: string | undefined) => {
  if (!name) return "";
  
  // Check if the name is entirely uppercase (e.g., "PLUG TIME" or "GREENS AND ETC")
  const isAllCaps = name === name.toUpperCase();
  
  if (isAllCaps) {
    // Split into words, capitalize first letter of first word, lowercase the rest
    const words = name.toLowerCase().split(" ");
    if (words.length > 0) {
      words[0] = words[0].charAt(0).toUpperCase() + words[0].slice(1);
      name = words.join(" ");
    }
  }
  
  // Apply truncation if longer than 13 characters
  return name.length > 13 ? `${name.slice(0, 13)}...` : name;
};
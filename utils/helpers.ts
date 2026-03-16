import { removeStoredItem, getObject } from "@/helpers/utils/appmmkvStorage";
import { getData } from "@/helpers/utils/storage";

export async function conditionalRemove(key:string) {
  try {
    // First check MMKV storage (where complementary items are stored)
    const mmkvData = getObject(key);
    if (mmkvData !== undefined && mmkvData !== null) {
      // Data exists in MMKV, so remove it
      removeStoredItem(key);
    } else {
      // Also check AsyncStorage for backward compatibility
      const asyncData = await getData(key);
      if (asyncData !== null) {
        // Data exists in AsyncStorage, so remove it
        const { removeData } = await import("@/helpers/utils/storage");
        await removeData(key);
      }
    }
  } catch (error) {
    console.error(`Error checking/removing ${key}:`, error);
  }
}

export const formatTimestamp = (timestamp: string | Date): string => {
  try {
    const date = typeof timestamp === 'string' ? new Date(timestamp) : timestamp;
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInMinutes = Math.floor(diffInMs / 60000);
    const diffInHours = Math.floor(diffInMs / 3600000);
    const diffInDays = Math.floor(diffInMs / 86400000);

    if (diffInMinutes < 1) {
      return 'Just now';
    } else if (diffInMinutes < 60) {
      return `${diffInMinutes}m`;
    } else if (diffInHours < 24) {
      return `${diffInHours}h`;
    } else if (diffInDays < 7) {
      return `${diffInDays}d`;
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  } catch (error) {
    return '';
  }
};
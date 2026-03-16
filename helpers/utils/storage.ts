import AsyncStorage from "@react-native-async-storage/async-storage";

const SEARCH_HISTORY_KEY = 'search_history';
const MAX_SEARCH_HISTORY = 20;

export const storeData = async (key: string, value: any): Promise<void> => {
	try {
		const jsonValue = JSON.stringify(value);
		await AsyncStorage.setItem(key, jsonValue);
	} catch (error) {
		console.error("Error storing data:", error);
		throw error;
	}
};

export const getData = async <T>(key: string): Promise<T | null> => {
	try {
		const jsonValue = await AsyncStorage.getItem(key);
		if (jsonValue == null) {
			return null;
		}
		
		const parsed = JSON.parse(jsonValue);
		
		if (parsed === null || parsed === undefined) {
			return null;
		}
		
		if (typeof parsed === 'string' && (parsed === 'null' || parsed === 'undefined')) {
			return null;
		}
		
		return parsed as T;
	} catch (error) {
		console.error(`Error getting data for key "${key}":`, error);
		return null;
	}
};

export const removeData = async (key: string): Promise<void> => {
	try {
		await AsyncStorage.removeItem(key);
	} catch (error) {
		console.error("Error removing data:", error);
		throw error;
	}
};

export const removeAllStoreData = async (): Promise<void> => {
	try {
		const keysToRemove = [
			"bannerImg",
			"bannerImgId",
			"profileImg",
			"profieImgId", 
			"storeName",
			"storeDescription",
			"storeType",
			"tempLocation",
			"storeLatitude",
			"storeLongitude",
			"temporaryAddress",
		];

		await AsyncStorage.multiRemove(keysToRemove);
		
	} catch (error) {
		console.error("Error removing store data:", error);
		throw error;
	}
};

export const saveSearchToHistory = async (searchText: string): Promise<void> => {
	if (!searchText?.trim()) return;
	
	try {
		const trimmedSearch = searchText.trim();
		
		const existingHistory = await getData<string[]>(SEARCH_HISTORY_KEY) || [];
		const updated = [
			trimmedSearch,
			...existingHistory.filter(item => item.toLowerCase() !== trimmedSearch.toLowerCase())
		].slice(0, MAX_SEARCH_HISTORY);
		
		await storeData(SEARCH_HISTORY_KEY, updated);
	} catch (error) {
		console.error('Error saving search to history:', error);
	}
};


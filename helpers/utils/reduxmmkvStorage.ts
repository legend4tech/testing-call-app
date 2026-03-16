// Assuming you already have this import:
import { MMKV } from 'react-native-mmkv';

// Create a new MMKV instance specifically for Redux Persist
export const reduxStorage = new MMKV({
  id: 'redux-persist-storage', // A separate ID is recommended
});

// Custom storage object for redux-persist
export const ReduxMMKVStorage = {
  // Must return a Promise
  setItem: (key: string, value: string): Promise<void> => {
    reduxStorage.set(key, value);
    return Promise.resolve();
  },
  // Must return a Promise
  getItem: (key: string): Promise<string | null> => {
    const value = reduxStorage.getString(key);
    return Promise.resolve(value ?? null); // Return null if undefined
  },
  // Must return a Promise
  removeItem: (key: string): Promise<void> => {
    reduxStorage.delete(key);
    return Promise.resolve();
  },
};
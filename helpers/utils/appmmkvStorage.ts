// src/helpers/utils/appStorage.ts

import { MMKV } from 'react-native-mmkv';

/**
 * MMKV instance for general application-specific key-value storage.
 */
export const appStorage = new MMKV({
  id: 'app-key-value-storage', // Unique ID
});

// ------------------------------------------
// Wrapper Functions with Basic Error Handling
// ------------------------------------------

/**
 * Sets a value in the general app storage.
 * Handles string, number, and boolean types.
 */
export const storeItem = (key: string, value: string | number | boolean): void => {
  try {
    appStorage.set(key, value);
  } catch (error) {
    // Log the error instead of letting the app crash
    console.error(`MMKV: Failed to set item for key: ${key}`, error);
    // You could also show a toast message here for critical failures
  }
};

/**
 * Retrieves a string value from the general app storage.
 * Returns undefined on error or if the key does not exist.
 */
export const getStoredItem = (key: string): string | undefined => {
  try {
    // MMKV's .getString() returns `undefined` if the key doesn't exist,
    // so the try-catch is primarily for unexpected I/O errors.
    return appStorage.getString(key);
  } catch (error) {
    console.error(`MMKV: Failed to get item for key: ${key}`, error);
    return undefined; // Return undefined if reading fails
  }
};

/**
 * Removes a key from the general app storage.
 */
export const removeStoredItem = (key: string): void => {
  try {
    appStorage.delete(key);
  } catch (error) {
    console.error(`MMKV: Failed to remove item for key: ${key}`, error);
  }
};

/**
 * Sets an object by serializing it to JSON.
 */
export const setObject = <T>(key: string, value: T): void => {
  try {
    const jsonValue = JSON.stringify(value);
    appStorage.set(key, jsonValue);
  } catch (error) {
    console.error(`MMKV: Failed to set object for key: ${key}`, error);
  }
};

/**
 * Retrieves and parses an object from storage.
 * Returns undefined on error or if the key does not exist.
 */
export const getObject = <T>(key: string): T | undefined => {
  try {
    const jsonValue = appStorage.getString(key);
    if (jsonValue) {
      return JSON.parse(jsonValue) as T;
    }
  } catch (error) {
    console.error(`MMKV: Failed to get or parse object for key: ${key}`, error);
  }
  return undefined;
};


export default appStorage;
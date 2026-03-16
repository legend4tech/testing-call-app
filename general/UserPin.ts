import CryptoJS from 'crypto-js';

import { storeData, removeData, getData } from '@/helpers/utils/storage';
import * as Device from 'expo-device';


export class SecureStoragePin { 
  private static PIN_KEY_PREFIX = 'user_pin_'

   static getDeviceSalt() {
    const deviceSalt = Device.modelId;
    return deviceSalt;
  }

   static async hashPin(pin: string, userId: string) {
    const deviceSalt = await this.getDeviceSalt();
    const dataToHash = `${pin}-${userId}-${deviceSalt}`;
    return CryptoJS.SHA256(dataToHash).toString();
  }

   static async savePin(pin: string, userId: string) {
    try {
      const hashedPin = await this.hashPin(pin, userId);
      const storageKey = `${this.PIN_KEY_PREFIX}${userId}`;
      await storeData(storageKey, hashedPin);
      return true;
    } catch (error) {
      console.error('Error saving PIN:', error);
      return false;
    }
  }

   static async verifyPin(pin: string, userId: string) {
    try {
      const storageKey = `${this.PIN_KEY_PREFIX}${userId}`;
      const storedPin = await getData(storageKey);
      if (!storedPin) {
        return false;
      }
      const hashedInputPin = await this.hashPin(pin, userId);
      return storedPin === hashedInputPin;
    } catch (error) {
      console.error('Error verifying PIN:', error);
      return false;
    }
  }
  static async resetPin(newPin: string, userId: string) {
    try {
      const res = await this.removePin(userId);
      if(res) {
        return await this.savePin(newPin, userId);
      }
      return false
    } catch (error) {
      console.error('Error resetting PIN:', error);
      return false
    }
  }
  
   static async removePin(userId: string) {
    try {
      const storageKey = `${this.PIN_KEY_PREFIX}${userId}`;
      await removeData(storageKey);
      return true;
    } catch (error) {
      console.error('Error removing PIN:', error);
      return false;
    }
  }

   static async hasPinSet(userId: string) {
    try {
      const storageKey = `${this.PIN_KEY_PREFIX}${userId}`;
      const storedPin = await getData(storageKey);
      return !!storedPin;
    } catch (error) {
      console.error('Error checking PIN:', error);
      return false;
    }
  }
}

import {
  CheckContactResponse,
  ContactInput,
  ContactMatchResponse,
  ContactSettings,
  UpdateContactSettingsRequest
} from '@/helpers/types/contacts/contact.type';
import { apiCall } from './request';

/**
 * Sync contacts (upload and match)
 * @param contacts - Array of contacts from user's phone book
 * @returns Matched contacts response
 */
export const syncContacts = async (contacts: ContactInput[]): Promise<ContactMatchResponse> => {
  try {
    if (!contacts || contacts.length === 0) {
      throw new Error('No contacts provided');
    }

    if (contacts.length > 1000) {
      throw new Error('Maximum 1000 contacts per request');
    }

    const response = await apiCall<ContactMatchResponse>('/contacts/sync', 'POST', { contacts });

    if (!response?.data) {
      throw new Error('Failed to sync contacts: No data in response');
    }

    return response.data;
  } catch (error: any) {
    console.error('❌ Error syncing contacts:', error);
    
    // Handle timeout errors
    if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
      throw new Error('Request timed out. The server is taking too long to process your contacts. Please try again with fewer contacts or check your internet connection.');
    }
    
    // Handle rate limiting
    if (error.response?.status === 429) {
      throw new Error('Rate limit exceeded. Please try again in an hour.');
    }
    
    // Handle server errors (500, 502, 503, 504)
    if (error.response?.status >= 500) {
      throw new Error('Server error occurred. Please try again in a few moments. If the problem persists, try syncing fewer contacts at once.');
    }
    
    // Handle client errors (400, 401, 403, 404)
    if (error.response?.status >= 400 && error.response?.status < 500) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Invalid request. Please check your contacts and try again.');
    }
    
    // Handle network errors
    if (error.code === 'ERR_NETWORK' || error.message?.includes('Network Error')) {
      throw new Error('Network error. Please check your internet connection and try again.');
    }
    
    // Generic fallback
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }
    
    throw new Error('Failed to sync contacts. Please try again.');
  }
};

/**
 * Check single contact
 * @param phoneNumber - Phone number to check
 * @returns Check contact response
 */
export const checkContact = async (phoneNumber: string): Promise<CheckContactResponse> => {
  try {
    const response = await apiCall<CheckContactResponse>('/contacts/check', 'POST', {
      phone_number: phoneNumber,
    });

    if (!response?.data) {
      throw new Error('Failed to check contact: No data in response');
    }

    return response.data;
  } catch (error: any) {
    console.error('❌ Error checking contact:', error);
    
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }
    
    throw new Error('Failed to check contact. Please try again.');
  }
};

/**
 * Get contact settings
 * @returns Contact settings or null if not available/initialized
 */
export const getContactSettings = async (): Promise<ContactSettings | null> => {
  try {
    const response = await apiCall<ContactSettings>('/contacts/settings', 'GET');

    if (!response?.data) {
      return null;
    }

    return response.data;
  } catch (error: any) {
    // If 500 or 404, settings might not be initialized yet - that's okay
    if (error.response?.status === 500 || error.response?.status === 404) {
      return null;
    }
    
    // For other errors, log but still return null (don't break the app)
    console.error('❌ Error getting contact settings:', error);
    return null;
  }
};

/**
 * Update contact settings
 * @param settings - Settings to update
 * @returns Updated contact settings
 */
export const updateContactSettings = async (
  settings: UpdateContactSettingsRequest
): Promise<ContactSettings> => {
  try {
    const response = await apiCall<ContactSettings>('/contacts/settings', 'PUT', settings);

    if (!response?.data) {
      throw new Error('Failed to update contact settings: No data in response');
    }

    return response.data;
  } catch (error: any) {
    console.error('❌ Error updating contact settings:', error);
    
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }
    
    throw new Error('Failed to update contact settings. Please try again.');
  }
};


import {
  CheckContactResponse,
  ContactInput,
  ContactMatchResponse,
  ContactSettings,
  MatchedContact,
  UpdateContactSettingsRequest,
} from '@/helpers/types/contacts/contact.type';
import {
  checkContact,
  getContactSettings,
  syncContacts,
  updateContactSettings,
} from '@/helpers/utils/contactApi';
import { getData, removeData, storeData } from '@/helpers/utils/storage';
import { useCallback, useState } from 'react';
import { useDispatch } from 'react-redux';

const CONTACT_CACHE_KEY = 'contact_sync_cache';
const CONTACT_CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

interface CachedContactData {
  matchedContacts: MatchedContact[];
  syncedAt: number;
  contactHash: string;
}

/**
 * Hook for contact matching functionality
 */
export const useContactMatching = () => {
  const dispatch = useDispatch();
  const [matchedContacts, setMatchedContacts] = useState<MatchedContact[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [settings, setSettings] = useState<ContactSettings | null>(null);
  const [lastSyncAt, setLastSyncAt] = useState<number | null>(null);

  // Load contact settings (call this after contacts are accessed)
  const loadSettings = useCallback(async () => {
    try {
      const contactSettings = await getContactSettings();
      
      if (contactSettings) {
        setSettings(contactSettings);
        
        if (contactSettings.last_contact_sync_at) {
          const syncTime = new Date(contactSettings.last_contact_sync_at).getTime();
          setLastSyncAt(syncTime);
        }
      } else {
        // Settings not initialized yet - use defaults
        setSettings({
          discoverable_by_phone: true,
          contact_sync_enabled: false,
        });
      }
    } catch (err: any) {
      // Silently handle - settings are optional
      // Use defaults if loading fails
      setSettings({
        discoverable_by_phone: true,
        contact_sync_enabled: false,
      });
    }
  }, []);

  // Generate hash for contact list (simple hash for cache key)
  const generateContactHash = useCallback((contacts: ContactInput[]): string => {
    const sorted = [...contacts].sort((a, b) => 
      (a.phone_number || '').localeCompare(b.phone_number || '')
    );
    const str = JSON.stringify(sorted.map(c => c.phone_number));
    // Simple hash function
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return hash.toString();
  }, []);

  // Check cache for contact sync results
  const getCachedContacts = useCallback(async (contactHash: string): Promise<MatchedContact[] | null> => {
    try {
      const cached = await getData<CachedContactData>(CONTACT_CACHE_KEY);
      if (!cached) return null;

      const now = Date.now();

      // Check if cache is valid (same contact list and not expired)
      if (
        cached.contactHash === contactHash &&
        (now - cached.syncedAt) < CONTACT_CACHE_TTL
      ) {
        console.log('✅ Using cached contact matches');
        return cached.matchedContacts;
      }

      // Cache expired or different contact list
      await removeData(CONTACT_CACHE_KEY);
      return null;
    } catch (err) {
      console.error('Error reading contact cache:', err);
      return null;
    }
  }, []);

  // Save contacts to cache
  const saveToCache = useCallback(async (contacts: MatchedContact[], contactHash: string) => {
    try {
      const cacheData: CachedContactData = {
        matchedContacts: contacts,
        syncedAt: Date.now(),
        contactHash,
      };
      await storeData(CONTACT_CACHE_KEY, cacheData);
    } catch (err) {
      console.error('Error saving contact cache:', err);
    }
  }, []);

  // Sync contacts with backend
  const syncContactsWithBackend = useCallback(
    async (contacts: ContactInput[]): Promise<ContactMatchResponse> => {
      setLoading(true);
      setError(null);

      try {
        if (!contacts || contacts.length === 0) {
          throw new Error('No contacts to sync');
        }

        // Generate hash for cache check
        const contactHash = generateContactHash(contacts);

        // Check cache first
        const cached = await getCachedContacts(contactHash);
        if (cached) {
          setMatchedContacts(cached);
          setLastSyncAt(Date.now());
          setLoading(false);
          
          // Return cached response format
          return {
            matched_contacts: cached,
            total_matched: cached.length,
            total_uploaded: contacts.length,
          };
        }

        // Process in batches to avoid timeouts (500 per batch)
        const batchSize = 500;
        const batches: ContactInput[][] = [];
        
        for (let i = 0; i < contacts.length; i += batchSize) {
          batches.push(contacts.slice(i, i + batchSize));
        }

        // Sync each batch and combine results
        const allMatchedContacts: MatchedContact[] = [];
        let failedBatches = 0;
        
        for (let i = 0; i < batches.length; i++) {
          const batch = batches[i];
          try {
            console.log(`📤 Syncing batch ${i + 1}/${batches.length} (${batch.length} contacts)...`);
            const response = await syncContacts(batch);
            allMatchedContacts.push(...response.matched_contacts);
            console.log(`✅ Batch ${i + 1} synced successfully`);
          } catch (batchError: any) {
            // If a batch fails, log but continue with other batches
            console.error(`❌ Failed to sync batch ${i + 1}:`, batchError);
            failedBatches++;
            
            // If it's a timeout or server error, continue with remaining batches
            if (batchError.message?.includes('timeout') || batchError.message?.includes('Server error')) {
              // Continue with remaining batches but note the failure
              console.warn(`⚠️ Batch ${i + 1} failed, continuing with remaining batches...`);
              continue;
            }
            
            // For other errors (rate limit, etc.), throw to stop processing
            throw batchError;
          }
        }
        
        // Warn if some batches failed
        if (failedBatches > 0) {
          console.warn(`⚠️ ${failedBatches} out of ${batches.length} batches failed to sync. Some contacts may not be matched.`);
        }

        // Update state
        setMatchedContacts(allMatchedContacts);
        setLastSyncAt(Date.now());
        
        // Save to cache
        await saveToCache(allMatchedContacts, contactHash);

        // Note: We're not storing in Redux as UserState doesn't have matchedContacts key
        // The hook state is sufficient for this use case

        // Reload settings to update last_contact_sync_at
        await loadSettings();

        const response: ContactMatchResponse = {
          matched_contacts: allMatchedContacts,
          total_matched: allMatchedContacts.length,
          total_uploaded: contacts.length,
        };

        return response;
      } catch (err: any) {
        const errorMessage = err.message || 'Failed to sync contacts';
        setError(errorMessage);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [generateContactHash, getCachedContacts, saveToCache, dispatch, loadSettings]
  );

  // Check single contact
  const checkSingleContact = useCallback(async (phoneNumber: string): Promise<CheckContactResponse> => {
    try {
      return await checkContact(phoneNumber);
    } catch (err: any) {
      console.error('Failed to check contact:', err);
      throw err;
    }
  }, []);

  // Update settings
  const updateSettings = useCallback(
    async (newSettings: UpdateContactSettingsRequest): Promise<ContactSettings> => {
      try {
        const updated = await updateContactSettings(newSettings);
        setSettings(updated);
        return updated;
      } catch (err: any) {
        console.error('Failed to update settings:', err);
        throw err;
      }
    },
    []
  );

  // Clear cache
  const clearCache = useCallback(async () => {
    try {
      await removeData(CONTACT_CACHE_KEY);
      setMatchedContacts([]);
      setLastSyncAt(null);
    } catch (err) {
      console.error('Error clearing cache:', err);
    }
  }, []);

  return {
    matchedContacts,
    settings,
    loading,
    error,
    lastSyncAt,
    syncContacts: syncContactsWithBackend,
    checkContact: checkSingleContact,
    updateSettings,
    loadSettings,
    clearCache,
  };
};


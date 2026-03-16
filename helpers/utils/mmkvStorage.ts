import { PersistedClient, Persister } from '@tanstack/query-persist-client-core';
import { MMKV } from 'react-native-mmkv';

export const mmkv = new MMKV({
  id: 'react-query-cache',
});

try {
  mmkv.set('test', 'MMKV initialized');
  mmkv.delete('test');
} catch (error) {
  console.error('MMKV initialization failed:', error);
}

export const mmkvPersister: Persister = {
  persistClient: async (client: PersistedClient) => {
    try {
      mmkv.set('persist:query', JSON.stringify(client));
     
    } catch (error) {
      console.error('MMKV: Failed to persist client:', error);
    }
  },
  restoreClient: async () => {
    try {
      const data = mmkv.getString('persist:query');
    
      return data ? JSON.parse(data) : undefined;
    } catch (error) {
      console.error('MMKV: Failed to restore client:', error);
      return undefined;
    }
  },
  removeClient: async () => {
    try {
      mmkv.delete('persist:query');

    } catch (error) {
      console.error('MMKV: Failed to remove client:', error);
    }
  },
};

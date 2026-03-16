import { RootState } from '@/redux/store';
import { CallLog, callLogsDB } from '@/services/database/callLogsDatabase';
import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { useSelector } from 'react-redux';

interface UseCallLogsReturn {
  callLogs: CallLog[];
  isLoading: boolean;
  error: string | null;
  refreshLogs: () => Promise<void>;
  saveCallLog: (log: Omit<CallLog, 'id' | 'user_id' | 'created_at'>) => Promise<void>;
  deleteCallLog: (logId: number) => Promise<void>;
  getCallLogsByParticipant: (participantId: string) => Promise<CallLog[]>;
  stats: {
    total: number;
    incoming: number;
    outgoing: number;
    totalDuration: number;
  };
}

/**
 * Hook for managing call logs
 * Automatically filters logs by current user
 */
export const useCallLogs = (): UseCallLogsReturn => {
  const userInfo = useSelector((state: RootState) => state.user.userInfo);
  const userId = userInfo?.id;

  const [callLogs, setCallLogs] = useState<CallLog[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState({
    total: 0,
    incoming: 0,
    outgoing: 0,
    totalDuration: 0,
  });

  /**
   * Load call logs for current user
   */
  const refreshLogs = useCallback(async () => {
    if (!userId) {
      setCallLogs([]);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Ensure database is initialized before fetching
      await callLogsDB.initialize();
      
      // Small delay on Android to ensure database is ready
      if (Platform.OS === 'android') {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      
      const logs = await callLogsDB.getCallLogs(userId);
      const userStats = await callLogsDB.getCallLogStats(userId);

      // console.log('📞 Call logs data:', JSON.stringify(logs || [], null, 2));
      // console.log('📞 Call logs stats:', userStats);

      setCallLogs(logs || []);
      setStats(userStats || { total: 0, incoming: 0, outgoing: 0, totalDuration: 0 });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load call logs';
      setError(errorMessage);
      console.error('Error loading call logs:', err);
      // Set empty arrays on error to prevent crashes
      setCallLogs([]);
      setStats({ total: 0, incoming: 0, outgoing: 0, totalDuration: 0 });
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  /**
   * Save a new call log entry
   */
  const saveCallLog = useCallback(
    async (log: Omit<CallLog, 'id' | 'user_id' | 'created_at'>) => {
      if (!userId) {
        throw new Error('User not logged in');
      }

      try {
        await callLogsDB.saveCallLog({
          ...log,
          user_id: userId,
        });
        
        // Refresh logs after saving
        await refreshLogs();
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to save call log';
        console.error('Error saving call log:', err);
        throw new Error(errorMessage);
      }
    },
    [userId, refreshLogs]
  );

  /**
   * Delete a call log entry
   */
  const deleteCallLog = useCallback(
    async (logId: number) => {
      if (!userId) {
        throw new Error('User not logged in');
      }

      try {
        await callLogsDB.deleteCallLog(logId, userId);
        await refreshLogs();
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to delete call log';
        console.error('Error deleting call log:', err);
        throw new Error(errorMessage);
      }
    },
    [userId, refreshLogs]
  );

  /**
   * Get call logs for a specific participant
   */
  const getCallLogsByParticipant = useCallback(
    async (participantId: string): Promise<CallLog[]> => {
      if (!userId) {
        return [];
      }

      try {
        return await callLogsDB.getCallLogsByParticipant(userId, participantId);
      } catch (err) {
        console.error('Error fetching participant call logs:', err);
        return [];
      }
    },
    [userId]
  );

  // Load logs when user changes
  useEffect(() => {
    if (userId) {
      // Add a small delay to ensure database is initialized
      const timer = setTimeout(() => {
        refreshLogs();
      }, Platform.OS === 'android' ? 200 : 0);
      
      return () => clearTimeout(timer);
    } else {
      setCallLogs([]);
      setStats({ total: 0, incoming: 0, outgoing: 0, totalDuration: 0 });
    }
  }, [userId, refreshLogs]);

  return {
    callLogs,
    isLoading,
    error,
    refreshLogs,
    saveCallLog,
    deleteCallLog,
    getCallLogsByParticipant,
    stats,
  };
};


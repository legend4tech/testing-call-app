import * as SQLite from 'expo-sqlite';
import { Platform } from 'react-native';

export interface CallLog {
  id?: number;
  user_id: string; // Current user who made/received the call
  participant_id: string; // The other person in the call
  participant_name: string;
  participant_full_name?: string;
  participant_image_url?: string;
  call_type: 'incoming' | 'outgoing';
  call_duration?: number; // Duration in seconds
  call_status?: 'answered' | 'missed' | 'declined' | 'timeout'; // Call status
  channel_id: string;
  timestamp: number; // Unix timestamp in milliseconds
  created_at?: number; // Auto-generated
}

class CallLogsDatabase {
  private db: SQLite.SQLiteDatabase | null = null;
  private dbName = 'kudicall.db';
  private isInitializing = false; // Prevent multiple simultaneous initializations
  private isInitialized = false; // Track initialization state
  private initPromise: Promise<void> | null = null; // Store initialization promise

  /**
   * Initialize database connection
   */
  async initialize(): Promise<void> {
    // If already initialized, return immediately
    if (this.isInitialized && this.db) {
      return;
    }

    // If initialization is in progress, wait for it
    if (this.initPromise) {
      return this.initPromise;
    }

    // Start initialization
    this.initPromise = this._doInitialize();
    try {
      await this.initPromise;
      this.isInitialized = true;
    } catch (error) {
      this.initPromise = null;
      this.isInitialized = false;
      throw error;
    }
  }

  /**
   * Internal initialization method
   */
  private async _doInitialize(): Promise<void> {
    try {
      console.log('🔄 Starting call logs database initialization...');
      
      // Open database connection
      this.db = await SQLite.openDatabaseAsync(this.dbName);
      
      // Verify database is not null before proceeding
      if (!this.db) {
        throw new Error('Failed to open database connection - database is null');
      }
      
      console.log('✅ Database connection opened, creating tables...');
      
      // Small delay on Android to ensure database is ready
      if (Platform.OS === 'android') {
        await new Promise(resolve => setTimeout(resolve, 200));
      }
      
      // Verify database is still valid after delay
      if (!this.db) {
        throw new Error('Database connection lost after delay');
      }
      
      // Create tables
      await this.createTables();
      
      // Verify database is still valid after table creation
      if (!this.db) {
        throw new Error('Database connection lost after table creation');
      }
      
      console.log('✅ Call logs database initialized successfully');
    } catch (error) {
      console.error('❌ Error initializing call logs database:', error);
      this.db = null;
      throw error;
    }
  }

  /**
   * Ensure database is initialized before any operation
   */
  private async ensureInitialized(): Promise<void> {
    // If already initialized and db exists, return immediately
    if (this.isInitialized && this.db) {
      return;
    }

    // If initialization is in progress, wait for it
    if (this.initPromise) {
      await this.initPromise;
      // Double-check after waiting
      if (!this.isInitialized || !this.db) {
        throw new Error('Database initialization failed or timed out');
      }
      return;
    }

    // Start initialization
    await this.initialize();
    
    // Verify initialization was successful
    if (!this.isInitialized || !this.db) {
      throw new Error('Database initialization failed');
    }
  }

  /**
   * Create call_logs table if it doesn't exist
   */
  private async createTables(): Promise<void> {
    if (!this.db) {
      throw new Error('Database not initialized - cannot create tables');
    }

    try {
      // Create table with call_status column
      console.log('📝 Creating call_logs table...');
      
      // Verify database is still valid
      if (!this.db) {
        throw new Error('Database connection lost before table creation');
      }
      
      await this.db.execAsync(`
        CREATE TABLE IF NOT EXISTS call_logs (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id TEXT NOT NULL,
          participant_id TEXT NOT NULL,
          participant_name TEXT NOT NULL,
          participant_full_name TEXT,
          participant_image_url TEXT,
          call_type TEXT NOT NULL CHECK(call_type IN ('incoming', 'outgoing')),
          call_duration INTEGER,
          call_status TEXT DEFAULT 'answered' CHECK(call_status IN ('answered', 'missed', 'declined', 'timeout')),
          channel_id TEXT NOT NULL,
          timestamp INTEGER NOT NULL,
          created_at INTEGER DEFAULT (strftime('%s', 'now') * 1000),
          UNIQUE(user_id, channel_id, timestamp)
        );
      `);
      console.log('✅ call_logs table created/verified');

      // Verify database is still valid before creating indexes
      if (!this.db) {
        throw new Error('Database connection lost after table creation');
      }

      // Create indexes separately to avoid issues
      try {
        if (this.db) {
          await this.db.execAsync(`CREATE INDEX IF NOT EXISTS idx_user_id ON call_logs(user_id);`);
        }
      } catch (error) {
        console.log('ℹ️ Index idx_user_id may already exist:', error);
      }

      try {
        if (this.db) {
          await this.db.execAsync(`CREATE INDEX IF NOT EXISTS idx_timestamp ON call_logs(timestamp DESC);`);
        }
      } catch (error) {
        console.log('ℹ️ Index idx_timestamp may already exist:', error);
      }

      try {
        if (this.db) {
          await this.db.execAsync(`CREATE INDEX IF NOT EXISTS idx_user_timestamp ON call_logs(user_id, timestamp DESC);`);
        }
      } catch (error) {
        console.log('ℹ️ Index idx_user_timestamp may already exist:', error);
      }

      // Check if call_status column exists, if not add it (migration)
      try {
        if (this.db) {
          const tableInfo = await this.db.getAllAsync(`PRAGMA table_info(call_logs)`);
          const hasCallStatus = tableInfo.some((col: any) => col.name === 'call_status');
          
          if (!hasCallStatus) {
            if (this.db) {
              await this.db.execAsync(`
                ALTER TABLE call_logs ADD COLUMN call_status TEXT DEFAULT 'answered' CHECK(call_status IN ('answered', 'missed', 'declined', 'timeout'));
              `);
              console.log('✅ Added call_status column to call_logs table');
            }
          }
        }
      } catch (error) {
        // Column might already exist or table might be new, ignore error
        console.log('ℹ️ call_status column check:', error);
      }
    } catch (error) {
      console.error('❌ Error creating call_logs table:', error);
      // Reset database on error
      this.db = null;
      this.isInitialized = false;
      throw error;
    }
  }

  /**
   * Get database instance - auto-initializes if needed
   * This ensures the database connection persists across app refreshes
   */
  private async getDb(): Promise<SQLite.SQLiteDatabase> {
    // Ensure database is initialized before returning
    await this.ensureInitialized();
    
    // Double-check database is not null
    if (!this.db) {
      // Try to re-initialize once
      console.log('⚠️ Database is null, attempting re-initialization...');
      this.isInitialized = false;
      this.initPromise = null;
      await this.initialize();
      
      if (!this.db) {
        throw new Error('Database initialization failed - database is null');
      }
    }
    
    return this.db;
  }

  /**
   * Save a call log entry
   */
  async saveCallLog(log: Omit<CallLog, 'id' | 'created_at'>): Promise<number> {
    try {
      // Ensure database is initialized
      await this.ensureInitialized();
      
      // Double-check database is ready
      if (!this.db || !this.isInitialized) {
        console.warn('⚠️ Database not ready for save, re-initializing...');
        await this.initialize();
      }
      
      const db = await this.getDb();
      
      if (!db) {
        throw new Error('Database connection is null');
      }
      
      // Small delay on Android before query
      if (Platform.OS === 'android') {
        await new Promise(resolve => setTimeout(resolve, 50));
      }
      
      const result = await db.runAsync(
        `INSERT INTO call_logs (
          user_id, participant_id, participant_name, participant_full_name,
          participant_image_url, call_type, call_duration, call_status, channel_id, timestamp
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          log.user_id,
          log.participant_id,
          log.participant_name,
          log.participant_full_name || null,
          log.participant_image_url || null,
          log.call_type,
          log.call_duration || null,
          log.call_status || 'answered', // Default to 'answered' if not provided
          log.channel_id,
          log.timestamp,
        ]
      );

      console.log('✅ Call log saved:', result.lastInsertRowId);
      return result.lastInsertRowId;
    } catch (error) {
      console.error('❌ Error saving call log:', error);
      throw error;
    }
  }

  /**
   * Get all call logs for a specific user, ordered by most recent first
   */
  async getCallLogs(userId: string, limit: number = 100): Promise<CallLog[]> {
    try {
      // Ensure database is initialized
      await this.ensureInitialized();
      
      // Double-check database is ready
      if (!this.db || !this.isInitialized) {
        console.warn('⚠️ Database not ready, re-initializing...');
        await this.initialize();
      }
      
      const db = await this.getDb();
      
      if (!db) {
        console.error('❌ Database connection is null after getDb()');
        return [];
      }
      
      // Small delay on Android before query
      if (Platform.OS === 'android') {
        await new Promise(resolve => setTimeout(resolve, 50));
      }
      
      const result = await db.getAllAsync<CallLog>(
        `SELECT * FROM call_logs 
         WHERE user_id = ? 
         ORDER BY timestamp DESC 
         LIMIT ?`,
        [userId, limit]
      );

      return result || [];
    } catch (error) {
      console.error('❌ Error fetching call logs:', error);
      // Return empty array instead of throwing to prevent app crash
      return [];
    }
  }

  /**
   * Get call logs for a specific participant (call history with a person)
   */
  async getCallLogsByParticipant(
    userId: string,
    participantId: string,
    limit: number = 50
  ): Promise<CallLog[]> {
    try {
      // Ensure database is initialized
      await this.ensureInitialized();
      
      // Double-check database is ready
      if (!this.db || !this.isInitialized) {
        console.warn('⚠️ Database not ready for participant logs, re-initializing...');
        await this.initialize();
      }
      
      const db = await this.getDb();
      
      if (!db) {
        console.error('❌ Database connection is null for participant logs');
        return [];
      }
      
      // Small delay on Android before query
      if (Platform.OS === 'android') {
        await new Promise(resolve => setTimeout(resolve, 50));
      }
      
      const result = await db.getAllAsync<CallLog>(
        `SELECT * FROM call_logs 
         WHERE user_id = ? AND participant_id = ? 
         ORDER BY timestamp DESC 
         LIMIT ?`,
        [userId, participantId, limit]
      );

      return result || [];
    } catch (error) {
      console.error('❌ Error fetching participant call logs:', error);
      return [];
    }
  }

  /**
   * Delete all call logs for a specific user (when user logs out or account is deleted)
   */
  async deleteUserCallLogs(userId: string): Promise<void> {
    try {
      const db = await this.getDb();
      
      await db.runAsync(
        `DELETE FROM call_logs WHERE user_id = ?`,
        [userId]
      );

      console.log(`✅ Deleted all call logs for user: ${userId}`);
    } catch (error) {
      console.error('❌ Error deleting user call logs:', error);
      throw error;
    }
  }

  /**
   * Delete a specific call log entry
   */
  async deleteCallLog(logId: number, userId: string): Promise<void> {
    try {
      const db = await this.getDb();
      
      await db.runAsync(
        `DELETE FROM call_logs WHERE id = ? AND user_id = ?`,
        [logId, userId]
      );

      console.log(`✅ Deleted call log: ${logId}`);
    } catch (error) {
      console.error('❌ Error deleting call log:', error);
      throw error;
    }
  }

  /**
   * Get call log statistics for a user
   */
  async getCallLogStats(userId: string): Promise<{
    total: number;
    incoming: number;
    outgoing: number;
    totalDuration: number;
  }> {
    try {
      // Ensure database is initialized
      await this.ensureInitialized();
      
      // Double-check database is ready
      if (!this.db || !this.isInitialized) {
        console.warn('⚠️ Database not ready for stats, re-initializing...');
        await this.initialize();
      }
      
      const db = await this.getDb();
      
      if (!db) {
        console.error('❌ Database connection is null for stats');
        return { total: 0, incoming: 0, outgoing: 0, totalDuration: 0 };
      }
      
      // Small delay on Android before query
      if (Platform.OS === 'android') {
        await new Promise(resolve => setTimeout(resolve, 50));
      }
      
      const result = await db.getFirstAsync<{
        total: number;
        incoming: number;
        outgoing: number;
        totalDuration: number;
      }>(
        `SELECT 
          COUNT(*) as total,
          SUM(CASE WHEN call_type = 'incoming' THEN 1 ELSE 0 END) as incoming,
          SUM(CASE WHEN call_type = 'outgoing' THEN 1 ELSE 0 END) as outgoing,
          COALESCE(SUM(call_duration), 0) as totalDuration
         FROM call_logs 
         WHERE user_id = ?`,
        [userId]
      );

      return result || { total: 0, incoming: 0, outgoing: 0, totalDuration: 0 };
    } catch (error) {
      console.error('❌ Error fetching call log stats:', error);
      return { total: 0, incoming: 0, outgoing: 0, totalDuration: 0 };
    }
  }

  /**
   * Close database connection
   */
  async close(): Promise<void> {
    if (this.db) {
      await this.db.closeAsync();
      this.db = null;
      console.log('✅ Database connection closed');
    }
  }
}

// Export singleton instance
export const callLogsDB = new CallLogsDatabase();


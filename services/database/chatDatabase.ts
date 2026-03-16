import { ConversationDto, MessageDto } from "@/helpers/types/chats/chat.type";
import * as SQLite from "expo-sqlite";
import { Platform } from "react-native";

class ChatDatabase {
  private db: SQLite.SQLiteDatabase | null = null;
  private dbName = "kudicall.db"; // Same DB as call logs
  private isInitialized = false;
  private initPromise: Promise<void> | null = null;

  /**
   * Initialize database connection
   */
  async initialize(): Promise<void> {
    if (this.isInitialized && this.db) {
      // Verify connection is still valid
      try {
        await this.db.getAllAsync("SELECT 1");
        return;
      } catch (error) {
        console.warn("⚠️ Database connection lost, reinitializing...");
        this.db = null;
        this.isInitialized = false;
        this.initPromise = null;
      }
    }

    if (this.initPromise) {
      return this.initPromise;
    }

    // On Android, add retry logic for initialization
    if (Platform.OS === "android") {
      const maxRetries = 3;
      let lastError: Error | null = null;

      for (let attempt = 0; attempt < maxRetries; attempt++) {
        try {
          if (attempt > 0) {
            const delay = 500 * attempt; // 500ms, 1000ms, 1500ms
            console.log(
              `🔄 Retrying database initialization (attempt ${attempt + 1}/${maxRetries}) after ${delay}ms...`
            );
            await new Promise((resolve) => setTimeout(resolve, delay));
          }

          this.initPromise = this._doInitialize();
          await this.initPromise;
          this.isInitialized = true;
          return; // Success!
        } catch (error) {
          lastError = error instanceof Error ? error : new Error(String(error));
          console.error(
            `❌ Database initialization attempt ${attempt + 1} failed:`,
            lastError
          );

          // Reset state for retry
          this.db = null;
          this.isInitialized = false;
          this.initPromise = null;
        }
      }

      // All retries failed
      throw (
        lastError ||
        new Error("Database initialization failed after all retries")
      );
    } else {
      // iOS - single attempt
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
  }

  /**
   * Internal initialization method
   */
  private async _doInitialize(): Promise<void> {
    try {
      console.log("🔄 Starting chat database initialization...");

      // Open database connection
      this.db = await SQLite.openDatabaseAsync(this.dbName);

      if (!this.db) {
        throw new Error(
          "Failed to open database connection - database is null"
        );
      }

      console.log("✅ Chat database connection opened, creating tables...");

      // Longer delay on Android to ensure database is ready
      if (Platform.OS === "android") {
        await new Promise((resolve) => setTimeout(resolve, 500)); // Increased to 500ms

        // Re-check database connection after delay
        if (!this.db) {
          // Try to reopen if lost
          console.log(
            "🔄 Database connection lost after delay, attempting to reopen..."
          );
          this.db = await SQLite.openDatabaseAsync(this.dbName);
          if (!this.db) {
            throw new Error(
              "Database connection lost after delay and failed to reopen"
            );
          }
        }

        // Verify connection is actually ready with a test query
        try {
          await this.db.getAllAsync("SELECT 1");
          console.log("✅ Database connection verified with test query");
        } catch (testError) {
          console.warn("⚠️ Test query failed, reopening database...");
          this.db = await SQLite.openDatabaseAsync(this.dbName);
          if (!this.db) {
            throw new Error(
              "Database connection failed test query and failed to reopen"
            );
          }
          // Try test query again
          await this.db.getAllAsync("SELECT 1");
        }
      }

      // Create tables
      await this.createTables();

      if (!this.db) {
        throw new Error("Database connection lost after table creation");
      }

      // Final verification on Android
      if (Platform.OS === "android") {
        try {
          await this.db.getAllAsync("SELECT 1");
        } catch (verifyError) {
          console.error("❌ Database connection lost after table creation");
          throw new Error("Database connection not valid after initialization");
        }
      }

      console.log("✅ Chat database initialized successfully");
    } catch (error) {
      console.error("❌ Error initializing chat database:", error);
      this.db = null;
      this.isInitialized = false;
      throw error;
    }
  }

  /**
   * Ensure database is initialized before any operation
   */
  private async ensureInitialized(): Promise<void> {
    if (this.isInitialized && this.db) {
      // Double-check database is still valid
      try {
        // Test query to ensure connection is alive
        await this.db.getAllAsync("SELECT 1");
        return;
      } catch (error) {
        console.warn("⚠️ Database connection lost, reinitializing...");
        this.db = null;
        this.isInitialized = false;
        this.initPromise = null; // Reset promise so we can retry
      }
    }

    // If initialization is in progress, wait for it with timeout
    if (this.initPromise) {
      try {
        // Wait for initialization with timeout (5 seconds for Android, 2 seconds for iOS)
        const timeout = Platform.OS === "android" ? 5000 : 2000;
        await Promise.race([
          this.initPromise,
          new Promise((_, reject) =>
            setTimeout(
              () => reject(new Error("Database initialization timeout")),
              timeout
            )
          ),
        ]);

        if (!this.isInitialized || !this.db) {
          throw new Error("Database initialization failed or timed out");
        }
        return;
      } catch (error) {
        console.error("❌ Error waiting for initialization:", error);
        // Reset and retry
        this.initPromise = null;
        this.isInitialized = false;
        this.db = null;
      }
    }

    // Retry initialization with exponential backoff (especially for Android)
    const maxRetries = Platform.OS === "android" ? 3 : 1;
    let lastError: Error | null = null;

    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        if (attempt > 0) {
          // Exponential backoff: 200ms, 400ms, 800ms
          const delay = 200 * Math.pow(2, attempt - 1);
          console.log(
            `🔄 Retrying database initialization (attempt ${attempt + 1}/${maxRetries}) after ${delay}ms...`
          );
          await new Promise((resolve) => setTimeout(resolve, delay));
        }

        // Call _doInitialize directly to avoid circular call
        await this._doInitialize();
        this.isInitialized = true;

        if (!this.db) {
          throw new Error(
            "Database initialization failed - db is null after init"
          );
        }

        // Verify connection with a test query
        await this.db.getAllAsync("SELECT 1");

        return; // Success!
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        console.error(
          `❌ Database initialization attempt ${attempt + 1} failed:`,
          lastError
        );

        // Reset state for retry
        this.db = null;
        this.isInitialized = false;
        this.initPromise = null;
      }
    }

    // All retries failed
    throw (
      lastError || new Error("Database initialization failed after all retries")
    );
  }

  /**
   * Ensure database connection is valid (Android-specific helper)
   */
  private async ensureConnectionValid(): Promise<void> {
    if (Platform.OS !== "android") {
      return; // Only needed on Android
    }

    // Add small delay to ensure database is ready
    await new Promise((resolve) => setTimeout(resolve, 100));

    if (!this.db) {
      console.log("🔄 Database connection is null, reopening...");
      this.db = await SQLite.openDatabaseAsync(this.dbName);
      if (!this.db) {
        throw new Error("Failed to reopen database connection");
      }
      // Add delay after reopening
      await new Promise((resolve) => setTimeout(resolve, 200));
    }

    // Verify connection with a test query
    try {
      await this.db.getAllAsync("SELECT 1");
    } catch (testError) {
      console.warn("⚠️ Database connection test failed, reopening...");
      this.db = await SQLite.openDatabaseAsync(this.dbName);
      if (!this.db) {
        throw new Error("Database connection test failed and failed to reopen");
      }
      // Add delay after reopening
      await new Promise((resolve) => setTimeout(resolve, 200));
      // Try test query again
      await this.db.getAllAsync("SELECT 1");
    }
  }

  /**
   * Create tables for conversations and messages
   */
  private async createTables(): Promise<void> {
    if (!this.db) {
      throw new Error("Database not initialized - cannot create tables");
    }

    try {
      // Add delay on Android before creating tables
      if (Platform.OS === "android") {
        await new Promise((resolve) => setTimeout(resolve, 200)); // Increased delay
        await this.ensureConnectionValid();
      }

      // Create conversations table
      console.log("📝 Creating conversations table...");

      // On Android, use runAsync with retry logic
      if (Platform.OS === "android") {
        let retries = 3;
        let lastError: Error | null = null;

        while (retries > 0) {
          try {
            if (!this.db) {
              throw new Error("Database connection is null");
            }

            await this.db.runAsync(`
              CREATE TABLE IF NOT EXISTS conversations (
                id TEXT PRIMARY KEY,
                other_participant_id TEXT NOT NULL,
                other_participant_name TEXT NOT NULL,
                other_participant_full_name TEXT,
                other_participant_profile_image_url TEXT,
                last_message_preview TEXT,
                last_message_type TEXT,
                last_message_created_at INTEGER,
                unread_count INTEGER DEFAULT 0,
                conversation_type TEXT,
                store_id TEXT,
                store_name TEXT,
                store_logo_url TEXT,
                room_name TEXT,
                created_at INTEGER,
                updated_at INTEGER,
                synced_at INTEGER,
                user_id TEXT NOT NULL
              )
            `);
            break; // Success, exit retry loop
          } catch (error) {
            lastError =
              error instanceof Error ? error : new Error(String(error));
            retries--;

            if (retries > 0) {
              console.log(
                `🔄 Retrying conversations table creation (${3 - retries + 1}/3)...`
              );
              await new Promise((resolve) => setTimeout(resolve, 200));

              // Ensure connection is valid
              await this.ensureConnectionValid();
            }
          }
        }

        if (retries === 0 && lastError) {
          throw lastError;
        }
      } else {
        await this.db.execAsync(`
          CREATE TABLE IF NOT EXISTS conversations (
            id TEXT PRIMARY KEY,
            other_participant_id TEXT NOT NULL,
            other_participant_name TEXT NOT NULL,
            other_participant_full_name TEXT,
            other_participant_profile_image_url TEXT,
            last_message_preview TEXT,
            last_message_type TEXT,
            last_message_created_at INTEGER,
            unread_count INTEGER DEFAULT 0,
            conversation_type TEXT,
            store_id TEXT,
            store_name TEXT,
            store_logo_url TEXT,
            room_name TEXT,
            created_at INTEGER,
            updated_at INTEGER,
            synced_at INTEGER,
            user_id TEXT NOT NULL
          );
        `);
      }
      console.log("✅ conversations table created/verified");

      // Create messages table
      console.log("📝 Creating messages table...");

      // Add delay on Android between table creations
      if (Platform.OS === "android") {
        await new Promise((resolve) => setTimeout(resolve, 200)); // Increased delay
        await this.ensureConnectionValid();
      }

      // On Android, use runAsync with retry logic
      if (Platform.OS === "android") {
        let retries = 3;
        let lastError: Error | null = null;

        while (retries > 0) {
          try {
            // Ensure connection is valid before each attempt
            await this.ensureConnectionValid();

            if (!this.db) {
              throw new Error(
                "Database connection is null after ensureConnectionValid"
              );
            }

            await this.db.runAsync(`
              CREATE TABLE IF NOT EXISTS messages (
                id TEXT PRIMARY KEY,
                conversation_id TEXT NOT NULL,
                sender_id TEXT NOT NULL,
                sender_name TEXT,
                sender_full_name TEXT,
                sender_profile_image_url TEXT,
                message_text TEXT,
                message_type TEXT NOT NULL,
                file_name TEXT,
                file_url TEXT,
                local_file_path TEXT,
                created_at INTEGER NOT NULL,
                read_at INTEGER,
                sync_status TEXT DEFAULT 'synced',
                user_id TEXT NOT NULL,
                FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
              )
            `);
            break; // Success, exit retry loop
          } catch (error) {
            lastError =
              error instanceof Error ? error : new Error(String(error));
            retries--;

            if (retries > 0) {
              console.log(
                `🔄 Retrying messages table creation (${3 - retries + 1}/3)...`
              );
              await new Promise((resolve) => setTimeout(resolve, 300)); // Increased delay

              // Ensure connection is valid
              await this.ensureConnectionValid();
            }
          }
        }

        if (retries === 0 && lastError) {
          throw lastError;
        }
      } else {
        await this.db.execAsync(`
          CREATE TABLE IF NOT EXISTS messages (
            id TEXT PRIMARY KEY,
            conversation_id TEXT NOT NULL,
            sender_id TEXT NOT NULL,
            sender_name TEXT,
            sender_full_name TEXT,
            sender_profile_image_url TEXT,
            message_text TEXT,
            message_type TEXT NOT NULL,
            file_name TEXT,
            file_url TEXT,
            local_file_path TEXT,
            created_at INTEGER NOT NULL,
            read_at INTEGER,
            sync_status TEXT DEFAULT 'synced',
            user_id TEXT NOT NULL,
            FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
          );
        `);
      }
      console.log("✅ messages table created/verified");

      // Ensure new columns exist (backward compatible migrations)
      await this.ensureMessageColumns();

      // Create indexes for performance
      try {
        // Add delay on Android before creating indexes
        if (Platform.OS === "android") {
          await new Promise((resolve) => setTimeout(resolve, 50));
        }

        // On Android, create indexes one by one using runAsync for better reliability
        if (Platform.OS === "android") {
          await this.db.runAsync(
            `CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id, created_at DESC)`
          );
          await this.db.runAsync(
            `CREATE INDEX IF NOT EXISTS idx_messages_sync_status ON messages(sync_status)`
          );
          await this.db.runAsync(
            `CREATE INDEX IF NOT EXISTS idx_conversations_user ON conversations(user_id, last_message_created_at DESC)`
          );
        } else {
          await this.db.execAsync(`
            CREATE INDEX IF NOT EXISTS idx_messages_conversation 
            ON messages(conversation_id, created_at DESC);
          `);
          await this.db.execAsync(`
            CREATE INDEX IF NOT EXISTS idx_messages_sync_status 
            ON messages(sync_status);
          `);
          await this.db.execAsync(`
            CREATE INDEX IF NOT EXISTS idx_conversations_user 
            ON conversations(user_id, last_message_created_at DESC);
          `);
        }
        console.log("✅ Indexes created/verified");
      } catch (error) {
        console.log("ℹ️ Indexes may already exist:", error);
      }
    } catch (error) {
      console.error("❌ Error creating chat tables:", error);
      throw error;
    }
  }

  /**
   * Ensure new message columns exist for backward compatibility
   */
  private async ensureMessageColumns(): Promise<void> {
    if (!this.db) return;

    try {
      const columns = await this.db.getAllAsync<any>(
        `PRAGMA table_info(messages)`
      );
      const columnNames = columns.map((c: any) => c.name);

      // Add local_file_path if missing (stores local cached audio path)
      if (!columnNames.includes("local_file_path")) {
        console.log("⚙️ Adding local_file_path column to messages table...");
        await this.db.execAsync(
          `ALTER TABLE messages ADD COLUMN local_file_path TEXT;`
        );
      }

      // Add reply_to_message_id if missing (stores ID of message being replied to)
      if (!columnNames.includes("reply_to_message_id")) {
        console.log(
          "⚙️ Adding reply_to_message_id column to messages table..."
        );
        await this.db.execAsync(
          `ALTER TABLE messages ADD COLUMN reply_to_message_id TEXT;`
        );
      }

      // Add reply_to_data if missing (stores JSON of replied message data)
      if (!columnNames.includes("reply_to_data")) {
        console.log("⚙️ Adding reply_to_data column to messages table...");
        await this.db.execAsync(
          `ALTER TABLE messages ADD COLUMN reply_to_data TEXT;`
        );
      }

      // Add instant_product_data if missing (stores JSON of instant product for message_type instant_product)
      if (!columnNames.includes("instant_product_data")) {
        console.log("⚙️ Adding instant_product_data column to messages table...");
        await this.db.execAsync(
          `ALTER TABLE messages ADD COLUMN instant_product_data TEXT;`
        );
      }

      if (!columnNames.includes("custom_event_type")) {
        console.log("⚙️ Adding custom_event_type column to messages table...");
        await this.db.execAsync(
          `ALTER TABLE messages ADD COLUMN custom_event_type TEXT;`
        );
      }
    } catch (error) {
      console.warn(
        "ℹ️ Skipping ensureMessageColumns (may already exist):",
        error
      );
    }
  }

  /**
   * Save conversation to local DB
   */
  async saveConversation(
    conversation: ConversationDto,
    userId: string
  ): Promise<void> {
    try {
      await this.ensureInitialized();
      if (!this.db) {
        throw new Error("Database not initialized after ensureInitialized");
      }

      // Add small delay on Android to ensure database is ready
      if (Platform.OS === "android") {
        await new Promise((resolve) => setTimeout(resolve, 50));
        // Re-check after delay
        if (!this.db) {
          throw new Error("Database connection lost after delay");
        }
      }

      // CRITICAL: When updating an existing conversation, preserve the unread_count from SQLite
      // This prevents overwriting the correct unread_count that was incremented by updateConversationUnreadCount
      let unreadCountToSave = conversation.unread_count;

      // Check if conversation already exists in SQLite
      const existingConv = await this.db.getFirstAsync<{
        unread_count: number;
      }>(
        `SELECT unread_count FROM conversations WHERE id = ? AND user_id = ?`,
        [conversation.id, userId]
      );

      // If conversation exists and unread_count is not explicitly provided or is 0 in the incoming data,
      // preserve the existing unread_count from SQLite (it might have been incremented)
      if (
        existingConv &&
        (unreadCountToSave === undefined || unreadCountToSave === 0)
      ) {
        // Only preserve if the incoming unread_count is 0 or undefined
        // If it's explicitly set to a value > 0, use that (for new conversations or explicit updates)
        if (
          conversation.unread_count === 0 ||
          conversation.unread_count === undefined
        ) {
          unreadCountToSave = existingConv.unread_count || 0;
          console.log(
            `💾 [saveConversation] Preserving existing unread_count ${unreadCountToSave} for conversation ${conversation.id}`
          );
        }
      }

      await this.db.runAsync(
        `INSERT OR REPLACE INTO conversations (
          id, other_participant_id, other_participant_name, other_participant_full_name,
          other_participant_profile_image_url, last_message_preview, last_message_type,
          last_message_created_at, unread_count, conversation_type, store_id, store_name,
          store_logo_url, room_name, created_at, updated_at, synced_at, user_id
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          conversation.id,
          conversation.other_participant_id,
          conversation.other_participant_name,
          conversation.other_participant_full_name || null,
          conversation.other_participant_profile_image_url || null,
          conversation.last_message_preview || null,
          conversation.last_message_type || null,
          // Map last_message_at to last_message_created_at if needed
          conversation.last_message_created_at || conversation.last_message_at
            ? new Date(
                conversation.last_message_created_at ||
                  conversation.last_message_at ||
                  ""
              ).getTime()
            : null,
          unreadCountToSave !== undefined
            ? unreadCountToSave
            : conversation.unread_count || 0,
          conversation.conversation_type || conversation.type || null,
          conversation.store_id || null,
          conversation.store_name || null,
          conversation.store_logo_url || null,
          conversation.room_name || null,
          conversation.created_at
            ? new Date(conversation.created_at).getTime()
            : Date.now(),
          conversation.updated_at
            ? new Date(conversation.updated_at).getTime()
            : Date.now(),
          Date.now(), // synced_at
          userId,
        ]
      );
    } catch (error) {
      console.error("❌ Error saving conversation:", error);
      // On Android, try to reinitialize and retry once
      if (
        Platform.OS === "android" &&
        error instanceof Error &&
        error.message.includes("NullPointerException")
      ) {
        console.log("🔄 Retrying conversation save after reinitialization...");
        this.db = null;
        this.isInitialized = false;
        this.initPromise = null;
        try {
          await this.ensureInitialized();
          if (this.db) {
            // CRITICAL: When updating an existing conversation, preserve the unread_count from SQLite
            let unreadCountToSave = conversation.unread_count;

            // Check if conversation already exists in SQLite
            const existingConvRetry = await this.db.getFirstAsync<{
              unread_count: number;
            }>(
              `SELECT unread_count FROM conversations WHERE id = ? AND user_id = ?`,
              [conversation.id, userId]
            );

            // If conversation exists and unread_count is not explicitly provided or is 0 in the incoming data,
            // preserve the existing unread_count from SQLite
            if (
              existingConvRetry &&
              (unreadCountToSave === undefined || unreadCountToSave === 0)
            ) {
              if (
                conversation.unread_count === 0 ||
                conversation.unread_count === undefined
              ) {
                unreadCountToSave = existingConvRetry.unread_count || 0;
                console.log(
                  `💾 [saveConversation retry] Preserving existing unread_count ${unreadCountToSave} for conversation ${conversation.id}`
                );
              }
            }

            await this.db.runAsync(
              `INSERT OR REPLACE INTO conversations (
                id, other_participant_id, other_participant_name, other_participant_full_name,
                other_participant_profile_image_url, last_message_preview, last_message_type,
                last_message_created_at, unread_count, conversation_type, store_id, store_name,
                store_logo_url, room_name, created_at, updated_at, synced_at, user_id
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
              [
                conversation.id,
                conversation.other_participant_id,
                conversation.other_participant_name,
                conversation.other_participant_full_name || null,
                conversation.other_participant_profile_image_url || null,
                conversation.last_message_preview || null,
                conversation.last_message_type || null,
                // Map last_message_at to last_message_created_at if needed
                conversation.last_message_created_at ||
                conversation.last_message_at
                  ? new Date(
                      conversation.last_message_created_at ||
                        conversation.last_message_at ||
                        ""
                    ).getTime()
                  : null,
                unreadCountToSave !== undefined
                  ? unreadCountToSave
                  : conversation.unread_count || 0,
                conversation.conversation_type || conversation.type || null,
                conversation.store_id || null,
                conversation.store_name || null,
                conversation.store_logo_url || null,
                conversation.room_name || null,
                conversation.created_at
                  ? new Date(conversation.created_at).getTime()
                  : Date.now(),
                conversation.updated_at
                  ? new Date(conversation.updated_at).getTime()
                  : Date.now(),
                Date.now(), // synced_at
                userId,
              ]
            );
            console.log("✅ Conversation saved successfully on retry");
            return;
          }
        } catch (retryError) {
          console.error("❌ Retry also failed:", retryError);
        }
      }
      throw error;
    }
  }

  /**
   * Save message to local DB
   */
  async saveMessage(
    message: MessageDto,
    userId: string,
    syncStatus: "synced" | "pending" | "failed" = "synced"
  ): Promise<void> {
    await this.ensureInitialized();
    if (!this.db) throw new Error("Database not initialized");

    // On Android, use retry logic with connection validation
    if (Platform.OS === "android") {
      const maxRetries = 3;
      let lastError: Error | null = null;

      for (let attempt = 0; attempt < maxRetries; attempt++) {
        try {
          if (attempt > 0) {
            const delay = 200 * attempt; // 200ms, 400ms, 600ms
            console.log(
              `🔄 Retrying message save (attempt ${attempt + 1}/${maxRetries}) after ${delay}ms...`
            );
            await new Promise((resolve) => setTimeout(resolve, delay));
          }

          // Ensure connection is valid before each attempt
          await this.ensureConnectionValid();

          if (!this.db) {
            throw new Error(
              "Database connection is null after ensureConnectionValid"
            );
          }

          // Add small delay before runAsync
          await new Promise((resolve) => setTimeout(resolve, 100));

          await this.db.runAsync(
            `INSERT OR REPLACE INTO messages (
              id, conversation_id, sender_id, sender_name, sender_full_name,
              sender_profile_image_url, message_text, message_type, file_name,
              file_url, local_file_path, created_at, read_at, sync_status, user_id,
              reply_to_message_id, reply_to_data, instant_product_data, custom_event_type
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              message.id,
              message.conversation_id,
              message.sender_id,
              message.sender_name || null,
              message.sender_full_name || null,
              message.sender_profile_image_url || null,
              message.message_text || null,
              message.message_type,
              message.file_name || null,
              message.file_url || null,
              (message as any).local_file_path || null,
              new Date(message.created_at).getTime(),
              message.read_at ? new Date(message.read_at).getTime() : null,
              syncStatus,
              userId,
              (message as any).reply_to_message_id || null,
              (message as any).reply_to_data
                ? JSON.stringify((message as any).reply_to_data)
                : null,
              (message as any).instant_product
                ? JSON.stringify((message as any).instant_product)
                : null,
              message.custom_event_type || null,
            ]
          );

          // Success!
          return;
        } catch (error) {
          lastError = error instanceof Error ? error : new Error(String(error));
          console.error(
            `❌ Message save attempt ${attempt + 1} failed:`,
            lastError
          );

          // Reset state for retry
          if (attempt < maxRetries - 1) {
            this.db = null;
            this.isInitialized = false;
            this.initPromise = null;
          }
        }
      }

      // All retries failed
      console.error("❌ Failed to save message after all retries:", lastError);
      throw lastError || new Error("Failed to save message after all retries");
    } else {
      // iOS - single attempt
      try {
        await this.db.runAsync(
          `INSERT OR REPLACE INTO messages (
            id, conversation_id, sender_id, sender_name, sender_full_name,
            sender_profile_image_url, message_text, message_type, file_name,
            file_url, local_file_path, created_at, read_at, sync_status, user_id,
            reply_to_message_id, reply_to_data, instant_product_data, custom_event_type
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            message.id,
            message.conversation_id,
            message.sender_id,
            message.sender_name || null,
            message.sender_full_name || null,
            message.sender_profile_image_url || null,
            message.message_text || null,
            message.message_type,
            message.file_name || null,
            message.file_url || null,
            (message as any).local_file_path || null,
            new Date(message.created_at).getTime(),
            message.read_at ? new Date(message.read_at).getTime() : null,
            syncStatus,
            userId,
            (message as any).reply_to_message_id || null,
            (message as any).reply_to_data
              ? JSON.stringify((message as any).reply_to_data)
              : null,
            (message as any).instant_product
              ? JSON.stringify((message as any).instant_product)
              : null,
            message.custom_event_type || null,
          ]
        );
      } catch (error) {
        console.error("❌ Error saving message:", error);
        throw error;
      }
    }
  }

  /**
   * Get conversations from local DB
   */
  async getConversations(userId: string): Promise<ConversationDto[]> {
    await this.ensureInitialized();
    if (!this.db) throw new Error("Database not initialized");

    try {
      const rows = await this.db.getAllAsync<any>(
        `SELECT * FROM conversations WHERE user_id = ? ORDER BY last_message_created_at DESC`,
        [userId]
      );

      return rows.map((row) => ({
        id: row.id,
        other_participant_id: row.other_participant_id,
        other_participant_name: row.other_participant_name,
        other_participant_full_name: row.other_participant_full_name,
        other_participant_profile_image_url:
          row.other_participant_profile_image_url,
        last_message_preview: row.last_message_preview,
        last_message_type: row.last_message_type,
        last_message_created_at: row.last_message_created_at
          ? new Date(row.last_message_created_at).toISOString()
          : undefined,
        unread_count: row.unread_count || 0,
        conversation_type: row.conversation_type,
        store_id: row.store_id,
        store_name: row.store_name,
        store_logo_url: row.store_logo_url,
        room_name: row.room_name,
        created_at: row.created_at
          ? new Date(row.created_at).toISOString()
          : undefined,
        updated_at: row.updated_at
          ? new Date(row.updated_at).toISOString()
          : undefined,
      }));
    } catch (error) {
      console.error("❌ Error getting conversations:", error);
      return [];
    }
  }

  /**
   * Get messages from local DB
   */
  async getMessages(
    conversationId: string,
    userId: string,
    limit: number = 50,
    offset: number = 0
  ): Promise<MessageDto[]> {
    await this.ensureInitialized();
    if (!this.db) throw new Error("Database not initialized");

    try {
      const rows = await this.db.getAllAsync<any>(
        `SELECT * FROM messages 
         WHERE conversation_id = ? AND user_id = ?
         ORDER BY created_at DESC 
         LIMIT ? OFFSET ?`,
        [conversationId, userId, limit, offset]
      );

      return rows.map((row) => {
        const baseMessage: any = {
          id: row.id,
          conversation_id: row.conversation_id,
          sender_id: row.sender_id,
          sender_name: row.sender_name,
          sender_full_name: row.sender_full_name,
          sender_profile_image_url: row.sender_profile_image_url,
          message_text: row.message_text,
          message_type: row.message_type,
          file_name: row.file_name,
          file_url: row.file_url,
          local_file_path: row.local_file_path,
          created_at: new Date(row.created_at).toISOString(),
          read_at: row.read_at
            ? new Date(row.read_at).toISOString()
            : undefined,
          sync_status: row.sync_status || "synced",
        };

        // Parse and add reply_to data if it exists
        if (row.reply_to_data) {
          try {
            baseMessage.reply_to = JSON.parse(row.reply_to_data);
          } catch (error) {
            console.warn("Failed to parse reply_to_data:", error);
          }
        }

        // Parse and add instant_product data if it exists (for message_type instant_product)
        if (row.instant_product_data) {
          try {
            baseMessage.instant_product = JSON.parse(row.instant_product_data);
          } catch (error) {
            console.warn("Failed to parse instant_product_data:", error);
          }
        }

        if (row.custom_event_type) {
          baseMessage.custom_event_type = row.custom_event_type;
        }

        return baseMessage as MessageDto & { sync_status?: string };
      });
    } catch (error) {
      console.error("❌ Error getting messages:", error);
      return [];
    }
  }

  /**
   * Update message sync status
   */
  async updateMessageSyncStatus(
    messageId: string,
    status: "synced" | "pending" | "failed"
  ): Promise<void> {
    await this.ensureInitialized();
    if (!this.db) throw new Error("Database not initialized");

    try {
      await this.db.runAsync(
        `UPDATE messages SET sync_status = ? WHERE id = ?`,
        [status, messageId]
      );
    } catch (error) {
      console.error("❌ Error updating message sync status:", error);
      throw error;
    }
  }

  /**
   * Delete a message by ID (used to remove temp messages after server confirms)
   */
  async deleteMessage(messageId: string): Promise<void> {
    await this.ensureInitialized();
    if (!this.db) throw new Error("Database not initialized");

    try {
      await this.db.runAsync(`DELETE FROM messages WHERE id = ?`, [messageId]);
    } catch (error) {
      console.error("❌ Error deleting message:", error);
      throw error;
    }
  }

  /**
   * Delete all temp messages from SQLite (cleanup for stuck temp messages)
   * Call this to clean up old temp messages that were never properly replaced
   */
  async cleanupTempMessages(): Promise<number> {
    await this.ensureInitialized();
    if (!this.db) throw new Error("Database not initialized");

    try {
      const result = await this.db.runAsync(
        `DELETE FROM messages WHERE id LIKE 'temp-%'`
      );
      const deletedCount = result.changes || 0;
      return deletedCount;
    } catch (error) {
      console.error("❌ Error cleaning up temp messages:", error);
      throw error;
    }
  }

  /**
   * Update local file path for a message (used after download/cache)
   */
  async setLocalPath(
    messageId: string,
    userId: string,
    localPath: string | null
  ): Promise<void> {
    await this.ensureInitialized();
    if (!this.db) throw new Error("Database not initialized");

    try {
      await this.db.runAsync(
        `UPDATE messages SET local_file_path = ? WHERE id = ? AND user_id = ?`,
        [localPath, messageId, userId]
      );
    } catch (error) {
      console.error("❌ Error updating local file path:", error);
      throw error;
    }
  }

  /**
   * Update message text (for editing messages)
   */
  async updateMessageText(
    messageId: string,
    userId: string,
    newText: string
  ): Promise<void> {
    await this.ensureInitialized();
    if (!this.db) throw new Error("Database not initialized");

    try {
      await this.db.runAsync(
        `UPDATE messages SET message_text = ? WHERE id = ? AND user_id = ?`,
        [newText, messageId, userId]
      );
      console.log(`✅ Updated message text for message ${messageId}`);
    } catch (error) {
      console.error("❌ Error updating message text:", error);
      throw error;
    }
  }

  /**
   * Mark messages as read by updating read_at timestamp
   */
  async markMessagesAsRead(
    messageIds: string[],
    userId: string,
    readAt: string = new Date().toISOString()
  ): Promise<void> {
    await this.ensureInitialized();
    if (!this.db) throw new Error("Database not initialized");

    try {
      const readAtTimestamp = new Date(readAt).getTime();

      // Update all messages in a single transaction
      for (const messageId of messageIds) {
        await this.db.runAsync(
          `UPDATE messages SET read_at = ? WHERE id = ? AND user_id = ?`,
          [readAtTimestamp, messageId, userId]
        );
      }

      console.log(`✅ Marked ${messageIds.length} messages as read in SQLite`);
    } catch (error) {
      console.error("❌ Error marking messages as read:", error);
      throw error;
    }
  }

  /**
   * Get pending messages (for sync)
   */
  async getPendingMessages(userId: string): Promise<MessageDto[]> {
    await this.ensureInitialized();
    if (!this.db) throw new Error("Database not initialized");

    try {
      const rows = await this.db.getAllAsync<any>(
        `SELECT * FROM messages 
         WHERE user_id = ? AND sync_status = 'pending'
         ORDER BY created_at ASC`,
        [userId]
      );

      return rows.map((row) => ({
        id: row.id,
        conversation_id: row.conversation_id,
        sender_id: row.sender_id,
        sender_name: row.sender_name,
        sender_full_name: row.sender_full_name,
        sender_profile_image_url: row.sender_profile_image_url,
        message_text: row.message_text,
        message_type: row.message_type,
        file_name: row.file_name,
        file_url: row.file_url,
        local_file_path: row.local_file_path,
        created_at: new Date(row.created_at).toISOString(),
        read_at: row.read_at ? new Date(row.read_at).toISOString() : undefined,
      }));
    } catch (error) {
      console.error("❌ Error getting pending messages:", error);
      return [];
    }
  }

  /**
   * Reset unread count for a conversation (when user opens it)
   */
  async resetUnreadCount(
    conversationId: string,
    userId: string
  ): Promise<void> {
    await this.ensureInitialized();
    if (!this.db) throw new Error("Database not initialized");

    try {
      await this.db.runAsync(
        `UPDATE conversations SET unread_count = 0 WHERE id = ? AND user_id = ?`,
        [conversationId, userId]
      );
      console.log("✅ Reset unread count for conversation:", conversationId);
    } catch (error) {
      console.error("❌ Error resetting unread count:", error);
      throw error;
    }
  }

  /**
   * Mark a specific message as read (for WebSocket read receipts)
   */
  async markMessageAsRead(messageId: string, readAt: string): Promise<void> {
    await this.ensureInitialized();
    if (!this.db) throw new Error("Database not initialized");

    try {
      await this.db.runAsync(
        `UPDATE messages 
         SET read_at = ? 
         WHERE id = ? AND read_at IS NULL`,
        [readAt, messageId]
      );
      console.log(`✅ Marked message ${messageId} as read in SQLite`);
    } catch (error) {
      console.error("❌ Error marking message as read:", error);
      throw error;
    }
  }

  /**
   * Increment or decrement unread count for a conversation
   * This ensures we properly increment instead of replacing the count
   */
  async updateConversationUnreadCount(
    conversationId: string,
    userId: string,
    incrementBy: number
  ): Promise<void> {
    await this.ensureInitialized();
    if (!this.db) throw new Error("Database not initialized");

    try {
      // Use atomic increment to prevent race conditions
      // First get current count, then update atomically
      const result = await this.db.getFirstAsync<{ unread_count: number }>(
        `SELECT unread_count FROM conversations WHERE id = ? AND user_id = ?`,
        [conversationId, userId]
      );

      const currentCount = result?.unread_count || 0;
      const newCount = Math.max(0, currentCount + incrementBy); // Don't go below 0

      await this.db.runAsync(
        `UPDATE conversations SET unread_count = ? WHERE id = ? AND user_id = ?`,
        [newCount, conversationId, userId]
      );
      console.log(
        `✅ Incremented unread count for conversation ${conversationId}: ${currentCount} -> ${newCount} (increment: ${incrementBy})`
      );
    } catch (error) {
      console.error("❌ Error updating unread count:", error);
      throw error;
    }
  }

  /**
   * Update specific conversation fields without touching unread_count
   * This prevents race conditions where saveConversation might overwrite incremented unread_count
   */
  async updateConversationFields(
    conversationId: string,
    userId: string,
    fields: {
      last_message_preview?: string;
      last_message_type?: string;
      last_message_at?: string; // This is an alias for last_message_created_at - will be mapped
      last_message_created_at?: string;
      other_participant_name?: string;
      other_participant_full_name?: string;
      other_participant_profile_image_url?: string;
      store_name?: string;
      store_logo_url?: string;
    }
  ): Promise<void> {
    await this.ensureInitialized();
    if (!this.db) throw new Error("Database not initialized");

    try {
      // Build dynamic UPDATE query based on provided fields
      const updates: string[] = [];
      const values: any[] = [];

      if (fields.last_message_preview !== undefined) {
        updates.push("last_message_preview = ?");
        values.push(fields.last_message_preview);
      }
      if (fields.last_message_type !== undefined) {
        updates.push("last_message_type = ?");
        values.push(fields.last_message_type);
      }
      // Map last_message_at to last_message_created_at (they're the same field)
      // The database schema only has last_message_created_at, not last_message_at
      // If both are provided, last_message_created_at takes precedence
      if (
        fields.last_message_created_at !== undefined ||
        fields.last_message_at !== undefined
      ) {
        const timestampToUpdate =
          fields.last_message_created_at !== undefined
            ? fields.last_message_created_at
            : fields.last_message_at;

        // Only update last_message_created_at (the actual column name in the database)
        updates.push("last_message_created_at = ?");
        values.push(
          timestampToUpdate ? new Date(timestampToUpdate).getTime() : null
        );
      }
      if (fields.other_participant_name !== undefined) {
        updates.push("other_participant_name = ?");
        values.push(fields.other_participant_name);
      }
      if (fields.other_participant_full_name !== undefined) {
        updates.push("other_participant_full_name = ?");
        values.push(fields.other_participant_full_name);
      }
      if (fields.other_participant_profile_image_url !== undefined) {
        updates.push("other_participant_profile_image_url = ?");
        values.push(fields.other_participant_profile_image_url);
      }
      if (fields.store_name !== undefined) {
        updates.push("store_name = ?");
        values.push(fields.store_name);
      }
      if (fields.store_logo_url !== undefined) {
        updates.push("store_logo_url = ?");
        values.push(fields.store_logo_url);
      }

      if (updates.length === 0) {
        console.log("⚠️ No fields to update");
        return;
      }

      // Always update updated_at
      updates.push("updated_at = ?");
      values.push(Date.now());

      // Add WHERE clause values
      values.push(conversationId, userId);

      const query = `UPDATE conversations SET ${updates.join(", ")} WHERE id = ? AND user_id = ?`;
      await this.db.runAsync(query, values);
      console.log(`✅ Updated conversation fields for ${conversationId}`);
    } catch (error) {
      console.error("❌ Error updating conversation fields:", error);
      throw error;
    }
  }

  /**
   * Delete conversation and its messages
   */
  async deleteConversation(
    conversationId: string,
    userId: string
  ): Promise<void> {
    await this.ensureInitialized();
    if (!this.db) throw new Error("Database not initialized");

    try {
      // Delete messages first (foreign key constraint)
      await this.db.runAsync(
        `DELETE FROM messages WHERE conversation_id = ? AND user_id = ?`,
        [conversationId, userId]
      );

      // Delete conversation
      await this.db.runAsync(
        `DELETE FROM conversations WHERE id = ? AND user_id = ?`,
        [conversationId, userId]
      );
    } catch (error) {
      console.error("❌ Error deleting conversation:", error);
      throw error;
    }
  }

  /**
   * Get shared files (media files) for a conversation
   * Returns messages with types: image, video, audio, file, document
   */
  async getSharedFiles(
    conversationId: string,
    userId: string
  ): Promise<MessageDto[]> {
    await this.ensureInitialized();
    if (!this.db) throw new Error("Database not initialized");

    try {
      const rows = await this.db.getAllAsync<any>(
        `SELECT * FROM messages 
         WHERE conversation_id = ? 
         AND user_id = ? 
         AND message_type IN ('image', 'video', 'audio', 'file', 'document')
         ORDER BY created_at DESC`,
        [conversationId, userId]
      );

      return rows.map((row) => ({
        id: row.id,
        conversation_id: row.conversation_id,
        sender_id: row.sender_id,
        sender_name: row.sender_name,
        sender_full_name: row.sender_full_name,
        sender_profile_image_url: row.sender_profile_image_url,
        message_text: row.message_text,
        message_type: row.message_type,
        file_name: row.file_name,
        file_url: row.file_url,
        local_file_path: row.local_file_path,
        created_at: new Date(row.created_at).toISOString(),
        read_at: row.read_at ? new Date(row.read_at).toISOString() : undefined,
      }));
    } catch (error) {
      console.error("❌ Error getting shared files:", error);
      return [];
    }
  }

  /**
   * Close database connection
   */
  async close(): Promise<void> {
    if (this.db) {
      await this.db.closeAsync();
      this.db = null;
      this.isInitialized = false;
      console.log("✅ Chat database connection closed");
    }
  }
}

export const chatDB = new ChatDatabase();

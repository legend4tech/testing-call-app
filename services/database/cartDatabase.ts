import * as SQLite from 'expo-sqlite';

export interface CartItem {
  id?: number;
  user_id: string;
  item_id: string;
  product: any;
  quantity: number;
  complementaryItems?: any[];
  extraItems?: any[];
  note?: string;
  chat_message_id?: string | null;
  created_at?: number;
  updated_at?: number;
}

/**
 * Safe JSON stringify that handles circular references and non-serializable values
 * This is critical for Android compatibility
 */
function safeStringify(obj: any): string {
  if (obj === null || obj === undefined) {
    return 'null';
  }

  try {
    // Handle primitives
    if (typeof obj !== 'object') {
      return JSON.stringify(obj);
    }

    // Create a Set to track circular references
    const seen = new WeakSet();
    
    const replacer = (key: string, value: any): any => {
      // Skip functions
      if (typeof value === 'function') {
        return undefined;
      }

      // Handle circular references
      if (typeof value === 'object' && value !== null) {
        if (seen.has(value)) {
          return '[Circular]';
        }
        seen.add(value);
      }

      // Convert undefined to null (JSON doesn't support undefined)
      if (value === undefined) {
        return null;
      }

      // Handle Date objects
      if (value instanceof Date) {
        return value.toISOString();
      }

      return value;
    };

    return JSON.stringify(obj, replacer);
  } catch (error) {
    console.error('❌ Error in safeStringify:', error);
    // Fallback: try to stringify a simplified version
    try {
      const simplified = {
        id: obj?.id,
        name: obj?.name || obj?.product_name,
        price: obj?.price,
        quantity: obj?.quantity,
        store_id: obj?.store_id,
        store_name: obj?.store_name,
      };
      return JSON.stringify(simplified);
    } catch (fallbackError) {
      console.error('❌ Error in safeStringify fallback:', fallbackError);
      return '{}';
    }
  }
}

class CartDatabase {
  private db: SQLite.SQLiteDatabase | null = null;
  private dbName = 'kudicall.db';
  private initPromise: Promise<void> | null = null;
  private isInitialized = false;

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
      throw error;
    }
  }

  /**
   * Internal initialization method
   */
  private async _doInitialize(): Promise<void> {
    try {
      this.db = await SQLite.openDatabaseAsync(this.dbName);
      await this.createTables();
      await this.runMigrations();
      console.log('✅ Cart database initialized');
    } catch (error) {
      console.error('❌ Error initializing cart database:', error);
      this.db = null;
      throw error;
    }
  }

  /**
   * Create cart_items table if it doesn't exist
   */
  private async createTables(): Promise<void> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    await this.db.execAsync(`
      CREATE TABLE IF NOT EXISTS cart_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT NOT NULL,
        item_id TEXT NOT NULL,
        product TEXT NOT NULL,
        quantity INTEGER NOT NULL DEFAULT 1,
        complementaryItems TEXT,
        extraItems TEXT,
        note TEXT,
        created_at INTEGER DEFAULT (strftime('%s', 'now') * 1000),
        updated_at INTEGER DEFAULT (strftime('%s', 'now') * 1000),
        UNIQUE(user_id, item_id)
      );

      CREATE INDEX IF NOT EXISTS idx_cart_user_id ON cart_items(user_id);
      CREATE INDEX IF NOT EXISTS idx_cart_item_id ON cart_items(item_id);
      CREATE INDEX IF NOT EXISTS idx_cart_user_item ON cart_items(user_id, item_id);
    `);
  }

  private async runMigrations(): Promise<void> {
    if (!this.db) return;

    try {
      const columns = await this.db.getAllAsync<{ name: string }>(
        `PRAGMA table_info(cart_items)`
      );
      const columnNames = columns.map((c) => c.name);

      if (!columnNames.includes('chat_message_id')) {
        await this.db.execAsync(
          `ALTER TABLE cart_items ADD COLUMN chat_message_id TEXT`
        );
        console.log('✅ Added chat_message_id column to cart_items');
      }
    } catch (error) {
      console.error('❌ Error running cart DB migrations:', error);
    }
  }

  /**
   * Ensure database is initialized before use
   * This is critical for Android where initialization might be async
   */
  private async ensureInitialized(): Promise<void> {
    if (!this.isInitialized || !this.db) {
      await this.initialize();
    }
  }

  /**
   * Get database instance - ensures initialization first
   */
  private async getDb(): Promise<SQLite.SQLiteDatabase> {
    await this.ensureInitialized();
    if (!this.db) {
      throw new Error('Database initialization failed');
    }
    return this.db;
  }

  /**
   * Add or update item in cart
   */
  async addToCart(item: Omit<CartItem, 'id' | 'created_at' | 'updated_at'>): Promise<number> {
    try {
      const db = await this.getDb();
      
      // Check if item already exists
      const existing = await db.getFirstAsync<CartItem>(
        `SELECT * FROM cart_items WHERE user_id = ? AND item_id = ?`,
        [item.user_id, item.item_id]
      );

      if (existing) {
        // Update existing item
        const newQuantity = existing.quantity + item.quantity;
        
        // Merge complementary items
        // existing.complementaryItems is a string from DB, item.complementaryItems is an array
        let existingComplementary: any[] = [];
        try {
          if (existing.complementaryItems) {
            if (typeof existing.complementaryItems === 'string') {
              existingComplementary = JSON.parse(existing.complementaryItems);
            } else if (Array.isArray(existing.complementaryItems)) {
              existingComplementary = existing.complementaryItems;
            }
          }
        } catch (e) {
          console.warn('Failed to parse existing complementaryItems:', e);
          existingComplementary = [];
        }
        
        const newComplementary = Array.isArray(item.complementaryItems) ? item.complementaryItems : [];
        
        const mergedComplementary = [...existingComplementary];
        newComplementary.forEach((newItem: any) => {
          const exists = mergedComplementary.some((existing: any) => 
            String(existing.id || existing) === String(newItem.id || newItem)
          );
          if (!exists) {
            mergedComplementary.push(newItem);
          }
        });

        // Merge extra items
        // existing.extraItems is a string from DB, item.extraItems is an array
        let existingExtra: any[] = [];
        try {
          if (existing.extraItems) {
            if (typeof existing.extraItems === 'string') {
              existingExtra = JSON.parse(existing.extraItems);
            } else if (Array.isArray(existing.extraItems)) {
              existingExtra = existing.extraItems;
            }
          }
        } catch (e) {
          console.warn('Failed to parse existing extraItems:', e);
          existingExtra = [];
        }
        
        const newExtra = Array.isArray(item.extraItems) ? item.extraItems : [];
        
        const mergedExtra = [...existingExtra];
        newExtra.forEach((newExtraItem: any) => {
          const existingIndex = mergedExtra.findIndex(
            (existing: any) => String(existing.id) === String(newExtraItem.id)
          );
          if (existingIndex >= 0) {
            mergedExtra[existingIndex].quantity += newExtraItem.quantity;
          } else {
            mergedExtra.push(newExtraItem);
          }
        });

        // Update item - use safeStringify to prevent Android errors
        const result = await db.runAsync(
          `UPDATE cart_items 
           SET quantity = ?, 
               product = ?, 
               complementaryItems = ?, 
               extraItems = ?, 
               note = COALESCE(?, note),
               updated_at = (strftime('%s', 'now') * 1000)
           WHERE user_id = ? AND item_id = ?`,
          [
            newQuantity,
            safeStringify(item.product),
            safeStringify(mergedComplementary),
            safeStringify(mergedExtra),
            item.note || null,
            item.user_id,
            item.item_id,
          ]
        );

        return existing.id || 0;
      } else {
        // Insert new item - use safeStringify to prevent Android errors
        const result = await db.runAsync(
          `INSERT INTO cart_items (
            user_id, item_id, product, quantity, 
            complementaryItems, extraItems, note
          ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            item.user_id,
            item.item_id,
            safeStringify(item.product),
            item.quantity,
            item.complementaryItems ? safeStringify(Array.isArray(item.complementaryItems) ? item.complementaryItems : []) : null,
            item.extraItems ? safeStringify(Array.isArray(item.extraItems) ? item.extraItems : []) : null,
            item.note || null,
          ]
        );

        return result.lastInsertRowId;
      }
    } catch (error) {
      console.error('❌ Error adding to cart:', error);
      // Provide more detailed error message for debugging
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error('❌ Error details:', {
        message: errorMessage,
        item_id: item.item_id,
        user_id: item.user_id,
        hasProduct: !!item.product,
        productType: typeof item.product,
      });
      throw new Error(`Failed to add item to cart: ${errorMessage}`);
    }
  }

  /**
   * Get all cart items for a specific user
   */
  async getCartItems(userId: string): Promise<CartItem[]> {
    try {
      const db = await this.getDb();
      
      const result = await db.getAllAsync<any>(
        `SELECT * FROM cart_items 
         WHERE user_id = ? 
         ORDER BY created_at DESC`,
        [userId]
      );

      // Parse JSON fields
      return result.map((row) => {
        let complementaryItems = [];
        let extraItems = [];
        
        // Parse complementaryItems - handle null, empty string, and valid JSON
        if (row.complementaryItems) {
          try {
            const parsed = typeof row.complementaryItems === 'string' 
              ? JSON.parse(row.complementaryItems) 
              : row.complementaryItems;
            complementaryItems = Array.isArray(parsed) ? parsed : [];
          } catch (e) {
            console.warn('Failed to parse complementaryItems:', row.complementaryItems, e);
            complementaryItems = [];
          }
        }
        
        // Parse extraItems - handle null, empty string, and valid JSON
        if (row.extraItems) {
          try {
            const parsed = typeof row.extraItems === 'string' 
              ? JSON.parse(row.extraItems) 
              : row.extraItems;
            extraItems = Array.isArray(parsed) ? parsed : [];
          } catch (e) {
            console.warn('Failed to parse extraItems:', row.extraItems, e);
            extraItems = [];
          }
        }
        
        // Parse product with error handling
        let product;
        try {
          product = typeof row.product === 'string' ? JSON.parse(row.product) : row.product;
        } catch (e) {
          console.error('❌ Failed to parse product:', e);
          // Return a minimal product object to prevent crashes
          product = {
            id: null,
            name: 'Unknown Product',
            price: 0,
          };
        }
        
        return {
          ...row,
          product,
          complementaryItems,
          extraItems,
        };
      }) as CartItem[];
    } catch (error) {
      console.error('❌ Error fetching cart items:', error);
      throw error;
    }
  }

  /**
   * Update item quantity
   */
  async updateQuantity(userId: string, itemId: string, quantity: number): Promise<void> {
    try {
      const db = await this.getDb();
      
      await db.runAsync(
        `UPDATE cart_items 
         SET quantity = ?, updated_at = (strftime('%s', 'now') * 1000)
         WHERE user_id = ? AND item_id = ?`,
        [quantity, userId, itemId]
      );
    } catch (error) {
      console.error('❌ Error updating quantity:', error);
      throw error;
    }
  }

  /**
   * Update complementary items
   */
  async updateComplementaryItems(
    userId: string,
    itemId: string,
    complementaryItems: any[]
  ): Promise<void> {
    try {
      const db = await this.getDb();
      
      await db.runAsync(
        `UPDATE cart_items 
         SET complementaryItems = ?, updated_at = (strftime('%s', 'now') * 1000)
         WHERE user_id = ? AND item_id = ?`,
        [safeStringify(complementaryItems), userId, itemId]
      );
    } catch (error) {
      console.error('❌ Error updating complementary items:', error);
      throw error;
    }
  }

  /**
   * Update extra items
   */
  async updateExtraItems(
    userId: string,
    itemId: string,
    extraItems: any[]
  ): Promise<void> {
    try {
      const db = await this.getDb();
      
      await db.runAsync(
        `UPDATE cart_items 
         SET extraItems = ?, updated_at = (strftime('%s', 'now') * 1000)
         WHERE user_id = ? AND item_id = ?`,
        [safeStringify(extraItems), userId, itemId]
      );
    } catch (error) {
      console.error('❌ Error updating extra items:', error);
      throw error;
    }
  }

  /**
   * Update note
   */
  async updateNote(userId: string, itemId: string, note: string): Promise<void> {
    try {
      const db = await this.getDb();
      
      await db.runAsync(
        `UPDATE cart_items 
         SET note = ?, updated_at = (strftime('%s', 'now') * 1000)
         WHERE user_id = ? AND item_id = ?`,
        [note, userId, itemId]
      );
    } catch (error) {
      console.error('❌ Error updating note:', error);
      throw error;
    }
  }

  /**
   * Remove item from cart
   */
  async removeFromCart(userId: string, itemId: string): Promise<void> {
    try {
      const db = await this.getDb();
      
      await db.runAsync(
        `DELETE FROM cart_items WHERE user_id = ? AND item_id = ?`,
        [userId, itemId]
      );
    } catch (error) {
      console.error('❌ Error removing from cart:', error);
      throw error;
    }
  }

  /**
   * Clear all cart items for a user
   */
  async clearCart(userId: string): Promise<void> {
    try {
      const db = await this.getDb();
      
      await db.runAsync(
        `DELETE FROM cart_items WHERE user_id = ?`,
        [userId]
      );
    } catch (error) {
      console.error('❌ Error clearing cart:', error);
      throw error;
    }
  }

  /**
   * Get cart item count
   */
  async getCartItemCount(userId: string): Promise<number> {
    try {
      const db = await this.getDb();
      
      const result = await db.getFirstAsync<{ count: number }>(
        `SELECT COUNT(*) as count FROM cart_items WHERE user_id = ?`,
        [userId]
      );

      return result?.count || 0;
    } catch (error) {
      console.error('❌ Error getting cart count:', error);
      return 0;
    }
  }

  /**
   * Calculate total amount
   */
  async getTotalAmount(userId: string): Promise<number> {
    try {
      const items = await this.getCartItems(userId);
      
      return items.reduce((total, cartItem) => {
        const basePrice = cartItem.product?.price || 0;
        const qty = cartItem.quantity || 0;
        
        // Calculate extra items total
        // extraItems is already parsed as array in getCartItems
        const extraItems = Array.isArray(cartItem.extraItems) ? cartItem.extraItems : [];
        const extraItemsTotal = extraItems.reduce((sum: number, extraItem: any) => {
          return sum + ((extraItem.price || 0) * (extraItem.quantity || 0));
        }, 0);
        
        // Total = (base price * quantity) + extra items total
        const itemTotal = (basePrice * qty) + extraItemsTotal;
        
        return total + itemTotal;
      }, 0);
    } catch (error) {
      console.error('❌ Error calculating total amount:', error);
      return 0;
    }
  }

  /**
   * Set the chat message ID for a cart item (links the cart item to a sent chat message)
   */
  async updateChatMessageId(
    userId: string,
    itemId: string,
    messageId: string
  ): Promise<void> {
    try {
      const db = await this.getDb();

      await db.runAsync(
        `UPDATE cart_items 
         SET chat_message_id = ?, updated_at = (strftime('%s', 'now') * 1000)
         WHERE user_id = ? AND item_id = ?`,
        [messageId, userId, itemId]
      );
    } catch (error) {
      console.error('❌ Error updating chat_message_id:', error);
      throw error;
    }
  }

  /**
   * Get the chat message ID associated with a cart item
   */
  async getChatMessageId(
    userId: string,
    itemId: string
  ): Promise<string | null> {
    try {
      const db = await this.getDb();

      const row = await db.getFirstAsync<{ chat_message_id: string | null }>(
        `SELECT chat_message_id FROM cart_items WHERE user_id = ? AND item_id = ?`,
        [userId, itemId]
      );

      return row?.chat_message_id ?? null;
    } catch (error) {
      console.error('❌ Error getting chat_message_id:', error);
      return null;
    }
  }

  /**
   * Close database connection
   */
  async close(): Promise<void> {
    if (this.db) {
      await this.db.closeAsync();
      this.db = null;
      console.log('✅ Cart database connection closed');
    }
  }
}

// Export singleton instance
export const cartDB = new CartDatabase();


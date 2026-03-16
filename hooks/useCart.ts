import { RootState } from '@/redux/store';
import { cartDB, CartItem } from '@/services/database/cartDatabase';
import { markCartProductRemoved } from '@/helpers/utils/productMessageSender';
import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

interface UseCartReturn {
  cartItems: CartItem[];
  isLoading: boolean;
  error: string | null;
  totalAmount: number;
  itemCount: number;
  refreshCart: () => Promise<void>;
  addToCart: (item: Omit<CartItem, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  updateComplementaryItems: (itemId: string, complementaryItems: any[]) => Promise<void>;
  updateExtraItems: (itemId: string, extraItems: any[]) => Promise<void>;
  updateNote: (itemId: string, note: string) => Promise<void>;
  removeFromCart: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
}

/**
 * Hook for managing cart items
 * Automatically filters items by current user
 */
export const useCart = (): UseCartReturn => {
  const userInfo = useSelector((state: RootState) => state.user.userInfo);
  const userId = userInfo?.id;

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalAmount, setTotalAmount] = useState(0);
  const [itemCount, setItemCount] = useState(0);

  /**
   * Load cart items for current user
   */
  const refreshCart = useCallback(async () => {
    if (!userId) {
      setCartItems([]);
      setTotalAmount(0);
      setItemCount(0);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const items = await cartDB.getCartItems(userId);
      const total = await cartDB.getTotalAmount(userId);
      const count = await cartDB.getCartItemCount(userId);
      
      setCartItems(items);
      setTotalAmount(total);
      setItemCount(count);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load cart';
      setError(errorMessage);
      console.error('Error loading cart:', err);
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  /**
   * Add item to cart
   */
  const addToCart = useCallback(
    async (item: Omit<CartItem, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
      if (!userId) {
        throw new Error('User not logged in');
      }

      try {
        // Pass arrays directly - cartDB.addToCart will handle stringification
        await cartDB.addToCart({
          ...item,
          user_id: userId,
          // Pass as arrays, not strings - cartDB will stringify them
          complementaryItems: Array.isArray(item.complementaryItems) ? item.complementaryItems : [],
          extraItems: Array.isArray(item.extraItems) ? item.extraItems : [],
        });
        
        await refreshCart();
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to add to cart';
        console.error('Error adding to cart:', err);
        throw new Error(errorMessage);
      }
    },
    [userId, refreshCart]
  );

  /**
   * Update item quantity
   */
  const updateQuantity = useCallback(
    async (itemId: string, quantity: number) => {
      if (!userId) {
        throw new Error('User not logged in');
      }

      try {
        await cartDB.updateQuantity(userId, itemId, quantity);
        await refreshCart();
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to update quantity';
        console.error('Error updating quantity:', err);
        throw new Error(errorMessage);
      }
    },
    [userId, refreshCart]
  );

  /**
   * Update complementary items
   */
  const updateComplementaryItems = useCallback(
    async (itemId: string, complementaryItems: any[]) => {
      if (!userId) {
        throw new Error('User not logged in');
      }

      try {
        await cartDB.updateComplementaryItems(userId, itemId, complementaryItems);
        await refreshCart();
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to update complementary items';
        console.error('Error updating complementary items:', err);
        throw new Error(errorMessage);
      }
    },
    [userId, refreshCart]
  );

  /**
   * Update extra items
   */
  const updateExtraItems = useCallback(
    async (itemId: string, extraItems: any[]) => {
      if (!userId) {
        throw new Error('User not logged in');
      }

      try {
        await cartDB.updateExtraItems(userId, itemId, extraItems);
        await refreshCart();
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to update extra items';
        console.error('Error updating extra items:', err);
        throw new Error(errorMessage);
      }
    },
    [userId, refreshCart]
  );

  /**
   * Update note
   */
  const updateNote = useCallback(
    async (itemId: string, note: string) => {
      if (!userId) {
        throw new Error('User not logged in');
      }

      try {
        await cartDB.updateNote(userId, itemId, note);
        await refreshCart();
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to update note';
        console.error('Error updating note:', err);
        throw new Error(errorMessage);
      }
    },
    [userId, refreshCart]
  );

  /**
   * Remove item from cart
   */
  const removeFromCart = useCallback(
    async (itemId: string) => {
      if (!userId) {
        throw new Error('User not logged in');
      }

      try {
        // Mark the chat message as "removed" before deleting the cart item
        const chatMessageId = await cartDB.getChatMessageId(userId, itemId);
        if (chatMessageId) {
          markCartProductRemoved(chatMessageId).catch((err) =>
            console.error('Failed to mark cart message as removed:', err)
          );
        }

        await cartDB.removeFromCart(userId, itemId);
        await refreshCart();
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to remove from cart';
        console.error('Error removing from cart:', err);
        throw new Error(errorMessage);
      }
    },
    [userId, refreshCart]
  );

  /**
   * Clear all cart items
   */
  const clearCart = useCallback(
    async () => {
      if (!userId) {
        throw new Error('User not logged in');
      }

      try {
        await cartDB.clearCart(userId);
        await refreshCart();
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to clear cart';
        console.error('Error clearing cart:', err);
        throw new Error(errorMessage);
      }
    },
    [userId, refreshCart]
  );

  // Load cart when user changes
  useEffect(() => {
    if (userId) {
      refreshCart();
    } else {
      setCartItems([]);
      setTotalAmount(0);
      setItemCount(0);
    }
  }, [userId, refreshCart]);

  return {
    cartItems,
    isLoading,
    error,
    totalAmount,
    itemCount,
    refreshCart,
    addToCart,
    updateQuantity,
    updateComplementaryItems,
    updateExtraItems,
    updateNote,
    removeFromCart,
    clearCart,
  };
};


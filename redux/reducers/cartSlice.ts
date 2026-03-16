// store/slices/cartSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface CartItem {
  id: string;
  product: any; // Replace with your product type
  quantity: number;
  complementaryItems?: string[] | { id: string; name?: string; image_url?: string }[]; // Store IDs or full objects of selected complementary items (don't affect price)
  extraItems?: { id: string; quantity: number; price: number; name?: string; image_url?: string }[]; // Store selected extra items with quantities and prices (affect total price)
  note?: string; // Optional note for the vendor
}

interface CartState {
  cart: CartItem[];
  totalAmount: number;
}

const initialState: CartState = {
  cart: [],
  totalAmount: 0,
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<CartItem>) => {
      const existingItem = state.cart.find(item => item.id === action.payload.id);
      if (existingItem) {
        existingItem.quantity += action.payload.quantity;
        
        // Merge complementary items - combine arrays and remove duplicates
        const newComplementary = action.payload.complementaryItems || [];
        const existingComplementary = existingItem.complementaryItems || [];
        
        if (newComplementary.length > 0) {
          // If existing items are strings, convert to objects for merging
          const existingAsObjects = existingComplementary.map(item => 
            typeof item === 'string' ? { id: item } : item
          );
          
          // If new items are strings, convert to objects
          const newAsObjects = newComplementary.map(item => 
            typeof item === 'string' ? { id: item } : item
          );
          
          // Merge: combine arrays and remove duplicates by id
          const mergedComplementary = [...existingAsObjects];
          newAsObjects.forEach(newItem => {
            const exists = mergedComplementary.some(existing => String(existing.id) === String(newItem.id));
            if (!exists) {
              mergedComplementary.push(newItem);
            }
          });
          
          existingItem.complementaryItems = mergedComplementary;
        }
        
        // Merge extra items - if item with same ID exists, update quantity; otherwise add
        const newExtraItems = action.payload.extraItems || [];
        const existingExtraItems = existingItem.extraItems || [];
        
        if (newExtraItems.length > 0) {
          const mergedExtraItems = [...existingExtraItems];
          
          newExtraItems.forEach(newExtra => {
            const existingIndex = mergedExtraItems.findIndex(
              existing => String(existing.id) === String(newExtra.id)
            );
            
            if (existingIndex >= 0) {
              // Item exists - update quantity (add to existing)
              mergedExtraItems[existingIndex].quantity += newExtra.quantity;
            } else {
              // New item - add it
              mergedExtraItems.push(newExtra);
            }
          });
          
          existingItem.extraItems = mergedExtraItems;
        }
        
        existingItem.note = action.payload.note || existingItem.note; // Update note if provided
      } else {
        state.cart.push(action.payload);
      }
      // Recalculate total after adding to cart
      cartSlice.caseReducers.updateTotalAmount(state);
    },
    updateQuantity: (state, action: PayloadAction<{ id: string; quantity: number }>) => {
      const item = state.cart.find(item => item.id === action.payload.id);
      if (item) {
        item.quantity = action.payload.quantity >= 0 ? action.payload.quantity : 0;
      }
      // Recalculate total after updating quantity
      cartSlice.caseReducers.updateTotalAmount(state);
    },
    updateComplementaryItems: (state, action: PayloadAction<{ id: string; complementaryItems: string[] }>) => {
      const item = state.cart.find(item => item.id === action.payload.id);
      if (item) {
        item.complementaryItems = action.payload.complementaryItems;
      }
    },
    updateNote: (state, action: PayloadAction<{ id: string; note: string }>) => {
      const item = state.cart.find(item => item.id === action.payload.id);
      if (item) {
        item.note = action.payload.note;
      }
    },
    removeFromCart: (state, action: PayloadAction<{ id: string }>) => {
      state.cart = state.cart.filter(item => item.id !== action.payload.id);
      // Recalculate total after removing from cart
      cartSlice.caseReducers.updateTotalAmount(state);
    },
    clearCart: (state) => {
      state.cart = [];
      state.totalAmount = 0;
    },
    updateTotalAmount: (state) => {
      // Calculate total amount from all cart items
      state.totalAmount = state.cart.reduce((total, cartItem) => {
        const basePrice = cartItem.product?.price || 0;
        const qty = cartItem.quantity || 0;
        
        // Calculate extra items total
        const extraItems = cartItem.extraItems || [];
        const extraItemsTotal = extraItems.reduce((sum, extraItem) => {
          return sum + ((extraItem.price || 0) * (extraItem.quantity || 0));
        }, 0);
        
        // Total = (base price * quantity) + extra items total
        const itemTotal = (basePrice * qty) + extraItemsTotal;
        
        return total + itemTotal;
      }, 0);
    },
  },
});

export const { addToCart, updateQuantity, updateComplementaryItems, updateNote, removeFromCart, clearCart, updateTotalAmount } = cartSlice.actions;
export type { CartItem };
export default cartSlice.reducer;

import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  items: [],
  itemsCount: 0,
  totalPrice: 0,
  isLoading: false,
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    setCartItems: (state, action) => {
      const { cart_items, items_count, total_price } = action.payload;
      state.items = cart_items || [];
      state.itemsCount = items_count || 0;
      state.totalPrice = total_price || 0;
    },
    addToCartLocal: (state, action) => {
      const item = action.payload;
      const existingItem = state.items.find((i) => i.book_id === item.book_id);

      if (existingItem) {
        existingItem.quantity += item.quantity || 1;
      } else {
        state.items.push({
          ...item,
          quantity: item.quantity || 1,
        });
      }

      // Recalculate totals
      state.itemsCount = state.items.reduce(
        (sum, item) => sum + item.quantity,
        0
      );
      state.totalPrice = state.items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      );
    },
    updateCartItemLocal: (state, action) => {
      const { id, quantity } = action.payload;
      const item = state.items.find((i) => i.id === id);

      if (item) {
        item.quantity = quantity;
        // Recalculate totals
        state.itemsCount = state.items.reduce(
          (sum, item) => sum + item.quantity,
          0
        );
        state.totalPrice = state.items.reduce(
          (sum, item) => sum + item.price * item.quantity,
          0
        );
      }
    },
    removeFromCartLocal: (state, action) => {
      const id = action.payload;
      state.items = state.items.filter((item) => item.id !== id);
      // Recalculate totals
      state.itemsCount = state.items.reduce(
        (sum, item) => sum + item.quantity,
        0
      );
      state.totalPrice = state.items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      );
    },
    clearCart: (state) => {
      state.items = [];
      state.itemsCount = 0;
      state.totalPrice = 0;
    },
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
  },
});

export const {
  setCartItems,
  addToCartLocal,
  updateCartItemLocal,
  removeFromCartLocal,
  clearCart,
  setLoading,
} = cartSlice.actions;

export default cartSlice.reducer;

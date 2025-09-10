import { configureStore } from "@reduxjs/toolkit";
import { persistStore, persistReducer } from "redux-persist";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { combineReducers } from "@reduxjs/toolkit";

// Import reducers
import authReducer from "../features/auth/authSlice";
import cartReducer from "../features/cart/cartSlice";
import { authApi } from "../features/auth/authApi";
import { buyerApi } from "../features/buyer/buyerApi";
import { sellerApi } from "../features/seller/sellerApi";

// Persist config
const persistConfig = {
  key: "root",
  storage: AsyncStorage,
  whitelist: ["auth", "cart"], // Persist auth and cart state
};

// Combine reducers
const rootReducer = combineReducers({
  auth: authReducer,
  cart: cartReducer,
  [authApi.reducerPath]: authApi.reducer,
  [buyerApi.reducerPath]: buyerApi.reducer,
  [sellerApi.reducerPath]: sellerApi.reducer,
});

// Reset state on logout
const rootReducerWithReset = (state, action) => {
  if (action.type === "auth/logout") {
    // Reset all state to undefined, let each reducer initialize with its own initial state
    state = undefined;
  }
  return rootReducer(state, action);
};

// Create persisted reducer
const persistedReducer = persistReducer(persistConfig, rootReducerWithReset);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [
          "persist/FLUSH",
          "persist/REHYDRATE",
          "persist/PAUSE",
          "persist/PERSIST",
          "persist/PURGE",
          "persist/REGISTER",
        ],
      },
    })
      .concat(authApi.middleware)
      .concat(buyerApi.middleware)
      .concat(sellerApi.middleware),
});

export const persistor = persistStore(store);

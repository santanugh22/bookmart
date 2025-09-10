import { configureStore } from "@reduxjs/toolkit";
import { persistStore, persistReducer } from "redux-persist";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { combineReducers } from "@reduxjs/toolkit";

// Import reducers
import authReducer from "../features/auth/authSlice";
import { authApi } from "../features/auth/authApi";
import { buyerApi } from "../features/buyer/buyerApi";
import { sellerApi } from "../features/seller/sellerApi";

// Persist config
const persistConfig = {
  key: "root",
  storage: AsyncStorage,
  whitelist: ["auth"], // Only persist auth state
};

// Combine reducers
const rootReducer = combineReducers({
  auth: authReducer,
  [authApi.reducerPath]: authApi.reducer,
  [buyerApi.reducerPath]: buyerApi.reducer,
  [sellerApi.reducerPath]: sellerApi.reducer,
});

// Create persisted reducer
const persistedReducer = persistReducer(persistConfig, rootReducer);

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

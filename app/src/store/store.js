import { configureStore } from "@reduxjs/toolkit";
import { authApi } from "../features/auth/authApi";
import { buyerApi } from "../features/buyer/buyerApi";
import { sellerApi } from "../features/seller/sellerApi";
import authSlice from "../features/auth/authSlice";

export const store = configureStore({
  reducer: {
    auth: authSlice,
    [authApi.reducerPath]: authApi.reducer,
    [buyerApi.reducerPath]: buyerApi.reducer,
    [sellerApi.reducerPath]: sellerApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      authApi.middleware,
      buyerApi.middleware,
      sellerApi.middleware
    ),
});

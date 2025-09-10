import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const BASE_URL = "http://localhost:3000/api/buyer/";

export const buyerApi = createApi({
  reducerPath: "buyerApi",
  baseQuery: fetchBaseQuery({
    baseUrl: BASE_URL,
    prepareHeaders: (headers, { getState }) => {
      const userId = getState().auth.userId;
      if (userId) {
        headers.set("user-id", userId);
      }
      return headers;
    },
  }),
  tagTypes: ["Book", "Cart", "Order"],
  endpoints: (builder) => ({
    getAllBooks: builder.query({
      query: ({ page = 1, limit = 10 } = {}) =>
        `books?page=${page}&limit=${limit}`,
      providesTags: ["Book"],
      serializeQueryArgs: ({ endpointName }) => {
        return endpointName;
      },
      merge: (currentCache, newItems) => {
        if (newItems.pagination?.currentPage === 1) {
          currentCache.books = newItems.books;
        } else {
          currentCache.books.push(...newItems.books);
        }
        currentCache.pagination = newItems.pagination;
      },
      forceRefetch({ currentArg, previousArg }) {
        return currentArg?.page !== previousArg?.page;
      },
    }),
    getBookById: builder.query({
      query: (id) => `books/${id}`,
      providesTags: (result, error, id) => [{ type: "Book", id }],
    }),
    addToCart: builder.mutation({
      query: (cartData) => ({
        url: "cart",
        method: "POST",
        body: cartData,
      }),
      invalidatesTags: ["Cart"],
    }),
    getCart: builder.query({
      query: (buyerId) => `${buyerId}/cart`,
      providesTags: ["Cart"],
      keepUnusedDataFor: 0, // Don't cache
    }),
    updateCartItem: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `cart/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Cart"],
    }),
    removeFromCart: builder.mutation({
      query: ({ id, buyer_id }) => ({
        url: `cart/${id}`,
        method: "DELETE",
        body: { buyer_id },
      }),
      invalidatesTags: ["Cart"],
    }),
    placeOrder: builder.mutation({
      query: (orderData) => ({
        url: "orders",
        method: "POST",
        body: orderData,
      }),
      invalidatesTags: ["Cart", "Order"],
    }),
    getBuyerOrders: builder.query({
      query: (buyerId) => `${buyerId}/orders`,
      providesTags: ["Order"],
      keepUnusedDataFor: 0, // Don't cache
    }),
  }),
});

export const {
  useGetAllBooksQuery,
  useGetBookByIdQuery,
  useAddToCartMutation,
  useGetCartQuery,
  useUpdateCartItemMutation,
  useRemoveFromCartMutation,
  usePlaceOrderMutation,
  useGetBuyerOrdersQuery,
} = buyerApi;

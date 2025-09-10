import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const BASE_URL = "http://localhost:3000/api/seller/";

export const sellerApi = createApi({
  reducerPath: "sellerApi",
  baseQuery: fetchBaseQuery({
    baseUrl: BASE_URL,
  }),
  tagTypes: ["Book", "Order", "Stats"],
  endpoints: (builder) => ({
    addBook: builder.mutation({
      query: (bookData) => ({
        url: "books",
        method: "POST",
        body: bookData,
      }),
      invalidatesTags: ["Book", "Stats"],
    }),
    getSellerBooks: builder.query({
      query: (sellerId) => `${sellerId}/books`,
      providesTags: ["Book"],
    }),
    updateBook: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `books/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Book"],
    }),
    deleteBook: builder.mutation({
      query: ({ id, seller_id }) => ({
        url: `books/${id}`,
        method: "DELETE",
        body: { seller_id },
      }),
      invalidatesTags: ["Book", "Stats"],
    }),
    getSellerOrders: builder.query({
      query: (sellerId) => `${sellerId}/orders`,
      providesTags: ["Order"],
    }),
    updateOrderStatus: builder.mutation({
      query: ({ order_id, ...data }) => ({
        url: `orders/${order_id}/status`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Order"],
    }),
    getSellerStats: builder.query({
      query: (sellerId) => `${sellerId}/stats`,
      providesTags: ["Stats"],
    }),
  }),
});

export const {
  useAddBookMutation,
  useGetSellerBooksQuery,
  useUpdateBookMutation,
  useDeleteBookMutation,
  useGetSellerOrdersQuery,
  useUpdateOrderStatusMutation,
  useGetSellerStatsQuery,
} = sellerApi;

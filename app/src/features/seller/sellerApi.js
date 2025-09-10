import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const BASE_URL = "http://localhost:3000/api/seller/";

export const sellerApi = createApi({
  reducerPath: "sellerApi",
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
  tagTypes: ["Book", "Order", "Stats"],
  endpoints: (builder) => ({
    addBook: builder.mutation({
      query: (bookData) => {
        const formData = new FormData();
        formData.append("seller_id", bookData.seller_id);
        formData.append("title", bookData.title);
        formData.append("description", bookData.description || "");
        formData.append("price", bookData.price);
        formData.append("stock", bookData.stock || 0);

        if (bookData.image) {
          formData.append("image", bookData.image);
        }

        return {
          url: "books",
          method: "POST",
          body: formData,
        };
      },
      invalidatesTags: ["Book", "Stats"],
    }),
    getSellerBooks: builder.query({
      query: (sellerId) => `${sellerId}/books`,
      providesTags: ["Book"],
      keepUnusedDataFor: 0, // Don't cache
    }),
    updateBook: builder.mutation({
      query: ({ id, ...data }) => {
        const formData = new FormData();
        formData.append("seller_id", data.seller_id);
        formData.append("title", data.title);
        formData.append("description", data.description || "");
        formData.append("price", data.price);
        formData.append("stock", data.stock || 0);

        if (data.image) {
          formData.append("image", data.image);
        }

        return {
          url: `books/${id}`,
          method: "PUT",
          body: formData,
        };
      },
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
      keepUnusedDataFor: 0, // Don't cache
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
      keepUnusedDataFor: 0, // Don't cache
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

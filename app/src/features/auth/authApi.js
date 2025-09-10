import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const BASE_URL = "http://localhost:3000/api/";

export const authApi = createApi({
  reducerPath: "authApi",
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
  tagTypes: ["User"],
  endpoints: (builder) => ({
    createUser: builder.mutation({
      query: (userData) => ({
        url: "users",
        method: "POST",
        body: userData,
      }),
      invalidatesTags: ["User"],
    }),
    getUserById: builder.query({
      query: (id) => `users/${id}`,
      providesTags: ["User"],
      keepUnusedDataFor: 0, // Don't cache
    }),
    getAllUsers: builder.query({
      query: () => "users",
      providesTags: ["User"],
      keepUnusedDataFor: 0, // Don't cache
    }),
  }),
});

export const {
  useCreateUserMutation,
  useGetUserByIdQuery,
  useGetAllUsersQuery,
} = authApi;

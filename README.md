# Delhi Book Store - Backend API

A multi-seller bookstore backend built with Node.js, Express.js, and PostgreSQL.

## Features

- **User Management**: Buyer and Seller authentication
- **Book Management**: CRUD operations for books with image upload
- **Cart System**: Add, update, remove items from cart
- **Order Management**: Place orders and track order status
- **Seller Dashboard**: Sales analytics and order management

## Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL
- **File Storage**: Local filesystem (uploads folder)
- **Image Handling**: Base64 encoding/decoding

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- PostgreSQL database
- npm or yarn

### Installation

1. Clone the repository and navigate to the backend folder:

```bash
cd delhibook/backend
```

2. Install dependencies:

```bash
npm install
```

3. Setup environment variables:

```bash
cp .env.example .env
```

4. Configure your database URL in `.env`:

```
DATABASE_URL=postgresql://username:password@localhost:5432/delhibook
PORT=3000
```

5. Start the server:

```bash
# Development mode
npm run dev

# Production mode
npm start
```

The server will run on `http://localhost:3000`

## API Endpoints

### User Management

#### Create/Login User

```http
POST /api/users
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "role": "buyer" // or "seller"
}
```

#### Get User by ID

```http
GET /api/users/:id
```

#### Get All Users

```http
GET /api/users
```

### Buyer APIs (Storefront)

#### Get All Books (Feed)

```http
GET /api/buyer/books?page=1&limit=10
```

#### Get Book by ID

```http
GET /api/buyer/books/:id
```

#### Add to Cart

```http
POST /api/buyer/cart
Content-Type: application/json

{
  "buyer_id": 1,
  "book_id": 1,
  "quantity": 2
}
```

#### Get Cart Items

```http
GET /api/buyer/:buyer_id/cart
```

#### Update Cart Item

```http
PUT /api/buyer/cart/:cart_item_id
Content-Type: application/json

{
  "buyer_id": 1,
  "quantity": 3
}
```

#### Remove from Cart

```http
DELETE /api/buyer/cart/:cart_item_id
Content-Type: application/json

{
  "buyer_id": 1
}
```

#### Place Order (Checkout)

```http
POST /api/buyer/orders
Content-Type: application/json

{
  "buyer_id": 1
}
```

#### Get Buyer Orders

```http
GET /api/buyer/:buyer_id/orders
```

### Seller APIs

#### Add Book

```http
POST /api/seller/books
Content-Type: application/json

{
  "seller_id": 1,
  "title": "The Great Book",
  "description": "An amazing book about...",
  "price": 29.99,
  "stock": 100,
  "image_base64": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQ..." // optional
}
```

#### Get Seller Books

```http
GET /api/seller/:seller_id/books
```

#### Update Book

```http
PUT /api/seller/books/:book_id
Content-Type: application/json

{
  "seller_id": 1,
  "title": "Updated Title",
  "description": "Updated description",
  "price": 34.99,
  "stock": 150
}
```

#### Delete Book

```http
DELETE /api/seller/books/:book_id
Content-Type: application/json

{
  "seller_id": 1
}
```

#### Get Seller Orders (Sales Dashboard)

```http
GET /api/seller/:seller_id/orders
```

#### Update Order Status

```http
PUT /api/seller/orders/:order_id/status
Content-Type: application/json

{
  "seller_id": 1,
  "status": "Shipped" // "Pending", "Shipped", "Delivered", "Cancelled"
}
```

#### Get Seller Stats

```http
GET /api/seller/:seller_id/stats
```

## RTK Query Integration

For React Native frontend using RTK Query, here are the service definitions:

```javascript
// api/authApi.js
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const authApi = createApi({
  reducerPath: "authApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "http://localhost:3000/api/",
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
    }),
  }),
});

export const { useCreateUserMutation, useGetUserByIdQuery } = authApi;
```

```javascript
// api/buyerApi.js
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const buyerApi = createApi({
  reducerPath: "buyerApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "http://localhost:3000/api/buyer/",
  }),
  tagTypes: ["Book", "Cart", "Order"],
  endpoints: (builder) => ({
    getAllBooks: builder.query({
      query: ({ page = 1, limit = 10 } = {}) =>
        `books?page=${page}&limit=${limit}`,
      providesTags: ["Book"],
    }),
    getBookById: builder.query({
      query: (id) => `books/${id}`,
      providesTags: ["Book"],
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
```

```javascript
// api/sellerApi.js
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const sellerApi = createApi({
  reducerPath: "sellerApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "http://localhost:3000/api/seller/",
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
```

## Image Upload

The API accepts images as base64 strings in the `image_base64` field. Images are stored in the `uploads` folder and served as static files.

```javascript
// Example: Convert image to base64 in React Native
const convertImageToBase64 = async (imageUri) => {
  const response = await fetch(imageUri);
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};
```

## Database Schema

The application uses the following PostgreSQL tables:

- **users**: User authentication and role management
- **books**: Book catalog with seller information
- **cart**: Shopping cart items
- **orders**: Order tracking and management

All tables are automatically created when the server starts.

## Error Handling

The API returns consistent error responses:

```json
{
  "error": "Error message description"
}
```

Common HTTP status codes:

- `200`: Success
- `201`: Created
- `400`: Bad Request
- `403`: Forbidden
- `404`: Not Found
- `500`: Internal Server Error

## Development

To run the server in development mode with auto-restart:

```bash
npm run dev
```

## Production

For production deployment:

1. Set up a PostgreSQL database
2. Configure environment variables
3. Install dependencies: `npm install`
4. Start the server: `npm start`

## License

This project is licensed under the ISC License.

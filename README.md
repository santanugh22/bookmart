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
Content-Type: multipart/form-data

Form Data:
- seller_id: 1
- title: "The Great Book"
- description: "An amazing book about..."
- price: 29.99
- stock: 100
- image: [file] (optional image file)
```

#### Get Seller Books

```http
GET /api/seller/:seller_id/books
```

#### Update Book

```http
PUT /api/seller/books/:book_id
Content-Type: multipart/form-data

Form Data:
- seller_id: 1
- title: "Updated Title"
- description: "Updated description"
- price: 34.99
- stock: 150
- image: [file] (optional new image file - replaces existing)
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

## Image Upload

The API now uses **Multer** for efficient file uploads instead of base64 strings. Images are stored in the `uploads` folder and served as static files.

### Backend - Multer Configuration

- File size limit: 5MB
- Allowed formats: Images only (JPEG, PNG, GIF, etc.)
- Storage: Local filesystem in `uploads/` directory
- Unique filenames with timestamp and random suffix

### Frontend - Expo Image Picker

- Camera capture support
- Gallery image selection
- Image editing with aspect ratio (3:4 for book covers)
- Automatic file type detection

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

## Updated Seller APIs with File Upload

#### Add Book (with Image Upload)

```http
POST /api/seller/books
Content-Type: multipart/form-data

Form Data:
- seller_id: 1
- title: "The Great Book"
- description: "An amazing book about..."
- price: 29.99
- stock: 100
- image: [file] (optional image file)
```

#### Update Book (with Image Upload)

```http
PUT /api/seller/books/:book_id
Content-Type: multipart/form-data

Form Data:
- seller_id: 1
- title: "Updated Title"
- description: "Updated description"
- price: 34.99
- stock: 150
- image: [file] (optional new image file - replaces existing)
```

### Frontend Integration

The React Native app now includes:

- **Image Picker**: Camera and gallery selection
- **Add Book Screen**: Complete form with image upload
- **Form Data**: Proper multipart/form-data handling
- **File Upload**: Real file objects instead of base64

### Setup Instructions

#### Backend Setup

1. Install dependencies including Multer:

```bash
cd backend
npm install
```

2. The `uploads` directory will be created automatically

3. Start the server:

```bash
npm run dev
```

#### Frontend Setup

1. Install dependencies including Expo Image Picker:

```bash
cd app
npm install
```

2. Start the development server:

```bash
npm start
```

3. The app will request camera and photo permissions when needed.

### Key Improvements

✅ **Efficient File Handling**: Multer handles file uploads much more efficiently than base64
✅ **Smaller API Payloads**: Files are streamed instead of encoded as strings
✅ **Better Performance**: Reduced memory usage and faster uploads
✅ **File Validation**: Built-in file type and size validation
✅ **Image Editing**: Built-in cropping and aspect ratio controls
✅ **Error Handling**: Comprehensive error handling for file operations

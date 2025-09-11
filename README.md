# 📚 Delhi Book - Book Marketplace App

A comprehensive book marketplace application built with React Native Expo and Node.js, featuring both seller dashboard and buyer interface for seamless book trading experience.

## 🚀 Features

### 🛒 Buyer Features

- Browse and search books
- Add books to cart
- Place orders and track status
- User profile management
- Order history

### 📊 Seller Features

- Seller dashboard with analytics
- Add and manage books
- Order management system
- Revenue tracking
- Inventory management

## 🛠️ Tech Stack

- **Frontend**: React Native with Expo
- **Backend**: Node.js with Express
- **Database**: PostgreSQL

## 📱 Screenshots

### Seller Dashboard

<div align="center">
  <img src="screenshots/SellerDashBoard.png" width="300" alt="Dashboard">
  <img src="screenshots/SellerBooks.png" width="300" alt="My Books">
  <img src="screenshots/AddNewBook.png" width="300" alt="Add Book">
</div>

_Dashboard overview with analytics, book management, and add new book interface_

### Order Management

<div align="center">
  <img src="screenshots/Orders.png" width="300" alt="Order Management">
  <img src="screenshots/SellerProfile.png" width="300" alt="Seller Profile">
</div>

_Order tracking system and seller profile management_

### Buyer Experience

<div align="center">
  <img src="screenshots/StoreFront.png" width="300" alt="Storefront">
    <img src="screenshots/bookDetails.png" width="300" alt="Book Details">
    <img src="screenshots/Cart.png" width="300" alt="Shopping Cart">
      <img src="screenshots/MyOrders.png" width="300" alt="My Orders">
      
</div>

_Book browsing, shopping cart, and order history for buyers_

### User Interface

<div align="center">
  <img src="screenshots/Profile.png" width="300" alt="Buyer Profile">

</div>


## 🚀 Getting Started

### Prerequisites

- Node.js (v20 or higher)
- PostgreSQL
- Expo CLI
- React Native development environment

### Backend Setup

1. **Clone the repository**

   ```bash
   git clone https://github.com/santanugh22/bookmart.git
   cd bookmart
   ```

2. **Install backend dependencies**

   ```bash
   cd backend
   npm install
   ```

3. **Set up PostgreSQL database**

   ```bash
   # Create a new PostgreSQL database
   ```

4. **Configure environment variables**

   ```bash
   # Create .env file in backend directory

   # Add your connection URL
    DATABASE_URL=postgresql://your_username:your_password@localhost:5432/your_database
   ```

5. **Start the backend server**
   ```bash
   npm start
   # Server will run on http://localhost:3000
   ```

### Frontend Setup

1. **Install frontend dependencies**

   ```bash
   cd ../app
   npm install
   ```

2. **Start the Expo development server**

   ```bash
   npx expo run:android # For Android
    npx expo run:ios     # For iOS
    # NOTE THAT YOU NEED A MAC TO RUN IOS APPS AND IN ANDROID SIMULATOR LOCALHOST:3000 DOESNT WORK.
   ```

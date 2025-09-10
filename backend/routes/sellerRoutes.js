import express from "express";
import {
  addBook,
  getSellerBooks,
  updateBook,
  deleteBook,
  getSellerOrders,
  updateOrderStatus,
  getSellerStats,
} from "../controllers/seller.js";

const router = express.Router();

// POST /api/seller/books - Add a new book
router.post("/books", addBook);

// GET /api/seller/:seller_id/books - Get all books by seller
router.get("/:seller_id/books", getSellerBooks);

// PUT /api/seller/books/:id - Update book
router.put("/books/:id", updateBook);

// DELETE /api/seller/books/:id - Delete book
router.delete("/books/:id", deleteBook);

// GET /api/seller/:seller_id/orders - Get seller orders (sales dashboard)
router.get("/:seller_id/orders", getSellerOrders);

// PUT /api/seller/orders/:order_id/status - Update order status
router.put("/orders/:order_id/status", updateOrderStatus);

// GET /api/seller/:seller_id/stats - Get seller dashboard stats
router.get("/:seller_id/stats", getSellerStats);

export default router;

import express from "express";
import {
  getAllBooks,
  getBookById,
  addToCart,
  getCart,
  updateCartItem,
  removeFromCart,
  placeOrder,
  getBuyerOrders,
} from "../controllers/buyer.js";

const router = express.Router();

// GET /api/buyer/books - Get all books for storefront
router.get("/books", getAllBooks);

// GET /api/buyer/books/:id - Get book by ID
router.get("/books/:id", getBookById);

// POST /api/buyer/cart - Add item to cart
router.post("/cart", addToCart);

// GET /api/buyer/:buyer_id/cart - Get cart items
router.get("/:buyer_id/cart", getCart);

// PUT /api/buyer/cart/:id - Update cart item quantity
router.put("/cart/:id", updateCartItem);

// DELETE /api/buyer/cart/:id - Remove item from cart
router.delete("/cart/:id", removeFromCart);

// POST /api/buyer/orders - Place order (checkout)
router.post("/orders", placeOrder);

// GET /api/buyer/:buyer_id/orders - Get buyer's orders
router.get("/:buyer_id/orders", getBuyerOrders);

export default router;

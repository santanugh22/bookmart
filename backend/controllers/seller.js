import { pool } from "../db/connection.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Add a new book
export const addBook = async (req, res) => {
  try {
    const { seller_id, title, description, price, stock, image_base64 } =
      req.body;

    if (!seller_id || !title || !price) {
      return res
        .status(400)
        .json({ error: "Seller ID, title, and price are required" });
    }

    // Verify seller exists and has seller role
    const seller = await pool.query(
      "SELECT * FROM users WHERE id = $1 AND role = $2",
      [seller_id, "seller"]
    );
    if (seller.rows.length === 0) {
      return res
        .status(403)
        .json({ error: "Invalid seller or user is not a seller" });
    }

    let image_url = null;

    // Handle image upload if provided
    if (image_base64) {
      const imageBuffer = Buffer.from(image_base64, "base64");
      const imageName = `book_${Date.now()}_${Math.random()
        .toString(36)
        .substring(7)}.jpg`;
      const imagePath = path.join(uploadsDir, imageName);

      fs.writeFileSync(imagePath, imageBuffer);
      image_url = `/uploads/${imageName}`;
    }

    const result = await pool.query(
      "INSERT INTO books (seller_id, title, description, price, stock, image_url) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *",
      [seller_id, title, description, price, stock || 0, image_url]
    );

    res.status(201).json({
      message: "Book added successfully",
      book: result.rows[0],
    });
  } catch (error) {
    console.error("Error adding book:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Get all books by seller
export const getSellerBooks = async (req, res) => {
  try {
    const sellerId = req.params.seller_id;

    if (!sellerId) {
      return res.status(400).json({ error: "Seller ID is required" });
    }

    // Verify seller exists and has seller role
    const seller = await pool.query(
      "SELECT * FROM users WHERE id = $1 AND role = $2",
      [sellerId, "seller"]
    );
    if (seller.rows.length === 0) {
      return res
        .status(403)
        .json({ error: "Invalid seller or user is not a seller" });
    }

    const result = await pool.query(
      `
            SELECT 
                b.*,
                u.name as seller_name,
                u.email as seller_email
            FROM books b
            JOIN users u ON b.seller_id = u.id
            WHERE b.seller_id = $1
            ORDER BY b.created_at DESC
        `,
      [sellerId]
    );

    res.status(200).json({ books: result.rows });
  } catch (error) {
    console.error("Error fetching seller books:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Update book
export const updateBook = async (req, res) => {
  try {
    const { id } = req.params;
    const { seller_id, title, description, price, stock } = req.body;

    // Verify book belongs to seller
    const book = await pool.query(
      "SELECT * FROM books WHERE id = $1 AND seller_id = $2",
      [id, seller_id]
    );
    if (book.rows.length === 0) {
      return res.status(404).json({ error: "Book not found or unauthorized" });
    }

    let image_url = book.rows[0].image_url; // Keep existing image by default

    // Handle image upload if new image is provided
    if (req.file) {
      // Delete old image if exists
      if (book.rows[0].image_url) {
        const oldImagePath = path.join(__dirname, "..", book.rows[0].image_url);
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }

      // Save new image
      const imageName = `book_${Date.now()}_${Math.random()
        .toString(36)
        .substring(7)}.jpg`;
      const imagePath = path.join(uploadsDir, imageName);

      fs.copyFileSync(req.file.path, imagePath);
      fs.unlinkSync(req.file.path); // Remove temp file

      image_url = `/uploads/${imageName}`;
    }

    const result = await pool.query(
      "UPDATE books SET title = $1, description = $2, price = $3, stock = $4, image_url = $5 WHERE id = $6 RETURNING *",
      [title, description, price, stock, image_url, id]
    );

    res.status(200).json({
      message: "Book updated successfully",
      book: result.rows[0],
    });
  } catch (error) {
    console.error("Error updating book:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Delete book
export const deleteBook = async (req, res) => {
  try {
    const { id } = req.params;
    const { seller_id } = req.body;

    // Verify book belongs to seller
    const book = await pool.query(
      "SELECT * FROM books WHERE id = $1 AND seller_id = $2",
      [id, seller_id]
    );
    if (book.rows.length === 0) {
      return res.status(404).json({ error: "Book not found or unauthorized" });
    }

    // Delete image file if exists
    if (book.rows[0].image_url) {
      const imagePath = path.join(__dirname, "..", book.rows[0].image_url);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    await pool.query("DELETE FROM books WHERE id = $1", [id]);

    res.status(200).json({ message: "Book deleted successfully" });
  } catch (error) {
    console.error("Error deleting book:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Get seller orders (sales dashboard)
export const getSellerOrders = async (req, res) => {
  try {
    const { seller_id } = req.params;

    const result = await pool.query(
      `
            SELECT 
                o.*,
                b.title as book_title,
                b.image_url as book_image,
                u.name as buyer_name,
                u.email as buyer_email
            FROM orders o
            JOIN books b ON o.book_id = b.id
            JOIN users u ON o.buyer_id = u.id
            WHERE o.seller_id = $1
            ORDER BY o.order_date DESC
        `,
      [seller_id]
    );

    res.status(200).json({ orders: result.rows });
  } catch (error) {
    console.error("Error fetching seller orders:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Update order status
export const updateOrderStatus = async (req, res) => {
  try {
    const { order_id } = req.params;
    const { seller_id, status } = req.body;

    const validStatuses = ["Pending", "Shipped", "Delivered", "Cancelled"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    // Verify order belongs to seller
    const order = await pool.query(
      "SELECT * FROM orders WHERE id = $1 AND seller_id = $2",
      [order_id, seller_id]
    );
    if (order.rows.length === 0) {
      return res.status(404).json({ error: "Order not found or unauthorized" });
    }

    const result = await pool.query(
      "UPDATE orders SET status = $1 WHERE id = $2 RETURNING *",
      [status, order_id]
    );

    res.status(200).json({
      message: "Order status updated successfully",
      order: result.rows[0],
    });
  } catch (error) {
    console.error("Error updating order status:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Get seller dashboard stats
export const getSellerStats = async (req, res) => {
    console.log("MEOW")
  try {
    const { seller_id } = req.params;

    const statsQuery = await pool.query(
      `
            SELECT 
                COUNT(DISTINCT b.id) as total_books,
                COUNT(DISTINCT o.id) as total_orders,
                COALESCE(SUM(o.total_price), 0) as total_revenue,
                COUNT(DISTINCT CASE WHEN o.status = 'Pending' THEN o.id END) as pending_orders,
                COUNT(DISTINCT CASE WHEN o.status = 'Shipped' THEN o.id END) as shipped_orders,
                COUNT(DISTINCT CASE WHEN o.status = 'Delivered' THEN o.id END) as delivered_orders,
                COUNT(DISTINCT CASE WHEN o.status = 'Cancelled' THEN o.id END) as cancelled_orders
            FROM books b
            LEFT JOIN orders o ON b.id = o.book_id AND b.seller_id = o.seller_id
            WHERE b.seller_id = $1
        `,
      [seller_id]
    );

    const stats = statsQuery.rows[0];
    console.log(stats)

    // Convert numeric strings to proper numbers
    const formattedStats = {
      total_books: parseInt(stats.total_books) || 0,
      total_orders: parseInt(stats.total_orders) || 0,
      total_revenue: parseFloat(stats.total_revenue) || 0,
      pending_orders: parseInt(stats.pending_orders) || 0,
      shipped_orders: parseInt(stats.shipped_orders) || 0,
      delivered_orders: parseInt(stats.delivered_orders) || 0,
      cancelled_orders: parseInt(stats.cancelled_orders) || 0,
    };

    res.status(200).json({ stats: formattedStats });
  } catch (error) {
    console.error("Error fetching seller stats:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

import { pool } from "../db/connection.js";

// Get all books for storefront (Instagram-like feed)
export const getAllBooks = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const result = await pool.query(
      `
            SELECT 
                b.*,
                u.name as seller_name,
                u.email as seller_email
            FROM books b
            JOIN users u ON b.seller_id = u.id
            WHERE b.stock > 0
            ORDER BY b.created_at DESC
            LIMIT $1 OFFSET $2
        `,
      [limit, offset]
    );

    // Get total count for pagination
    const countResult = await pool.query(
      "SELECT COUNT(*) FROM books WHERE stock > 0"
    );
    const totalBooks = parseInt(countResult.rows[0].count);
    const totalPages = Math.ceil(totalBooks / limit);

    res.status(200).json({
      books: result.rows,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalBooks,
        hasMore: page < totalPages,
      },
    });
  } catch (error) {
    console.error("Error fetching books:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Get book by ID for product page
export const getBookById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `
            SELECT 
                b.*,
                u.name as seller_name,
                u.email as seller_email
            FROM books b
            JOIN users u ON b.seller_id = u.id
            WHERE b.id = $1
        `,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Book not found" });
    }

    res.status(200).json({ book: result.rows[0] });
  } catch (error) {
    console.error("Error fetching book:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Add item to cart
export const addToCart = async (req, res) => {
  try {
    const { buyer_id, book_id, quantity = 1 } = req.body;

    if (!buyer_id || !book_id) {
      return res
        .status(400)
        .json({ error: "Buyer ID and Book ID are required" });
    }

    // Verify buyer exists and is a buyer
    const buyer = await pool.query(
      "SELECT * FROM users WHERE id = $1 AND role = $2",
      [buyer_id, "buyer"]
    );
    if (buyer.rows.length === 0) {
      return res
        .status(403)
        .json({ error: "Invalid buyer or user is not a buyer" });
    }

    // Check if book exists and has stock
    const book = await pool.query("SELECT * FROM books WHERE id = $1", [
      book_id,
    ]);
    if (book.rows.length === 0) {
      return res.status(404).json({ error: "Book not found" });
    }

    if (book.rows[0].stock < quantity) {
      return res.status(400).json({ error: "Insufficient stock" });
    }

    // Check if item already exists in cart
    const existingCart = await pool.query(
      "SELECT * FROM cart WHERE buyer_id = $1 AND book_id = $2",
      [buyer_id, book_id]
    );

    if (existingCart.rows.length > 0) {
      // Update quantity
      const newQuantity = existingCart.rows[0].quantity + quantity;
      if (newQuantity > book.rows[0].stock) {
        return res
          .status(400)
          .json({ error: "Total quantity exceeds available stock" });
      }

      const result = await pool.query(
        "UPDATE cart SET quantity = $1 WHERE buyer_id = $2 AND book_id = $3 RETURNING *",
        [newQuantity, buyer_id, book_id]
      );

      res.status(200).json({
        message: "Cart updated successfully",
        cart_item: result.rows[0],
      });
    } else {
      // Add new item to cart
      const result = await pool.query(
        "INSERT INTO cart (buyer_id, book_id, quantity) VALUES ($1, $2, $3) RETURNING *",
        [buyer_id, book_id, quantity]
      );

      res.status(201).json({
        message: "Item added to cart successfully",
        cart_item: result.rows[0],
      });
    }
  } catch (error) {
    console.error("Error adding to cart:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Get cart items for buyer
export const getCart = async (req, res) => {
  try {
    const buyerId = req.params.buyer_id;

    if (!buyerId) {
      return res.status(400).json({ error: "Buyer ID is required" });
    }

    // Get cart items with book and seller details using PostgreSQL joins
    const result = await pool.query(
      `
            SELECT 
                c.id,
                c.quantity,
                c.buyer_id,
                c.book_id,
                b.title,
                b.price,
                b.stock,
                b.image_url,
                u.name as seller_name,
                u.email as seller_email
            FROM cart c
            JOIN books b ON c.book_id = b.id
            JOIN users u ON b.seller_id = u.id
            WHERE c.buyer_id = $1
            ORDER BY c.created_at DESC
        `,
      [buyerId]
    );

    console.log(result.rows);

    const cartItems = result.rows;

    // Calculate totals
    const totalPrice = cartItems.reduce(
      (sum, item) => sum + parseFloat(item.price) * item.quantity,
      0
    );

    const itemsCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

    res.status(200).json({
      cart_items: cartItems,
      items_count: itemsCount,
      total_price: totalPrice,
    });
  } catch (error) {
    console.error("Error fetching cart:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Update cart item quantity
export const updateCartItem = async (req, res) => {
  try {
    const { id } = req.params;
    const { buyer_id, quantity } = req.body;

    if (!buyer_id || quantity === undefined) {
      return res
        .status(400)
        .json({ error: "Buyer ID and quantity are required" });
    }

    // Verify cart item belongs to buyer
    const cartItem = await pool.query(
      "SELECT * FROM cart WHERE id = $1 AND buyer_id = $2",
      [id, buyer_id]
    );
    if (cartItem.rows.length === 0) {
      return res
        .status(404)
        .json({ error: "Cart item not found or unauthorized" });
    }

    // Check stock availability
    const book = await pool.query("SELECT * FROM books WHERE id = $1", [
      cartItem.rows[0].book_id,
    ]);
    if (quantity > book.rows[0].stock) {
      return res
        .status(400)
        .json({ error: "Quantity exceeds available stock" });
    }

    if (quantity === 0) {
      // Remove item from cart
      await pool.query("DELETE FROM cart WHERE id = $1", [id]);
      res.status(200).json({ message: "Item removed from cart" });
    } else {
      // Update quantity
      const result = await pool.query(
        "UPDATE cart SET quantity = $1 WHERE id = $2 RETURNING *",
        [quantity, id]
      );

      res.status(200).json({
        message: "Cart item updated successfully",
        cart_item: result.rows[0],
      });
    }
  } catch (error) {
    console.error("Error updating cart item:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Remove item from cart
export const removeFromCart = async (req, res) => {
  try {
    const { id } = req.params;
    const { buyer_id } = req.body;

    // Verify cart item belongs to buyer
    const cartItem = await pool.query(
      "SELECT * FROM cart WHERE id = $1 AND buyer_id = $2",
      [id, buyer_id]
    );
    if (cartItem.rows.length === 0) {
      return res
        .status(404)
        .json({ error: "Cart item not found or unauthorized" });
    }

    await pool.query("DELETE FROM cart WHERE id = $1", [id]);
    res.status(200).json({ message: "Item removed from cart successfully" });
  } catch (error) {
    console.error("Error removing from cart:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Place order (checkout)
export const placeOrder = async (req, res) => {
  try {
    const { buyer_id } = req.body;

    if (!buyer_id) {
      return res.status(400).json({ error: "Buyer ID is required" });
    }

    // Get cart items
    const cartItems = await pool.query(
      `
            SELECT 
                c.*,
                b.price,
                b.stock,
                b.seller_id
            FROM cart c
            JOIN books b ON c.book_id = b.id
            WHERE c.buyer_id = $1
        `,
      [buyer_id]
    );

    if (cartItems.rows.length === 0) {
      return res.status(400).json({ error: "Cart is empty" });
    }

    // Create orders for each cart item
    const orders = [];

    for (const item of cartItems.rows) {
      // Check stock availability
      if (item.stock < item.quantity) {
        return res.status(400).json({
          error: `Insufficient stock for book ID ${item.book_id}`,
        });
      }

      const totalPrice = item.quantity * parseFloat(item.price);

      // Create order
      const orderResult = await pool.query(
        "INSERT INTO orders (buyer_id, seller_id, book_id, quantity, total_price) VALUES ($1, $2, $3, $4, $5) RETURNING *",
        [buyer_id, item.seller_id, item.book_id, item.quantity, totalPrice]
      );

      // Update book stock
      await pool.query("UPDATE books SET stock = stock - $1 WHERE id = $2", [
        item.quantity,
        item.book_id,
      ]);

      orders.push(orderResult.rows[0]);
    }

    // Clear cart
    await pool.query("DELETE FROM cart WHERE buyer_id = $1", [buyer_id]);

    res.status(201).json({
      message: "Orders placed successfully",
      orders: orders,
    });
  } catch (error) {
    console.error("Error placing order:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Get buyer's orders
export const getBuyerOrders = async (req, res) => {
  try {
    const { buyer_id } = req.params;

    const result = await pool.query(
      `
            SELECT 
                o.*,
                b.title as book_title,
                b.image_url as book_image,
                u.name as seller_name,
                u.email as seller_email
            FROM orders o
            JOIN books b ON o.book_id = b.id
            JOIN users u ON o.seller_id = u.id
            WHERE o.buyer_id = $1
            ORDER BY o.order_date DESC
        `,
      [buyer_id]
    );

    res.status(200).json({ orders: result.rows });
  } catch (error) {
    console.error("Error fetching buyer orders:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

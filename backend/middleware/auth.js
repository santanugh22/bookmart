import { pool } from "../db/connection.js";

const authenticateUser = async (req, res, next) => {
  try {
    const userId = req.headers["user-id"];

    if (!userId) {
      return res.status(401).json({ error: "User ID is required" });
    }

    // Verify user exists
    const result = await pool.query("SELECT * FROM users WHERE id = $1", [
      userId,
    ]);

    if (result.rows.length === 0) {
      return res.status(401).json({ error: "Invalid user" });
    }

    // Add user to request object
    req.user = result.rows[0];
    next();
  } catch (error) {
    console.error("Authentication error:", error);
    return res.status(401).json({ error: "Authentication failed" });
  }
};

export { authenticateUser };

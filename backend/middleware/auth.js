const User = require("../db/schemas/users");

const authenticateUser = async (req, res, next) => {
  try {
    const userId = req.headers["user-id"];
    
    if (!userId) {
      return res.status(401).json({ error: "User ID is required" });
    }

    // Verify user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(401).json({ error: "Invalid user" });
    }

    // Add user to request object
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ error: "Authentication failed" });
  }
};

module.exports = { authenticateUser };
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { connectToDB } from "./db/connection.js";

// Import routes
import userRoutes from "./routes/userroutes.js";
import sellerRoutes from "./routes/sellerRoutes.js";
import buyerRoutes from "./routes/buyerRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: "50mb" })); // Increased limit for base64 images
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Serve static files (uploaded images)
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Connect to database
connectToDB();

// Health check endpoint
app.get("/", (req, res) => {
  res.json({
    message: "Delhi Book Store API is running!",
    version: "1.0.0",
    endpoints: {
      users: "/api/users",
      seller: "/api/seller",
      buyer: "/api/buyer",
    },
  });
});

// Routes
app.use("/api/users", userRoutes);
app.use("/api/seller", sellerRoutes);
app.use("/api/buyer", buyerRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong!" });
});

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`API Documentation available at http://localhost:${PORT}`);
});

export default app;

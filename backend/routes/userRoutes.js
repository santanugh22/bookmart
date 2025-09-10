import express from "express";
import { createUser, getUserById, getAllUsers } from "../controllers/users.js";

const router = express.Router();

// POST /api/users - Create or login user
router.post("/", createUser);

// GET /api/users/:id - Get user by ID
router.get("/:id", getUserById);

// GET /api/users - Get all users
router.get("/", getAllUsers);

export default router;

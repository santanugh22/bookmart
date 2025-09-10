import pg from "pg";
import dotenv from "dotenv";
import { createUsersTableQuery } from "./schemas/users.js";
import { createBooksTableQuery } from "./schemas/books.js";
import { createCartTableQuery } from "./schemas/cart.js";
import { createOrdersTableQuery } from "./schemas/orders.js";
dotenv.config();

const connectionString = process.env.DATABASE_URL;

const pool = new pg.Pool({
  connectionString: connectionString,
});

const connectToDB = async () => {
  try {
    await pool.connect();
    await pool.query(createUsersTableQuery);
    await pool.query(createBooksTableQuery);
    await pool.query(createCartTableQuery);
    await pool.query(createOrdersTableQuery);
    console.log("Connected to the database successfully and tables created.");
  } catch (error) {
    console.error("Error connecting to the database:", error);
  }
};

export { pool, connectToDB };

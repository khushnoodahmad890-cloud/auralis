const { Pool } = require("pg");
require("dotenv").config();

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not configured");
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl:
    process.env.NODE_ENV === "production"
      ? { rejectUnauthorized: false }
      : { rejectUnauthorized: false },
});

pool.on("connect", () => {
  console.log("Neon PostgreSQL connected ✅");
});

pool.on("error", (error) => {
  console.error("Neon PostgreSQL pool error:", error.message);
});

module.exports = pool;
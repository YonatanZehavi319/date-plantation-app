// ============================================================
//  חיבור למסד הנתונים (PostgreSQL על AWS RDS).
//  Database connection pool. Credentials come from .env — they
//  live ONLY on the server and never reach the browser.
// ============================================================
require("dotenv").config();
const fs = require("fs");
const path = require("path");
const { Pool } = require("pg");

if (!process.env.DATABASE_URL) {
  console.warn(
    "⚠️  DATABASE_URL is not set. Copy server/.env.example to server/.env and fill it in."
  );
}

// AWS RDS requires SSL. For a demo we accept RDS's certificate without a local
// CA bundle (rejectUnauthorized:false). For production, download the RDS CA
// cert and verify it properly. Set PGSSL=false only for a local Postgres.
const useSsl = process.env.PGSSL !== "false";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: useSsl ? { rejectUnauthorized: false } : false,
  max: 5,
  connectionTimeoutMillis: 10000,
});

pool.on("error", (err) => {
  console.error("Unexpected DB pool error:", err.message);
});

// Create the table if it doesn't exist yet (idempotent) — convenient for demos.
async function initDb() {
  const schema = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8");
  await pool.query(schema);
  console.log("✓ Database ready (table ensured).");
}

module.exports = { pool, initDb };

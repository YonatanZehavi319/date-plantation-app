// ============================================================
//  חיבור למסד הנתונים (PostgreSQL על AWS RDS).
//  Database connection pool. Credentials come from .env — they
//  live ONLY on the server and never reach the browser.
// ============================================================
require("dotenv").config();
const fs = require("fs");
const path = require("path");
const { Pool } = require("pg");

// AWS RDS requires SSL. For a demo we accept RDS's certificate without a local
// CA bundle (rejectUnauthorized:false). For production, download the RDS CA
// cert and verify it properly. Set PGSSL=false only for a local Postgres.
const useSsl = process.env.PGSSL !== "false";

// Two ways to configure the connection:
//  1) DATABASE_URL=postgres://user:pass@host:5432/db   (one string)
//  2) discrete PGHOST/PGPORT/PGUSER/PGPASSWORD/PGDATABASE vars (safer if the
//     password contains special characters like @ : / #)
const poolConfig = process.env.DATABASE_URL
  ? { connectionString: process.env.DATABASE_URL }
  : {
      host: process.env.PGHOST,
      port: process.env.PGPORT ? Number(process.env.PGPORT) : 5432,
      user: process.env.PGUSER,
      password: process.env.PGPASSWORD,
      database: process.env.PGDATABASE || "postgres",
    };

if (!process.env.DATABASE_URL && !process.env.PGHOST) {
  console.warn(
    "⚠️  No DB config found. Copy server/.env.example to server/.env and fill it in."
  );
}

poolConfig.ssl = useSsl ? { rejectUnauthorized: false } : false;
poolConfig.max = 5;
poolConfig.connectionTimeoutMillis = 10000;

const pool = new Pool(poolConfig);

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

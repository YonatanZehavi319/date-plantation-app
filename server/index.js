// ============================================================
//  Backend API (Express) — the "middle tier".
//  Browser  ─►  THIS SERVER  ─►  AWS RDS (PostgreSQL)
//
//  Responsibilities:
//   • serve the frontend (public/)
//   • hold DB credentials secretly (from .env, never sent to browser)
//   • validate incoming data
//   • run the SQL (parameterized — safe from SQL injection)
// ============================================================
require("dotenv").config();
const path = require("path");
const express = require("express");
const { pool, initDb } = require("./db");
const FIELDS = require("../public/js/fields.js"); // shared field definitions

const app = express();
app.use(express.json());

// ---- Serve the frontend (public/ only — server/ and .env stay private) ----
const PUBLIC_DIR = path.join(__dirname, "..", "public");
app.use(express.static(PUBLIC_DIR));

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "changeme";
const COLUMNS = FIELDS.map((f) => f.key);

// ---- Validate + coerce one submission against the field definitions ----
function buildRow(body) {
  const row = {};
  for (const f of FIELDS) {
    let v = body[f.key];

    if (v === undefined || v === null || v === "") {
      v = null;
    } else if (f.type === "number") {
      v = Number(v);
      if (Number.isNaN(v)) throw new Error(`השדה "${f.label}" חייב להיות מספר`);
    } else if (f.type === "integer") {
      v = parseInt(v, 10);
      if (Number.isNaN(v)) throw new Error(`השדה "${f.label}" חייב להיות מספר שלם`);
    } else if (f.type === "boolean") {
      v = v === true || v === "true" || v === 1 || v === "1";
    } else {
      v = String(v).trim();
      if (v === "") v = null;
    }

    if (f.required && (v === null || v === "")) {
      throw new Error(`חסר שדה חובה: "${f.label}"`);
    }
    if (f.type === "select" && v !== null && f.options && !f.options.includes(v)) {
      throw new Error(`ערך לא חוקי בשדה "${f.label}"`);
    }
    row[f.key] = v;
  }
  return row;
}

// ---- POST /api/submissions  → save one entry (public) ----
app.post("/api/submissions", async (req, res) => {
  let row;
  try {
    row = buildRow(req.body || {});
  } catch (e) {
    return res.status(400).json({ error: e.message }); // bad input
  }

  try {
    const cols = COLUMNS;
    const placeholders = cols.map((_, i) => `$${i + 1}`);
    const values = cols.map((c) => row[c]);
    const sql =
      `insert into date_samples (${cols.join(", ")}) ` +
      `values (${placeholders.join(", ")}) returning id, created_at`;
    const result = await pool.query(sql, values);
    res.json({ ok: true, id: result.rows[0].id });
  } catch (e) {
    console.error("Insert failed:", e.message);
    res.status(500).json({ error: "שגיאת שרת בשמירת הנתונים" });
  }
});

// ---- GET /api/submissions  → list all entries (admin only) ----
app.get("/api/submissions", async (req, res) => {
  const pw = req.get("x-admin-password");
  if (pw !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: "unauthorized" });
  }
  try {
    const result = await pool.query(
      "select * from date_samples order by created_at desc"
    );
    res.json({ ok: true, rows: result.rows });
  } catch (e) {
    console.error("Query failed:", e.message);
    res.status(500).json({ error: "שגיאת שרת בטעינת הנתונים" });
  }
});

// ---- Health check: is the DB reachable? ----
app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("select 1");
    res.json({ ok: true, db: "connected" });
  } catch (e) {
    res.status(500).json({ ok: false, db: "error", message: e.message });
  }
});

// ---- Start ----
const PORT = process.env.PORT || 3000;
initDb()
  .catch((e) => console.error("⚠️  initDb failed (is DATABASE_URL correct?):", e.message))
  .finally(() => {
    app.listen(PORT, () => {
      console.log(`\n🌴 Server running →  http://localhost:${PORT}`);
      console.log(`   Form:  http://localhost:${PORT}/`);
      console.log(`   Admin: http://localhost:${PORT}/admin.html\n`);
    });
  });

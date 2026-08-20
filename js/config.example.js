// ============================================================
//  תבנית הגדרות — העתק/י קובץ זה ל-config.js ומלא/י את הפרטים.
//  Config TEMPLATE. Copy this file to js/config.js and fill in your values.
//  (config.js is git-ignored so your keys/password stay off GitHub.)
// ============================================================

window.APP_CONFIG = {
  // Settings → Data API → Project URL
  SUPABASE_URL: "https://YOUR-PROJECT-ref.supabase.co",

  // Settings → API Keys → Publishable key (sb_publishable_...). Public — safe in client code.
  SUPABASE_ANON_KEY: "sb_publishable_YOUR-KEY",

  // Password for the admin page (client-side only — prototype-level).
  ADMIN_PASSWORD: "changeme123",

  // Table name (must match supabase/schema.sql)
  TABLE_NAME: "date_samples",
};

-- ============================================================
--  Schema for AWS RDS PostgreSQL (plain Postgres — no Supabase RLS).
--  The backend runs this automatically on startup (create if not exists).
--  You can also run it manually via psql or a DB client if you prefer.
-- ============================================================
create table if not exists date_samples (
  id                bigint generated always as identity primary key,
  created_at        timestamptz not null default now(),

  sample_date       date,               -- תאריך הדגימה
  plot_id           text,               -- מזהה / שם החלקה
  region            text not null,      -- אזור בישראל
  tree_age          integer,            -- גיל העץ (שנים)
  water_use_m3      numeric,            -- שימוש במים (קוב)
  water_evaporated  numeric,            -- כמות מים שהתאדו (מ"מ)
  lulav_length_cm   numeric,            -- אורך הלולב (ס"מ)
  irrigation_method text,               -- שיטת השקיה
  pest_observed     boolean default false, -- נצפו מזיקים/מחלות
  notes             text                -- הערות
);

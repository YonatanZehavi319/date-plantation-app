-- ============================================================
--  Date Plantation data collection — Supabase schema
--  Run this in: Supabase dashboard → SQL Editor → New query → Run
-- ============================================================

create table if not exists public.date_samples (
  id                uuid primary key default gen_random_uuid(),
  created_at        timestamptz not null default now(),

  sample_date       date,               -- תאריך הדגימה
  plot_id           text,               -- מזהה / שם החלקה
  region            text not null,      -- אזור בישראל
  variety           text not null,      -- זן התמר
  tree_age          integer,            -- גיל העץ (שנים)
  water_use_m3      numeric,            -- שימוש במים (קוב)
  water_evaporated  numeric,            -- כמות מים שהתאדו (מ"מ)
  lulav_length_cm   numeric,            -- אורך הלולב (ס"מ)
  bunches_per_tree  integer,            -- מספר אשכולות לעץ
  yield_kg          numeric,            -- יבול לעץ (ק"ג)
  irrigation_method text,               -- שיטת השקיה
  water_ec          numeric,            -- מוליכות חשמלית EC (dS/m)
  temperature_c     numeric,            -- טמפרטורה (°C)
  pest_observed     boolean default false, -- נצפו מזיקים/מחלות
  notes             text                -- הערות
);

-- Table privileges -----------------------------------------------------------
-- The public (anon) role needs GRANTs before RLS policies even apply.
grant usage on schema public to anon, authenticated;
grant select, insert on public.date_samples to anon, authenticated;

-- Row Level Security ---------------------------------------------------------
alter table public.date_samples enable row level security;

-- Allow anyone (anon key) to INSERT a submission.
create policy "public can insert"
  on public.date_samples
  for insert
  to anon
  with check (true);

-- Allow anyone (anon key) to READ submissions.
-- NOTE: this makes the data readable by anyone holding the public anon key.
-- Fine for a prototype. To lock the admin view behind real login, remove this
-- policy and switch the admin page to Supabase Auth (see README.md).
create policy "public can read"
  on public.date_samples
  for select
  to anon
  using (true);

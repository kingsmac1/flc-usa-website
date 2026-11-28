-- =============================================================================
-- November 2026 updates — run once in the Supabase SQL editor
-- (Dashboard → SQL Editor → New query → paste → Run). Safe to run again.
--
--   1. giving_categories       — the giving form's categories, editable from
--                                the dashboard (Giving Categories page)
--   2. ministry_join_requests  — "Join a ministry unit" and "Join a cell"
--                                forms on the Ministries page
--   3. contact_messages.purpose — new "Purpose" field on the Contact form
--   4. Check-in location        — 2415 Directors Row, Ste H, Indianapolis
--   5. site_content            — website text and images edited from the
--                                dashboard's Website Content page
-- =============================================================================

-- 1. Giving categories --------------------------------------------------------
create table if not exists public.giving_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

insert into public.giving_categories (name, sort_order) values
  ('Tithe', 10),
  ('Offering', 20),
  ('Seed of Faith', 30),
  ('Partnership', 40),
  ('Awake Daily Devotional', 50),
  ('Mission & Outreaches', 60),
  ('Projects', 70),
  ('Others', 80)
on conflict (name) do nothing;

alter table public.giving_categories enable row level security;

drop policy if exists "Anyone can view giving categories" on public.giving_categories;
create policy "Anyone can view giving categories"
  on public.giving_categories for select
  using (true);

drop policy if exists "Admins can manage giving categories" on public.giving_categories;
create policy "Admins can manage giving categories"
  on public.giving_categories for all
  using (public.is_admin())
  with check (public.is_admin());

-- 2. Ministry unit and cell requests -----------------------------------------
create table if not exists public.ministry_join_requests (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('unit', 'cell')),
  choice text not null,
  other_detail text,
  name text not null,
  email text not null,
  phone text,
  notes text,
  created_at timestamptz not null default now()
);

alter table public.ministry_join_requests enable row level security;

drop policy if exists "Anyone can request to join" on public.ministry_join_requests;
create policy "Anyone can request to join"
  on public.ministry_join_requests for insert
  with check (true);

drop policy if exists "Staff can view join requests" on public.ministry_join_requests;
create policy "Staff can view join requests"
  on public.ministry_join_requests for select
  using (public.is_admin());

drop policy if exists "Staff can delete join requests" on public.ministry_join_requests;
create policy "Staff can delete join requests"
  on public.ministry_join_requests for delete
  using (public.is_admin());

-- 3. Contact form purpose -----------------------------------------------------
alter table public.contact_messages add column if not exists purpose text;

-- 4. Check-in location: 2415 Directors Row, Ste H, Indianapolis, IN 46241 -----
update public.checkin_location_settings
set church_lat = 39.73212,
    church_lng = -86.2628,
    updated_at = now()
where id = true;

-- 5. Website content (dashboard CMS) ------------------------------------------
-- One row per edited field; keys match src/lib/content.tsx. A field with no
-- row shows its built-in default on the site.
create table if not exists public.site_content (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles(id) default auth.uid()
);

alter table public.site_content enable row level security;

drop policy if exists "Anyone can read site content" on public.site_content;
create policy "Anyone can read site content"
  on public.site_content for select
  using (true);

drop policy if exists "Admins can edit site content" on public.site_content;
create policy "Admins can edit site content"
  on public.site_content for all
  using (public.is_admin())
  with check (public.is_admin());

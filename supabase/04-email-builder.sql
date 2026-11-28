-- =============================================================================
-- Email builder saved emails — run once in the Supabase SQL editor
-- (Dashboard → SQL Editor → New query → paste → Run). Safe to run again.
--
-- Dashboard → Messaging → Email builder → Saved: reusable groups of blocks
-- (e.g. a Sunday reminder layout) that staff can insert into a new email.
-- =============================================================================

create table if not exists public.email_sections (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  blocks jsonb not null,
  created_by uuid references public.profiles(id) default auth.uid(),
  created_at timestamptz not null default now()
);

alter table public.email_sections enable row level security;

drop policy if exists "Staff can manage saved emails" on public.email_sections;
create policy "Staff can manage saved emails"
  on public.email_sections for all
  using (public.is_admin())
  with check (public.is_admin());

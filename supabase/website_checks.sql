-- ============================================================================
-- Website Checklist (Danielle, 16 Dec 2026). Admin › System › Website Checklist.
--
-- One row per check on The Marketing Experts website test list. The checks
-- themselves live in the code (src/data/website-checklist.js); this table only
-- keeps who owns each one and how it went. Admins only. Temporary: drop it once
-- the site is tested.
--
-- Run in the Supabase SQL editor. Safe to re-run.
-- ============================================================================

create table if not exists public.website_checks (
  id          text primary key,                  -- page--item, from the code
  owner       text,                              -- Danielle / Sam
  tested      boolean not null default false,
  works       text check (works in ('yes', 'no')),
  why         text,
  checked     boolean not null default false,    -- shown as Fixed: it didn't work, was fixed and tested again
  updated_by  text,
  updated_at  timestamptz not null default now()
);

alter table public.website_checks enable row level security;

drop policy if exists "website_checks admin" on public.website_checks;
create policy "website_checks admin"
  on public.website_checks for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

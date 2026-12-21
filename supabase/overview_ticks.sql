-- The Overview's ticks (Danielle, 21 Dec 2026).
--
-- Admin › Home › Overview shows where every part of the business is up to.
-- Almost all of it is read from where the work is already done. The one thing
-- nothing records is a pack on The Edit's plan being finished before it's
-- released, so that is a tick on the Overview, kept here.
--
--   key       what was ticked, e.g. 'edit:2027-spring:complete'
--   done_at   when
--   done_by   who (their email)
--
-- Management only (Danielle and Sam), as the Overview is.
-- Run in the Supabase SQL editor. Safe to re-run.

create table if not exists public.overview_ticks (
  key      text primary key,
  done_at  timestamptz not null default now(),
  done_by  text
);

alter table public.overview_ticks enable row level security;
drop policy if exists "overview_ticks management" on public.overview_ticks;
create policy "overview_ticks management"
  on public.overview_ticks for all to authenticated
  using (public.is_management()) with check (public.is_management());

select count(*) as ticks from public.overview_ticks;

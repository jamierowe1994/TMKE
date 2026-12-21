-- ============================================================================
-- Done For You waitlist: At capacity, and a record of what's happened
-- (Danielle, 21 Dec 2026).
--
-- 1. A new status, At capacity. Moving someone to it sends them the update
--    email ("An Update on Your Waitlist Place").
-- 2. dfy_waitlist_events: every step for each person on the list, so the
--    Waitlist can show what's happened to whom and when (joined, the team
--    told, each email sent, each status change and who made it).
--
-- Run after dfy_waitlist.sql. Safe to re-run. Sends nothing.
-- ============================================================================

alter table public.dfy_waitlist drop constraint if exists dfy_waitlist_status_check;
alter table public.dfy_waitlist add constraint dfy_waitlist_status_check
  check (status in ('waiting', 'at_capacity', 'invited', 'joined', 'removed'));
alter table public.dfy_waitlist add column if not exists capacity_at timestamptz;

create table if not exists public.dfy_waitlist_events (
  id           uuid primary key default gen_random_uuid(),
  at           timestamptz not null default now(),
  waitlist_id  uuid not null references public.dfy_waitlist(id) on delete cascade,
  event        text not null,     -- joined, team_told, email_sent, status
  detail       text,              -- which email, or the new status
  by_email     text               -- who did it, for anything done by hand
);
create index if not exists dfy_waitlist_events_row on public.dfy_waitlist_events (waitlist_id, at);

alter table public.dfy_waitlist_events enable row level security;
drop policy if exists "dfy_waitlist_events admin" on public.dfy_waitlist_events;
create policy "dfy_waitlist_events admin"
  on public.dfy_waitlist_events for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

notify pgrst, 'reload schema';

select
  (select count(*) from public.dfy_waitlist) as on_the_list,
  (select count(*) from public.dfy_waitlist_events) as events;

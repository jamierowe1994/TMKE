-- ============================================================================
-- What's new: schedule an update to go live by itself (Danielle, 18 Dec 2026).
--
-- A third status, 'scheduled', and the time it goes live. The Worker checks
-- every five minutes: an update whose time has come is published and the hub
-- rebuilt, exactly as pressing Publish does. Members can't read a scheduled
-- update before then (the read rule only shows 'published').
--
-- Run in the Supabase SQL editor, after whats_new.sql. Safe to re-run.
-- ============================================================================

alter table public.whats_new add column if not exists publish_at timestamptz;

alter table public.whats_new drop constraint if exists whats_new_status_check;
alter table public.whats_new add constraint whats_new_status_check
  check (status in ('draft', 'scheduled', 'published'));

create index if not exists whats_new_due_idx on public.whats_new (publish_at) where status = 'scheduled';

select count(*) filter (where status = 'scheduled') as scheduled, count(*) as updates from public.whats_new;

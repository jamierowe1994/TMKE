-- Done For You posts on the client's own calendar (Danielle, 14 Dec 2026).
-- Run after dfy_portal.sql.
--
-- When a client's post comes out to them it is also put on Your calendar in
-- their planner (worker/src/dfy-calendar.js). Each post remembers the row it
-- made there and what it last wrote, so it is added once, written again only
-- when the team changes the post, and never put back if the client removes it.
-- Safe to run twice.

alter table public.dfy_client_posts
  add column if not exists calendar_item_id uuid,
  add column if not exists calendar_sig     text;

select
  (select count(*) from information_schema.columns
    where table_schema = 'public' and table_name = 'dfy_client_posts'
      and column_name in ('calendar_item_id', 'calendar_sig')) = 2 as dfy_calendar_ready,
  (select count(*) from information_schema.columns
    where table_schema = 'public' and table_name = 'dfy_client_posts'
      and column_name = 'scheduled_at') = 1 as dfy_portal_sql_has_run;

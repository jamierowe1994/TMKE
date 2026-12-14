-- Done For You: scheduling a client's post from the hub (Danielle, 14 Dec 2026).
--
-- Admin › Done For You › Download or Schedule can send a post to the client's
-- own linked Instagram and Facebook. What the scheduler was sent and how it
-- went is kept on the post:
--   zernio   { post_id, status: scheduled | posting | posted | partial |
--              failed | cancelled, scheduled_for, accounts: [{ id, platform,
--              name }], results, by, at, posted_at, checked_at, notified_at }
-- Marking a post as scheduled by hand needs nothing from this file.
-- Run in the Supabase SQL editor. Safe to re-run.

alter table public.dfy_client_posts add column if not exists zernio jsonb;

-- The scheduler's answer finds its post by this id.
create index if not exists dfy_client_posts_zernio_post
  on public.dfy_client_posts ((zernio->>'post_id')) where zernio is not null;

select exists (
  select 1 from information_schema.columns
  where table_schema = 'public' and table_name = 'dfy_client_posts' and column_name = 'zernio'
) as dfy_schedule_sql_has_run;

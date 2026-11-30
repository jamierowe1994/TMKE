-- Done For You: Month complete (Danielle, 30 Nov 2026).
-- The button on a client's page marks this month done for them. It keeps them
-- Active; past months then read Used. Run after dfy_posts.sql. Safe to re-run.

alter table public.dfy_client_months add column if not exists completed_at timestamptz;

select count(*) filter (where completed_at is not null) as months_complete from public.dfy_client_months;

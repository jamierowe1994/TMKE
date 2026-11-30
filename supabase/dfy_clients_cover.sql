-- Done For You: a header picture chosen by hand (Danielle, 30 Nov 2026).
-- The banner on a client's page shows cover_url when it's set; otherwise their
-- first lifestyle photo, as before. Run after dfy_clients.sql. Safe to re-run.

alter table public.dfy_clients add column if not exists cover_url text;

select count(*) filter (where cover_url is not null) as with_a_header from public.dfy_clients;

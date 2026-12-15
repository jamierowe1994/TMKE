-- Done For You: the month's plan email (Danielle, 15 Dec 2026).
--
-- Admin › Done For You › The 10 asks "Are you happy with the 10?" and "Are you
-- happy to send these to the client?", then emails the client their month's
-- plan (worker/src/dfy-plan.js). This keeps, on the client's month, when it was
-- sent, who sent it and the address it went to.
--
-- Changes nothing that exists. Sends nothing. Safe to re-run.

alter table public.dfy_client_months add column if not exists plan_sent_at timestamptz;
alter table public.dfy_client_months add column if not exists plan_sent_by text;
alter table public.dfy_client_months add column if not exists plan_sent_to text;

select column_name from information_schema.columns
 where table_schema = 'public' and table_name = 'dfy_client_months' and column_name like 'plan_sent_%'
 order by column_name;

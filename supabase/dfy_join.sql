-- ============================================================================
-- Done For You: the invite page (Danielle, 21 Dec 2026).
--
-- 1. Each invite gets its own link, start month and deadline on the waitlist
--    row, and records when they signed and paid, and which brand it's for.
-- 2. dfy_agreements: the agreement each person signed, word for word, with
--    their typed name, the version, the price and when.
--
-- Run AFTER dfy_waitlist_capacity.sql. Safe to re-run. Sends nothing.
-- ============================================================================

alter table public.dfy_waitlist add column if not exists invite_token text;
alter table public.dfy_waitlist add column if not exists start_month text;        -- "2027-01"
alter table public.dfy_waitlist add column if not exists invite_deadline date;
alter table public.dfy_waitlist add column if not exists signed_at timestamptz;
alter table public.dfy_waitlist add column if not exists paid_at timestamptz;
alter table public.dfy_waitlist add column if not exists chosen_brand text;
create unique index if not exists dfy_waitlist_invite_token on public.dfy_waitlist (invite_token) where invite_token is not null;

create table if not exists public.dfy_agreements (
  id           uuid primary key default gen_random_uuid(),
  signed_at    timestamptz not null default now(),
  waitlist_id  uuid references public.dfy_waitlist(id) on delete set null,
  user_id      uuid not null,
  email        text,
  full_name    text not null,      -- typed by them
  brand        text,
  version      text not null,
  title        text,
  terms        jsonb not null,     -- exactly what they were shown
  start_month  text,
  price_pence  int,
  vat_rate     numeric,
  mode         text,               -- live, or test for a test login
  ip           text,
  user_agent   text
);
create index if not exists dfy_agreements_user on public.dfy_agreements (user_id, signed_at desc);

alter table public.dfy_agreements enable row level security;
drop policy if exists "dfy_agreements admin" on public.dfy_agreements;
create policy "dfy_agreements admin"
  on public.dfy_agreements for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

notify pgrst, 'reload schema';

select count(*) filter (where invite_token is not null) as invites, (select count(*) from public.dfy_agreements) as agreements
from public.dfy_waitlist;

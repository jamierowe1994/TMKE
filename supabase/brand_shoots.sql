-- ============================================================
-- Brand shoots (Danielle, 8 Dec 2026)
-- ============================================================
-- A brand shoot is for one of our brands, The Experts Group or an MD (a
-- Success Day, an MD's shoot), never for an agent. It isn't invoiced, so
-- nothing on it waits for payment. Jack records the hours and the travel
-- instead, and they go to Sam when the shoot is finished.
--
-- Adds one more answer to "who pays" and one new table. Changes no booking
-- and sends nothing. Safe to run twice.

alter table public.videography_bookings
  drop constraint if exists videography_bookings_payment_route_check;
alter table public.videography_bookings
  add constraint videography_bookings_payment_route_check
  check (payment_route in ('agent_card', 'brand_invoice', 'brand_invoice_teg', 'smm_package', 'brand_shoot'));

-- Its own table, for the team only: a client can read their own booking, and
-- what a shoot cost us isn't for them.
create table if not exists public.videography_hours (
  booking_id        uuid primary key references public.videography_bookings (id) on delete cascade,
  shooting_hours    numeric(6,2) check (shooting_hours >= 0),
  editing_hours     numeric(6,2) check (editing_hours >= 0),
  other_hours       jsonb not null default '[]',      -- [{ "what": "Setting up", "hours": 1.5 }]
  -- The whole journey, with no free miles: what Jack invoices us.
  travel_cost_pence integer check (travel_cost_pence >= 0),
  updated_at        timestamptz not null default now(),
  updated_by        text,
  submitted_at      timestamptz,                      -- when they first went to Sam; the report goes by this
  submitted_by      text,
  resent_at         timestamptz                       -- when corrected hours last went
);
create index if not exists videography_hours_submitted_idx on public.videography_hours (submitted_at);

alter table public.videography_hours enable row level security;
drop policy if exists "videography hours admin only" on public.videography_hours;
create policy "videography hours admin only"
  on public.videography_hours for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

select
  (select count(*) from information_schema.tables where table_schema = 'public' and table_name = 'videography_hours') = 1 as hours_table_added,
  (select pg_get_constraintdef(oid) like '%brand_shoot%' from pg_constraint where conname = 'videography_bookings_payment_route_check') as brand_shoot_allowed;

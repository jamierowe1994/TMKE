-- A second sign-in address (Danielle, 22 Dec 2026).
--
-- Someone at two brands, with an email at each (James Crumpton, Reena Kaur),
-- signs in with either address and lands in the ONE account. This keeps the
-- second address and the account it opens. The login page tries the address
-- as normal first; only when that fails does the Worker look here.
--
-- Only the Worker (service role) reads or writes it: RLS is on and there are
-- no policies, so nobody can list who has which address from the browser.
-- Safe to run twice. Changes nothing that exists. Sends nothing.

create table if not exists public.login_aliases (
  email      text primary key check (email = lower(btrim(email)) and email like '%_@_%.__%'),
  user_id    uuid not null references auth.users (id) on delete cascade,
  added_by   text,
  created_at timestamptz not null default now()
);
create index if not exists login_aliases_user_idx on public.login_aliases (user_id);
alter table public.login_aliases enable row level security;

select count(*) as login_aliases_rows from public.login_aliases;

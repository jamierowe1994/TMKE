-- The 2027 strategy guide (Danielle, 18 Dec 2026): every strategy written for a
-- member, saved to their account with the worksheet answers it came from, so
-- they can open it again from the guide or the Planner. Two each; one that
-- couldn't be finished doesn't count. Only the Worker writes here. A member can
-- read their own and nobody else's. Changes nothing that exists already and
-- sends nothing. Safe to run more than once.

create table if not exists public.strategy_documents (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  guide       text not null default 'strategy-2027',
  version     integer not null default 1,
  status      text not null default 'writing' check (status in ('writing', 'ready', 'failed')),
  answers     jsonb not null default '{}'::jsonb,   -- the worksheets as they were
  checks      jsonb not null default '[]'::jsonb,   -- what the guide pointed out first
  context     jsonb not null default '{}'::jsonb,   -- what they already had on the day
  doc         jsonb,                                -- the finished strategy
  run         jsonb,                                -- which model, and how much it used
  error       text,
  created_at  timestamptz not null default now(),
  finished_at timestamptz,
  opened_at   timestamptz,                          -- they've read it, so no email
  told_at     timestamptz                           -- the bell and the email went
);
create index if not exists strategy_documents_user_idx on public.strategy_documents (user_id, guide, created_at desc);
-- One being written at a time for each person.
create unique index if not exists strategy_documents_one_writing on public.strategy_documents (user_id, guide) where status = 'writing';

alter table public.strategy_documents enable row level security;
drop policy if exists "strategy_documents own read" on public.strategy_documents;
create policy "strategy_documents own read"
  on public.strategy_documents for select to authenticated
  using (user_id = auth.uid());
revoke insert, update, delete on public.strategy_documents from anon, authenticated;

notify pgrst, 'reload schema';
select 'strategy_documents ready' as status, count(*) as strategies from public.strategy_documents;

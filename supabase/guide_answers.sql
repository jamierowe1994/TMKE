-- Worksheet answers in courses (Danielle, 15 Dec 2026): what a member types
-- into a strategy course's worksheets (Your 2027 Marketing Strategy first),
-- kept on their account so it follows them to any device and the Planner can
-- show it. One row per member per course; `answers` is the course's own
-- { field key: text, or a list of ticked choices }.
-- Safe to run more than once.

create table if not exists public.guide_answers (
  user_id    uuid not null references auth.users(id) on delete cascade,
  guide_slug text not null,
  answers    jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  primary key (user_id, guide_slug)
);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists guide_answers_set_updated_at on public.guide_answers;
create trigger guide_answers_set_updated_at
  before update on public.guide_answers
  for each row execute function public.set_updated_at();

alter table public.guide_answers enable row level security;

-- Each member reads and writes only their own.
drop policy if exists "guide_answers own" on public.guide_answers;
create policy "guide_answers own"
  on public.guide_answers for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Check: the table is there and empty to start.
select count(*) as rows from public.guide_answers;

-- Done For You: Send for approval (Danielle, 8 Dec 2026).
--
-- Angel sends a client's post to Abigail, Sam or both. Each of them gets an
-- email with every slide and the caption, and answers on a private page: approve,
-- or feedback with a tick for "I want to see it again".
--
--   dfy_post_approvals          one row per reviewer, per time it's sent
--                               (round). The post's status is read from its
--                               newest round: approved as soon as one of those
--                               asked approves (21 Dec 2026; the others'
--                               requests are then closed as superseded);
--                               feedback from anyone counts at once.
--   dfy_client_posts.signed_off_at / signed_off_by
--                               Mark as done, after feedback that doesn't need
--                               another look. Cleared when it's sent again.
--
-- Admins can read the answers. Only the Worker writes them, so an approval can
-- only come from the person it was sent to.
--
-- Run in the Supabase SQL editor, after dfy_posts.sql. Safe to re-run.

create table if not exists public.dfy_post_approvals (
  id              uuid primary key default gen_random_uuid(),
  post_id         uuid not null references public.dfy_client_posts(id) on delete cascade,
  round           integer not null default 1,
  reviewer_email  text not null,
  reviewer_name   text not null,
  status          text not null default 'pending' check (status in ('pending', 'approved', 'feedback', 'superseded')),
  feedback        text,
  rereview        boolean not null default false,
  -- The caption and hashtags as they were sent, then as they were answered, so
  -- the page can say when they've changed since.
  caption         text,
  hashtags        text,
  sent_by         text not null,
  sent_at         timestamptz not null default now(),
  decided_at      timestamptz,
  unique (post_id, round, reviewer_email)
);
create index if not exists dfy_post_approvals_post_idx on public.dfy_post_approvals (post_id, round desc);

alter table public.dfy_post_approvals enable row level security;
drop policy if exists "dfy_post_approvals admin read" on public.dfy_post_approvals;
create policy "dfy_post_approvals admin read"
  on public.dfy_post_approvals for select to authenticated
  using (public.is_admin());

alter table public.dfy_client_posts add column if not exists signed_off_at timestamptz;
alter table public.dfy_client_posts add column if not exists signed_off_by text;

select
  (select count(*) from public.dfy_post_approvals) as approvals,
  (select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'dfy_client_posts' and column_name in ('signed_off_at', 'signed_off_by')) as columns_added;

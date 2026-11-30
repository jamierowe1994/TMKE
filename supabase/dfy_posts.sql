-- Done For You, part 2: the recommended ten, and each client's ten posts
-- (Danielle, 30 Nov 2026). Run after dfy_clients.sql.
--
--   content_months.dfy_picks   the ten posts Done For You starts from, picked
--                              at Final checks in the calendar builder; one
--                              ten per month and edition
--   dfy_client_months          a client working on a month: when it started,
--                              when it was downloaded (so past months say
--                              whether the service was used)
--   dfy_client_posts           one of a client's ten: the month's post it came
--                              from, their copy of its design (a template with
--                              collection 'dfy', kept off the Templates tab,
--                              packs and the calendar's designs), their
--                              caption and hashtags, and whether the design
--                              and the caption are finished
--
-- Run in the Supabase SQL editor. Safe to re-run.

alter table public.content_months add column if not exists dfy_picks uuid[] not null default '{}';

-- A client's copies are their own kind of template.
alter table public.templates drop constraint if exists templates_collection_check;
alter table public.templates add constraint templates_collection_check
  check (collection is null or collection in ('calendar', 'dfy'));

create table if not exists public.dfy_client_months (
  id             uuid primary key default gen_random_uuid(),
  client_id      uuid not null references public.dfy_clients(id) on delete cascade,
  month_id       uuid not null references public.content_months(id) on delete cascade,
  downloaded_at  timestamptz,
  created_at     timestamptz not null default now(),
  unique (client_id, month_id)
);

create table if not exists public.dfy_client_posts (
  id              uuid primary key default gen_random_uuid(),
  client_id       uuid not null references public.dfy_clients(id) on delete cascade,
  month_id        uuid not null references public.content_months(id) on delete cascade,
  source_post_id  uuid references public.content_month_posts(id) on delete set null,
  template_id     text references public.templates(id) on delete set null,
  post_date       date,
  caption         text,
  hashtags        text,
  design_done     boolean not null default false,
  caption_done    boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  updated_by      text,
  unique (client_id, source_post_id)
);
create index if not exists dfy_client_posts_month_idx on public.dfy_client_posts (client_id, month_id, post_date);

drop trigger if exists trg_dfy_client_posts_touch on public.dfy_client_posts;
create trigger trg_dfy_client_posts_touch
  before update on public.dfy_client_posts
  for each row execute function public.dfy_clients_touch();

alter table public.dfy_client_months enable row level security;
alter table public.dfy_client_posts enable row level security;
drop policy if exists "dfy_client_months admin" on public.dfy_client_months;
create policy "dfy_client_months admin"
  on public.dfy_client_months for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "dfy_client_posts admin" on public.dfy_client_posts;
create policy "dfy_client_posts admin"
  on public.dfy_client_posts for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

select
  (select count(*) from public.dfy_client_months) as client_months,
  (select count(*) from public.dfy_client_posts) as client_posts,
  (select count(*) from public.content_months where cardinality(dfy_picks) > 0) as months_with_a_ten;

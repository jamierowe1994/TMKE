-- Done For You clients (Danielle, 30 Nov 2026).
--
-- Studio › Content calendar › Done For You. Everyone we make posts for:
--   subscription  a member on the Done For You subscription
--   teg_social    a TEG social media client we use the calendar for
--
-- This first part is the client's profile, the base for their posts:
--   kit          their brand kit, in the same shape as member_brand_kits.kit
--                (company, website, fonts, colors, logos, headshot, location,
--                about { name, role, phone, email }), so the Studio can open
--                their copies with it later. Copied in when they're added
--                (their own kit if they have an account, else their contact
--                and their brand's kit) and edited here; changes never reach
--                their own Studio.
--   story        the discovery call's answers: { them: [5], community: [5],
--                service: [5] }
--   photos       [{ src, tag: agent | lifestyle | local, from: upload |
--                portfolio, name, at }]; pictures kept in the pack-images
--                bucket under dfy/<id>/
--   portfolio    the Creative Studio folders linked as their portfolio
--                [{ prefix, title }]
--   social       their Instagram and Facebook, once linking is built
--   months       subscribers only: the months paid for, 'YYYY-MM'. A TEG
--                social media client has every month.
--   ended_on     finished with us; the client shows under Historic
--
-- Months, their ten posts and the download come next and add their own table.
-- Run in the Supabase SQL editor. Safe to re-run.

create table if not exists public.dfy_clients (
  id                 uuid primary key default gen_random_uuid(),
  kind               text not null check (kind in ('subscription', 'teg_social')),
  contact_id         uuid references public.contacts(id) on delete set null,
  user_id            uuid references auth.users(id) on delete set null,
  name               text not null check (length(btrim(name)) > 0),
  edition            text not null default 'property'
                     check (edition in ('property', 'prestige', 'independent', 'lettings')),
  kit                jsonb not null default '{}'::jsonb,
  kit_source         text,
  kit_pulled_at      timestamptz,
  story              jsonb not null default '{}'::jsonb,
  photos             jsonb not null default '[]'::jsonb,
  portfolio          jsonb not null default '[]'::jsonb,
  social             jsonb not null default '{}'::jsonb,
  months             text[] not null default '{}',
  discovery_call_at  timestamptz,
  discovery_done     boolean not null default false,
  started_on         date not null default current_date,
  ended_on           date,
  ended_reason       text,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  updated_by         text
);

-- One open profile per contact; a client who comes back after finishing gets
-- their old one back rather than a second.
create unique index if not exists dfy_clients_contact_open
  on public.dfy_clients (contact_id) where contact_id is not null and ended_on is null;
create index if not exists dfy_clients_open_idx on public.dfy_clients (ended_on, kind);

create or replace function public.dfy_clients_touch()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists trg_dfy_clients_touch on public.dfy_clients;
create trigger trg_dfy_clients_touch
  before update on public.dfy_clients
  for each row execute function public.dfy_clients_touch();

alter table public.dfy_clients enable row level security;
drop policy if exists "dfy_clients admin" on public.dfy_clients;
create policy "dfy_clients admin"
  on public.dfy_clients for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

select count(*) as dfy_clients from public.dfy_clients;

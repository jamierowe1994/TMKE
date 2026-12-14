-- Where a photo should sit when it's cropped (Danielle, 14 Dec 2026).
--
-- A portrait shown in a wide box was cut at its middle, which is rarely where
-- the face is. The Worker looks at each picture once (photoFocus) and keeps
-- the answer here by the picture's address: the centre of the main face if
-- there is one, otherwise of what the picture is of, as a percentage across
-- and down. x and y are null for a picture that couldn't be read, so it isn't
-- tried again on every visit; delete its row to have it looked at again.
--
-- Written only by the Worker. Sends nothing. Safe to re-run.

create table if not exists public.photo_focus (
  src        text primary key,
  x          numeric,
  y          numeric,
  face       boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.photo_focus enable row level security;

drop policy if exists "photo_focus admin read" on public.photo_focus;
create policy "photo_focus admin read" on public.photo_focus
  for select to authenticated using (public.is_admin());

notify pgrst, 'reload schema';

select count(*) as pictures_looked_at from public.photo_focus;

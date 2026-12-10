-- A pack's designs open in the slim Studio (Danielle, 10 Dec 2026): the one
-- a Content Calendar post opens in. Elements, Text, Resize and Templates are
-- off the rail, fonts can't be changed, no text boxes can be added, and
-- members work from the Edit list. Set under Admin > Catalogue > the pack >
-- "How members edit these designs". The admin Studio is never slimmed.
--
-- Turns it on for TLE December Social Media Challenge, the first pack to
-- have it. Changes nothing else. Sends nothing. Safe to re-run.

alter table public.packs
  add column if not exists slim_studio boolean not null default false;

update public.packs
   set slim_studio = true
 where id = 'de274349-b55f-4421-9e5c-d7edeeba3da6';

notify pgrst, 'reload schema';

select title, slim_studio from public.packs where slim_studio order by title;

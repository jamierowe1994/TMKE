-- ============================================================================
-- Content Calendar: "Done" on each post (Danielle, 7 Dec 2026).
--
-- A tick box at the end of each row on Creation, ticked by hand once everything
-- on the post is finished, to keep track of which ones to come back to. Team
-- only: members never see it, and publishing doesn't depend on it.
--
-- Run in the Supabase SQL editor. Safe to re-run. Changes no post. Sends nothing.
-- ============================================================================

alter table public.content_month_posts add column if not exists done boolean not null default false;

notify pgrst, 'reload schema';

select exists (
  select 1 from information_schema.columns
  where table_schema = 'public' and table_name = 'content_month_posts' and column_name = 'done'
) as column_added;

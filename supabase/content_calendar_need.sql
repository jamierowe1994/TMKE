-- ============================================================================
-- Content Calendar: "What you need" on each post (Danielle, 1 Dec 2026).
--
-- Optional, on Captioning and guidance: what the agent has to get ready for
-- the post, e.g. "Five photos of local spots for the carousel". Members see
-- every post's together in a "What you need" pop-out when they first open the
-- month on their Calendar. Empty means nothing needed.
--
-- Run in the Supabase SQL editor. Safe to re-run. Changes no post. Sends nothing.
-- ============================================================================

alter table public.content_month_posts add column if not exists need text;

notify pgrst, 'reload schema';

select exists (
  select 1 from information_schema.columns
  where table_schema = 'public' and table_name = 'content_month_posts' and column_name = 'need'
) as column_added;

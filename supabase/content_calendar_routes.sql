-- ============================================================================
-- Content Calendar: words for each route (Danielle, 9 Dec 2026).
--
-- A design that goes two ways (Studio › Routes, such as "A property to list"
-- or "A lifestyle post") gets a Route 1 / Route 2 switch on the post's
-- Captioning and guidance step. Route 1's pictures setting, How to edit,
-- What you need and caption stay in the post's own columns; route 2's are
-- kept here, with the two names:
--   { "names": ["A property to list", "A lifestyle post"],
--     "2": { "image_rule": ..., "how_to_edit": ..., "need": ..., "captions": [...] } }
-- Members see the words for the route they picked when they open the design.
--
-- Run in the Supabase SQL editor. Safe to re-run. Changes no post. Sends nothing.
-- ============================================================================

alter table public.content_month_posts add column if not exists route_words jsonb;

notify pgrst, 'reload schema';

select exists (
  select 1 from information_schema.columns
  where table_schema = 'public' and table_name = 'content_month_posts' and column_name = 'route_words'
) as column_added;

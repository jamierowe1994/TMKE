-- ============================================================================
-- Content Calendar: a Scottish version of a Lettings post (Danielle, 7 Dec 2026).
--
-- A tick box under the Scotland flag on The Lettings Experts' Creation table.
-- Ticked, the post has two designs: England's (template_id, as now) and
-- Scotland's own (scotland_template_id).
--
-- Run in the Supabase SQL editor. Safe to re-run. Changes no post. Sends nothing.
-- ============================================================================

alter table public.content_month_posts add column if not exists scotland boolean not null default false;
alter table public.content_month_posts add column if not exists scotland_template_id text references public.templates(id) on delete set null;

notify pgrst, 'reload schema';

select count(*) as columns_added from information_schema.columns
where table_schema = 'public' and table_name = 'content_month_posts' and column_name in ('scotland', 'scotland_template_id');

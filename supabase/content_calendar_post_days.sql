-- Posting days per month (Danielle, 1 Dec 2026).
--
-- Some content calendars are three posts a week (say Monday, Wednesday and
-- Friday), not five. Each month keeps the days its posts go out on, chosen in
-- Create calendar template or Start new month: 0 = Sunday to 6 = Saturday.
-- Empty means Monday to Friday, which is every month made before this.
-- Changes no posts and sends nothing.

alter table public.content_months add column if not exists post_days smallint[];

select 'Done' as result,
  (select count(*) from information_schema.columns
    where table_schema = 'public' and table_name = 'content_months' and column_name = 'post_days') as column_added;

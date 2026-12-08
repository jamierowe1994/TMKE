-- ============================================================
-- Brand shoots: what changed (Danielle, 8 Dec 2026)
-- ============================================================
-- When hours already sent to Sam are corrected, this keeps what each figure was
-- and what it is now, so Brand shoot hours can show it beside the shoot. The
-- email to Sam says it with or without this.
--
-- Adds one empty column. Changes no hours and sends nothing. Safe to run twice.

alter table public.videography_hours
  add column if not exists changes jsonb not null default '[]';   -- [{ at, by, lines: [{ what, from, to, amends }] }]

select count(*) = 1 as column_added
from information_schema.columns
where table_schema = 'public' and table_name = 'videography_hours' and column_name = 'changes';

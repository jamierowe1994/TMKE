-- A Done For You subscriber's portal (Danielle, 14 Dec 2026).
--
-- Their page in the hub (/account/done-for-you) shows this month's and next
-- month's posts a week at a time: each week's posts appear on the Friday
-- before, and only once a post has been scheduled. This adds, to each of a
-- client's posts:
--   when it is scheduled for, who said so, and whether the hub scheduled it
--   or the team marked it by hand after scheduling it in SocialPilot or Meta;
--   the reel's video, for a reel post, so the client can watch it;
--   anything the client sent us from "Notice something wrong?" on the post.
--
-- Changes no post that exists: nothing is scheduled until someone says so, so
-- until then a client sees none of their posts. Sends nothing. Safe to run twice.

alter table public.dfy_client_posts add column if not exists scheduled_at  timestamptz;
alter table public.dfy_client_posts add column if not exists scheduled_by  text;
alter table public.dfy_client_posts add column if not exists scheduled_via text;
alter table public.dfy_client_posts add column if not exists video_url     text;
alter table public.dfy_client_posts add column if not exists video_key     text;
alter table public.dfy_client_posts add column if not exists concerns      jsonb not null default '[]'::jsonb;

select 'dfy_portal_ready' as result;

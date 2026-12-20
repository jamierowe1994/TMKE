-- Done For You: Instagram and Facebook posts, side by side (Danielle, 20 Dec 2026).
--
-- From January 2027 a client's month is two sets of posts, one for Instagram
-- and one for Facebook, because carousels don't work as well on Facebook.
-- Admin › Done For You flips between the two.
--
--   platform           'both'       a month before January 2027: one post, both
--                      'instagram'  the Instagram set
--                      'facebook'   the Facebook set
--   same_as_instagram  a Facebook post that uses the Instagram one as it is.
--                      Whatever changes on the Instagram post (its design,
--                      caption, hashtags, finished ticks, reel video) changes
--                      here too, done by the trigger below. Off for a post with
--                      its own Facebook version.
--
-- December and earlier are left as they are. Any January posts already made
-- become the Instagram set; their Facebook set is made when the month is next
-- opened. Sends nothing. Run in the Supabase SQL editor. Safe to re-run.

alter table public.dfy_client_posts add column if not exists platform text not null default 'both';
alter table public.dfy_client_posts add column if not exists same_as_instagram boolean not null default false;

alter table public.dfy_client_posts drop constraint if exists dfy_client_posts_platform_check;
alter table public.dfy_client_posts add constraint dfy_client_posts_platform_check
  check (platform in ('both', 'instagram', 'facebook'));

-- The same calendar post can now be in both sets, once in each.
alter table public.dfy_client_posts drop constraint if exists dfy_client_posts_client_id_source_post_id_key;
alter table public.dfy_client_posts drop constraint if exists dfy_client_posts_one_each;
alter table public.dfy_client_posts add constraint dfy_client_posts_one_each
  unique (client_id, source_post_id, platform);

update public.dfy_client_posts p set platform = 'instagram'
  from public.content_months m
 where m.id = p.month_id and m.month >= '2027-01-01' and p.platform = 'both';

/* An Instagram post changed: its Facebook one follows.
   1. One that uses the Instagram post takes everything but its own schedule.
   2. One with its own version takes the caption and hashtags only while they
      are still word for word what Instagram had, and not ticked as finished.
   3. Either moves day with it while it is on the same day and not scheduled.
   One that has already gone out is never touched. */
create or replace function public.dfy_facebook_follows()
returns trigger language plpgsql as $$
begin
  if tg_op = 'DELETE' then
    -- Taken off Instagram, kept on Facebook: it stands on its own.
    if old.platform <> 'facebook' and old.source_post_id is not null then
      update public.dfy_client_posts f set same_as_instagram = false
       where f.client_id = old.client_id and f.source_post_id = old.source_post_id
         and f.platform = 'facebook' and f.same_as_instagram;
    end if;
    return old;
  end if;

  if new.platform = 'facebook' or new.source_post_id is null then return new; end if;

  update public.dfy_client_posts f set
      template_id = new.template_id, caption = new.caption, hashtags = new.hashtags,
      design_done = new.design_done, caption_done = new.caption_done,
      signed_off_at = new.signed_off_at, signed_off_by = new.signed_off_by,
      video_url = new.video_url, video_key = new.video_key, updated_by = new.updated_by
   where f.client_id = new.client_id and f.source_post_id = new.source_post_id
     and f.platform = 'facebook' and f.same_as_instagram
     and coalesce(f.zernio->>'status', '') not in ('posting', 'posted', 'partial')
     and (f.template_id, f.caption, f.hashtags, f.design_done, f.caption_done, f.signed_off_at, f.signed_off_by, f.video_url, f.video_key)
         is distinct from
         (new.template_id, new.caption, new.hashtags, new.design_done, new.caption_done, new.signed_off_at, new.signed_off_by, new.video_url, new.video_key);

  if new.caption is distinct from old.caption then
    update public.dfy_client_posts f set caption = new.caption
     where f.client_id = new.client_id and f.source_post_id = new.source_post_id
       and f.platform = 'facebook' and not f.same_as_instagram
       and not f.caption_done and f.scheduled_at is null and f.caption is not distinct from old.caption;
  end if;
  if new.hashtags is distinct from old.hashtags then
    update public.dfy_client_posts f set hashtags = new.hashtags
     where f.client_id = new.client_id and f.source_post_id = new.source_post_id
       and f.platform = 'facebook' and not f.same_as_instagram
       and not f.caption_done and f.scheduled_at is null and f.hashtags is not distinct from old.hashtags;
  end if;
  if new.post_date is distinct from old.post_date then
    update public.dfy_client_posts f set post_date = new.post_date
     where f.client_id = new.client_id and f.source_post_id = new.source_post_id
       and f.platform = 'facebook' and f.scheduled_at is null and f.post_date is not distinct from old.post_date;
  end if;
  return new;
end;
$$;
drop trigger if exists trg_dfy_facebook_follows on public.dfy_client_posts;
create trigger trg_dfy_facebook_follows
  after update or delete on public.dfy_client_posts
  for each row execute function public.dfy_facebook_follows();

select platform, count(*) as posts from public.dfy_client_posts group by platform order by platform;

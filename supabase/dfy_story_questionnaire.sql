-- A Done For You client's questionnaire (Danielle, 14 Dec 2026).
--
-- Instead of a discovery call, a subscriber is emailed a link to
-- /done-for-you/questionnaire and answers the fifteen questions themselves,
-- adding photos and videos at the end of each part (worker/src/dfy-story.js).
-- Their answers go into the story column that is already there and their
-- photos into photos. This adds what's missing:
--   story_sent_at       when their welcome email and link last went
--   story_submitted_at  when they last pressed Send on the questionnaire
--   videos              the videos they added: [{ key, url, part, name, bytes, at }]
--
-- Sends nothing and changes no existing profile. Safe to re-run.

alter table public.dfy_clients
  add column if not exists story_sent_at      timestamptz,
  add column if not exists story_submitted_at timestamptz,
  add column if not exists videos             jsonb not null default '[]'::jsonb;

notify pgrst, 'reload schema';

select count(*) as open_profiles,
       count(story_sent_at) as questionnaires_sent,
       count(story_submitted_at) as questionnaires_returned
from public.dfy_clients where ended_on is null;

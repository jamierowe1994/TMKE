-- Done For You onboarding reminders (Danielle, 21 Dec 2026).
-- Which reminders and team alert have gone to a subscriber whose onboarding
-- questionnaire isn't back: { from: day it was sent, r1, r2, alert }.
alter table dfy_clients add column if not exists onboarding_chased jsonb not null default '{}'::jsonb;
notify pgrst, 'reload schema';

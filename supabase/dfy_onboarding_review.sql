-- Done For You onboarding review (Danielle, 21 Dec 2026).
-- Admin › Done For You › a subscriber's profile › Onboarding: Confirm onboarding
-- complete, or Request further information (emailed to them and shown under
-- Your messages on their Done For You page, where they reply).
-- { state: requested | review | complete, messages: [...], ready_told_at, complete_at, complete_by }
alter table dfy_clients add column if not exists onboarding jsonb not null default '{}'::jsonb;
notify pgrst, 'reload schema';

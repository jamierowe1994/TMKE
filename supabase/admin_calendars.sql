-- Outlook calendars the team link in Settings > Your profile (16 Dec 2026).
-- One per person. refresh_token is encrypted by the Worker before it's saved, and
-- nobody signed in to the site can read this table: only the Worker can.
create table if not exists admin_calendars (
  user_id       uuid primary key references auth.users (id) on delete cascade,
  login_email   text not null,
  mailbox       text not null,
  mailbox_name  text,
  refresh_token text not null,
  problem       text,
  connected_at  timestamptz not null default now(),
  last_ok       timestamptz not null default now()
);

alter table admin_calendars enable row level security;
revoke all on admin_calendars from anon, authenticated;

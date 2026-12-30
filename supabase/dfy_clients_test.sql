-- Done For You: test accounts in their own tab (Danielle, 30 Dec 2026).
-- Admin > Done For You > Test, between Active and Historic. A test account
-- keeps its whole profile and still works as before; it just isn't counted or
-- listed with the live clients. Moves in the three test accounts. Safe to re-run.

alter table public.dfy_clients add column if not exists is_test boolean not null default false;

update public.dfy_clients set is_test = true
where name in ('Alex Mercer (test)', 'Samantha (test)', 'Danielle Law');

notify pgrst, 'reload schema';

select name, is_test from public.dfy_clients order by is_test desc, name;

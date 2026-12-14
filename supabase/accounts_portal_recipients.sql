-- Who gets the accounts emails (Dani, 6 Nov 2026): to Paula and accounts payable,
-- with nobody copied in (Rosie-Anne was, until she left the business,
-- 14 Dec 2026). Both can be changed under Invoicing > Settings >
-- Accounts portal. Sends nothing. Safe to run twice.
alter table public.accounts_portal
  add column if not exists email_cc text;

update public.accounts_portal
   set email_to = 'Paula@newman.uk.com, accountspayable@newman.uk.com',
       email_cc = null
 where id = 1;

select email_to, email_cc, emails_on from public.accounts_portal where id = 1;

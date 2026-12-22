-- Brand hub invoices by main and second brand (Danielle, 22 Dec 2026).
-- From January 2027 each brand's Marketing Hub invoice charges £25 for every
-- agent whose main brand it is and £5 for every agent who has it as a second
-- brand. The Worker counts them on the 1st of each month and records it here;
-- Danielle checks and confirms the numbers under Invoicing > Approvals >
-- Numbers needed before the invoice goes on the 15th.

-- 1. The month's record: how many of each, and who.
create table if not exists public.brand_agent_counts (
  brand        text not null,
  month        text not null,                 -- YYYY-MM
  primary_n    integer not null default 0,     -- main brand agents
  secondary_n  integer not null default 0,     -- second brand agents
  people       jsonb not null default '[]',    -- [{id, name, main}]
  counted_at   timestamptz not null default now(),
  counted_by   text,
  primary key (brand, month)
);
alter table public.brand_agent_counts enable row level security;  -- the Worker only

-- 2. The confirmed second-brand number beside the main one.
alter table public.recurring_quantities add column if not exists qty_secondary integer;

-- 3. Which brand a recurring invoice counts, and the second-brand price.
alter table public.recurring_invoices
  add column if not exists count_brand     text,
  add column if not exists secondary_pence integer;

-- 4. The three hub invoices: two lines from January.
update public.recurring_invoices r set
  count_brand = v.brand,
  secondary_pence = 500,
  line_items = jsonb_build_array(
    jsonb_build_object('description', v.code || ' Marketing Hub - Month YYYY - £25 x {qty} agents (main brand)', 'qty', 1, 'unit_pence', 2500),
    jsonb_build_object('description', v.code || ' Marketing Hub - Month YYYY - £5 x {qty} agents (second brand)', 'qty', 1, 'unit_pence', 500, 'qty_of', 'secondary'))
from (values
  ('The Property Experts: marketing hub',      'The Property Experts',      'TPE'),
  ('Prestige Property Experts: marketing hub', 'Prestige Property Experts', 'Prestige'),
  ('The Letting Experts: marketing hub',       'The Letting Experts',       'TLE')
) as v(name, brand, code)
where r.name = v.name and r.active;

notify pgrst, 'reload schema';

select name, count_brand, secondary_pence, jsonb_array_length(line_items) as lines
from public.recurring_invoices where count_brand is not null order by name;

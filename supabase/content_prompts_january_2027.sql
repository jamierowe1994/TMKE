-- January's dated prompts, as Danielle wrote them on 14 December 2026.
-- Safe to run twice: a day already in the table (same occasion) is skipped.
-- Sends nothing. Ends by listing January's dated prompts.
--
-- Her "flexible" days are given a fixed date so they turn up in order:
--   A fresh start at home 5 Jan, January declutter 7 Jan,
--   Preparing for a spring move 12 Jan, Winter viewings 14 Jan,
--   Local winter favourites 26 Jan, Moving plans 28 Jan.
-- Blue Monday is the third Monday of January (18 Jan in 2027).
-- Big Garden Birdwatch is the last weekend of January, so it falls on the
-- last Friday (29 Jan in 2027). Any of these can be moved in Admin › Prompts.
--
-- A reel's "What to create and how to edit" goes in the reel's first line;
-- its cover line is taken from the same words (the hook on the opening frame).

insert into public.content_prompts (kind, name, rule, angle, brief, say, cover, is_video, sort_order)
select v.kind, v.name, v.rule::jsonb, v.angle, v.brief, v.say, v.cover, v.is_video, v.sort_order
from (values
  ('dated', 'New Year’s Day', '{"on":"01-01"}',
   'Could this be the year you move?',
   'Ask your audience what they’d change about their home this year. More space, a smaller garden or a different location? Invite them to share their moving wish list.',
   null, null, false, 201),
  ('dated', 'A fresh start at home', '{"on":"01-05"}',
   'What did Christmas reveal about your home?',
   'Ask whether hosting, overnight guests or working around a busy household highlighted a need for more space—or a different layout. Help followers think about what their next home needs.',
   null, null, false, 202),
  ('dated', 'January declutter', '{"on":"01-07"}',
   'Thinking of moving? Start with one cupboard',
   'Share three manageable things homeowners can declutter now if a move is on their mind. Keep it practical and achievable, without suggesting their home needs to look perfect.',
   'Film three short clips showing a drawer, cupboard and shelf being cleared. Put the hook on the opening frame, add one task over each clip and finish with “Save this for your weekend reset”.',
   '“Thinking of moving? Start with one cupboard” over your opening clip.',
   true, 203),
  ('dated', 'Preparing for a spring move', '{"on":"01-12"}',
   'A spring move starts before spring',
   'Explain what sellers can do now to prepare, from arranging a valuation to tackling small presentation jobs. Encourage an early conversation about their own timescale.',
   null, null, false, 204),
  ('dated', 'Winter viewings', '{"on":"01-14"}',
   'Help buyers feel at home on a winter viewing',
   'Share three simple ways to make a home welcoming on a dark January afternoon, such as opening curtains, switching on lamps and keeping the entrance clear.',
   'Film an entrance being tidied, curtains opening and lamps switching on. Join the clips with simple cuts and add one short tip to each. Use the hook as the opening text.',
   '“Help buyers feel at home on a winter viewing” over your opening clip.',
   true, 205),
  ('dated', 'Blue Monday / Brew Monday', '{"nth":{"month":1,"weekday":1,"n":3}}',
   'A cuppa and a catch-up, close to home',
   'Spotlight a welcoming local café or share a team tea break. Encourage followers to make time for a catch-up with someone they care about. Keep it warm and community-focused.',
   null, null, false, 206),
  ('dated', 'Burns Night', '{"on":"01-25"}',
   'Where’s celebrating Burns Night locally?',
   'Highlight a local Burns supper or share a Scottish business taking part. Ask followers for their recommendations, checking event details before posting.',
   null, null, false, 207),
  ('dated', 'Local winter favourites', '{"on":"01-26"}',
   'Where do you go for a January reset?',
   'Share a favourite local winter walk, park or café stop. Ask residents for their recommendations and show what makes your patch a lovely place to live.',
   'Film four short clips along a favourite local route, ending at a café or recognisable landmark. Add place names on screen and finish with “Where should we try next?”',
   '“Where do you go for a January reset?” over your opening clip.',
   true, 208),
  ('dated', 'Moving plans', '{"on":"01-28"}',
   'Is a move still on your wish list?',
   'Revisit those new-year moving plans. Invite followers to ask one question about selling, whether they’re ready to start or simply exploring their options.',
   null, null, false, 209),
  ('dated', 'Big Garden Birdwatch', '{"nth":{"month":1,"weekday":5,"n":-1}}',
   'Who’s visiting your garden this January?',
   'Share a bird spotted in your garden, outside the office or in a local green space. Invite followers to share their sightings and point them towards the RSPB’s Big Garden Birdwatch.',
   null, null, false, 210)
) as v(kind, name, rule, angle, brief, say, cover, is_video, sort_order)
where not exists (
  select 1 from public.content_prompts p
  where p.kind = 'dated' and p.name = v.name
);

select name, rule, is_video
from public.content_prompts
where kind = 'dated'
  and (rule->>'on' like '01-%' or (rule->'nth'->>'month')::int = 1)
order by sort_order;

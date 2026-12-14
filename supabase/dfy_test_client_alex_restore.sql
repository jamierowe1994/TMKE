-- Done For You test client: Alex Mercer (Danielle, 14 Dec 2026).
--
-- Alex Mercer of Rimberio Homes is the training account (src/data/demo-brand.js):
-- nobody's brand, no login. He was added to Done For You as "Alex Mercer
-- (test)", a subscriber paid for January 2027 on The Property Experts' calendar,
-- to make mock-up assets and work out the member side after subscribing.
--
-- For that he wears The Property Experts' brand kit, because January's designs
-- are made for it. THIS FILE PUTS HIS OWN KIT BACK: Rimberio Homes, as he was
-- first added. Run it when the test is done. Safe to re-run. Sends nothing.

update public.dfy_clients
   set kit = $kit${
  "company": "Rimberio Homes",
  "location": "Devon",
  "website": "rimberiohomes.co.uk",
  "slogan": "",
  "colors": [
    {
      "hex": "#2e3236",
      "name": "Ink"
    },
    {
      "hex": "#8d98a7",
      "name": "Primary"
    },
    {
      "hex": "#a59983",
      "name": "Accent"
    },
    {
      "hex": "#d6cfc2",
      "name": "Colour 04"
    },
    {
      "hex": "#f3f1ed",
      "name": "Colour 05"
    }
  ],
  "fonts": {
    "heading": "Prata",
    "subheading": "Tangerine",
    "body": "Poppins"
  },
  "headshot": "https://tmke.co.uk/images/demo-brand/alex-mercer-brand-photo.webp",
  "brandPhoto": "https://tmke.co.uk/images/demo-brand/alex-mercer-brand-photo.webp",
  "logos": [
    {
      "name": "Rimberio (dark)",
      "src": "https://tmke.co.uk/images/demo-brand/rimberio-dark.svg",
      "primary": true
    },
    {
      "name": "Rimberio (light)",
      "src": "https://tmke.co.uk/images/demo-brand/rimberio-light.svg",
      "primary": false
    }
  ],
  "about": {
    "name": "Alex Mercer",
    "role": "Sales Director",
    "phone": "01295 123456",
    "email": "alex@rimberiohomes.co.uk"
  },
  "tone": "Assured, warm and quietly premium. We sell coastal and country homes in Devon to people who already know what good looks like, so we never oversell and we never gush. Write plainly and let the house and the light do the talking: short sentences, concrete detail, no estate-agent inflation. Say “the terrace faces south-west”, not “breathtaking sun-drenched entertaining space”. Confident but never grand — our buyers are discerning, not impressed by adjectives. Minimal and modern in style: glass, concrete, pale neutrals, sea light. Avoid exclamation marks, hard sell, luxury clichés (“stunning”, “dream home”, “nestled”) and anything that sounds like a brochure trying too hard. Warm, human and local — we live here too."
}$kit$::jsonb,
       kit_source = 'training',
       kit_pulled_at = now(),
       updated_by = 'Claude (test client, Rimberio kit restored)'
 where name = 'Alex Mercer (test)' and ended_on is null
returning id, name, kit->>'company' as company;

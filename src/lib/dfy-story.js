/* A Done For You client's story: the fifteen questions, in three parts.
 *
 * One list, two wordings. Admin › Done For You › Their story shows `title`,
 * `intro` and `qs` (written about the client, as agreed on the mock-up). The
 * questionnaire the client fills in themselves (Danielle, 14 Dec 2026:
 * /done-for-you/questionnaire, instead of a discovery call) shows `you`, the
 * same questions put to them directly. An answer is kept by its part and its
 * place in the list (dfy_clients.story = { them: [5], community: [5],
 * service: [5] }), so a question can be reworded freely but must never be
 * moved, added or taken away without moving the answers too.
 *
 * `you.media` is what each part asks them to upload at its end, and which
 * kind of photo it becomes in their profile (agent / local / lifestyle).
 * Used by the admin page, the questionnaire page and the Worker.
 */
export const STORY = [
  { key: 'them', title: 'About them', intro: 'Who they are and why they do it. Their About you posts are built from this.', qs: [
    'Why did they become a self-employed estate agent?',
    'What did they do before property, and how does that make them a better agent?',
    'What sets their service apart from other agents nearby?',
    'What do they like doing in their spare time?',
    "What would their clients say they're like to work with?",
  ], you: {
    title: 'About you', intro: 'Who you are and why you do this. Your more personal posts are built from here.', qs: [
      'Why did you become a self-employed estate agent?',
      'What did you do before property, and how does it make you a better agent?',
      'What sets your service apart from other agents nearby?',
      'What do you like doing in your spare time?',
      "What would your clients say you're like to work with?",
    ],
    media: { tag: 'lifestyle', title: 'Photos and videos of you away from work',
      ask: "The more relaxed side of you, if you'd like to share it: walking the dog, at the rugby, out with family. This part is entirely up to you." },
  } },
  { key: 'community', title: 'Their community', intro: 'Their patch, in their words. Local posts use these places and the people who live there.', qs: [
    'Their favourite places in the area: cafés, pubs, walks, shops.',
    'What is the area best for?',
    'Who lives there: families, commuters, retirees, first-time buyers?',
    "What's coming up locally: events, openings, new builds?",
    'What do people love most about living there?',
  ], you: {
    title: 'Your community', intro: 'Your patch, in your words. Your local posts use these places and the people who live there.', qs: [
      'Where are your favourite places in the area? Cafés, pubs, walks, shops.',
      'What is your area best for?',
      'Who lives there? Families, commuters, retirees, first-time buyers.',
      "What's coming up locally? Events, openings, new builds.",
      'What do people love most about living there?',
    ],
    media: { tag: 'local', title: 'Photos and videos of your area',
      ask: "The places you've mentioned and your own favourite spots: the high street, the café, the park, a local event. Photos from your phone are fine." },
  } },
  { key: 'service', title: 'Their service', intro: 'What working with them is like. Service and proof posts come from here.', qs: [
    'What do they offer: sales, lettings, valuations, new homes?',
    'What happens after someone instructs them, step by step?',
    'Which homes and price ranges do they know best?',
    'Which recent sale or let are they proudest of, and why?',
    "What's one thing they do that other agents don't?",
  ], you: {
    title: 'Your service', intro: "What it's like to work with you. Your service posts and client stories come from here.", qs: [
      'What do you offer? Sales, lettings, valuations, new homes.',
      'What happens after someone instructs you, step by step?',
      'Which homes and price ranges do you know best?',
      'Which recent sale or let are you proudest of, and why?',
      "What's one thing you do that other agents don't?",
    ],
    media: { tag: 'agent', title: 'Photos and videos of you at work',
      ask: 'Professional photos of you doing the day job: at a valuation, showing a home, meeting clients. More than a headshot, if you have them.' },
  } },
];

/* The order the client is asked in (Danielle: service, community, personal). */
export const STORY_ASK = ['service', 'community', 'them'];
/* How many photos each part hopes for. */
export const STORY_PHOTO_AIM = [5, 10];

/* The same shape whatever arrives: three parts of five strings. */
export function cleanStory(story, max = 4000) {
  const out = {};
  for (const g of STORY) {
    const a = story && Array.isArray(story[g.key]) ? story[g.key] : [];
    out[g.key] = g.qs.map((_, i) => String(a[i] == null ? '' : a[i]).slice(0, max));
  }
  return out;
}
export const storyAnswered = (story) => STORY.reduce((n, g) => n + ((story && Array.isArray(story[g.key]) ? story[g.key] : []).slice(0, g.qs.length).filter((a) => a && String(a).trim()).length), 0);

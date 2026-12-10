/* What you need, at a glance (Danielle, 10 Dec): the month's totals by
   kind, "6 community photos, 5 lifestyle photos of you…", read from each
   post's What you need line. The lines follow one pattern (the count
   first, a Reel's video then its cover photo), so the count and the kind
   come from the words: no extra field for the team to fill in.
   Used by the members' Planner pop-out and the admin's As agents see it. */

const NUM = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
const NUM_RE = '(\\d+|a|an|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)';
const num = (w) => (w == null ? null : /^\d+$/.test(w) ? Number(w) : NUM[String(w).toLowerCase()] ?? null);

// Order matters: the first that matches wins.
export const NEED_KINDS = [
  { key: 'video', test: /\bvideos?\b|\bfootage\b|\bclips?\b/i },
  // A professional photo is a headshot-style one; "candid, professional photos of yourself at work" are lifestyle.
  { key: 'pro', test: (t) => /\bheadshot/i.test(t) || (/\bprofessional\b/i.test(t) && /\byourself\b/i.test(t) && !/\bcandid\b|\bat work\b/i.test(t)) },
  { key: 'you', test: /\byourself\b|\bof you\b|\byou at work\b|\blifestyle (photo|photograph)s?\b/i },
  { key: 'roll', test: /\bcamera roll\b/i },
  { key: 'property', test: /\blistings?\b|\bpropert(y|ies)\b|\bhome you\b|\bkitchen\b|\broom\b|\bhouse\b/i },
  { key: 'community', test: /\bbusiness(es)?\b|\blocal\b|\bplaces?\b|\blocation\b|\brecommend|\battraction|\barea\b|\bactivity\b|\bfavourites?\b|\bvisit/i },
];

// One clause of a line: its count (the higher of "between four and six") and kind.
const hit = (k, t) => (typeof k.test === 'function' ? k.test(t) : k.test.test(t));
function clause(text, noVideo) {
  const t = String(text || '').trim();
  if (!t) return null;
  const optional = /^\s*optional\b|\ban optional\b|\(optional\)/i.test(t);
  let n = null;
  const each = t.match(new RegExp(`for each of (?:your |the )?${NUM_RE}\\b`, 'i'));
  const between = t.match(new RegExp(`between ${NUM_RE} and ${NUM_RE}\\b`, 'i'));
  const upTo = t.match(new RegExp(`up to ${NUM_RE}\\b`, 'i'));
  if (each) n = num(each[1]);
  else if (between) n = Math.max(num(between[1]) || 0, num(between[2]) || 0) || null;
  else if (upTo) n = num(upTo[1]);
  else { const m = t.match(new RegExp(`\\b${NUM_RE.replace('a|an|', '')}\\b`, 'i')); n = m ? num(m[1]) : null; }
  if (!n) n = 1;
  const kind = (NEED_KINDS.find((k) => !(noVideo && k.key === 'video') && hit(k, t)) || { key: 'photo' }).key;
  return { n, kind, optional };
}

/* A line's items. A Reel's "One short vertical video …, and a high-quality
   photograph … for the cover" is two: the video, then the photo; so is
   "Three photographs … and an additional photograph … for the cover". Only
   the first sentence counts; a second one is guidance ("Choose a clear…"). */
export function needItems(line) {
  const s = String(line || '').replace(/^[\s•*-]+/, '').replace(/\s+/g, ' ').trim();
  if (!s) return [];
  const first = s.split(/(?<=\.)\s+(?=[A-Z])/)[0];
  // "…, and a high-quality photograph…" / "… and an additional photograph…": a second thing to get.
  const two = first.match(/^(.*?),?\s+and\s+((?:an additional|another|an?|one|two|three|four|five|six|\d+)\b.*?\b(?:photos?|photographs?|videos?)\b.*)$/i);
  const split = two && !/\bbetween\s+\S+$/i.test(two[1]);   // not "between five and six"
  const parts = split ? [two[1], two[2]] : [first];
  const allOptional = /^optional\b/i.test(first);
  return parts.map((p, i) => clause(p, i === 1 && /\bphoto/i.test(p))).filter(Boolean).map((c) => (allOptional ? Object.assign(c, { optional: true }) : c));
}

/* The month's totals from each post's lines. A post with two routes counts
   once: per kind, the larger of its routes, as an agent makes one of them. */
export function needTotals(posts) {
  const req = {}, opt = {};
  for (const lines of posts) {
    const most = {}, mostOpt = {};
    for (const line of lines) {
      const per = {}, perOpt = {};
      for (const it of needItems(line)) { const bag = it.optional ? perOpt : per; bag[it.kind] = (bag[it.kind] || 0) + it.n; }
      for (const k in per) most[k] = Math.max(most[k] || 0, per[k]);
      for (const k in perOpt) mostOpt[k] = Math.max(mostOpt[k] || 0, perOpt[k]);
    }
    for (const k in most) req[k] = (req[k] || 0) + most[k];
    for (const k in mostOpt) opt[k] = (opt[k] || 0) + mostOpt[k];
  }
  const order = ['community', 'you', 'pro', 'property', 'roll', 'photo', 'video'];
  return order.filter((k) => req[k] || opt[k]).map((k) => ({ kind: k, n: req[k] || 0, optional: opt[k] || 0 }));
}

// What members read for each kind, one and more than one.
export const NEED_LABELS = { community: ['community photo', 'community photos'], you: ['lifestyle photo of you', 'lifestyle photos of you'], pro: ['professional photo of you', 'professional photos of you'], property: ['property photo', 'property photos'], roll: ['camera roll photo', 'camera roll photos'], photo: ['photo', 'photos'], video: ['Reel video', 'Reel videos'] };
export const needLabel = (kind, n) => (NEED_LABELS[kind] || NEED_LABELS.photo)[n === 1 ? 0 : 1];

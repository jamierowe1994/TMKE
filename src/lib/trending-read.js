// This month's "See what's working": the latest published Trending month.
//
// One reader for every place that shows it (Learn's This Month strip, the
// Studio pop-out, the walkthroughs), so none of them can fall back to the
// built-in September sample. Danielle, 17 Dec: the sample was showing in her
// browser in place of November, because the training demo hides who is
// signed in and the month is for signed-in members only.
//
// The month is the same for every member, so:
//   - inside a walkthrough's training window it comes from the lesson page
//     around it (tour.js), which is signed in;
//   - in the training demo it is read with the real login in this browser
//     (member slot, then admin slot), and with nothing else of theirs;
//   - otherwise the page's own login reads it.
// With no month to read, the answer is null and the caller shows nothing.
import { supabase } from './supabase.js';
import { demoUser } from './demo.js';

const COLS = 'month, intro, topics';
const usable = (row) => (row && Array.isArray(row.topics) && row.topics.length ? row : null);

function storedToken(key) {
  try {
    const rec = JSON.parse(localStorage.getItem(key) || 'null');
    if (!rec || !rec.access_token) return null;
    if (rec.expires_at && rec.expires_at * 1000 < Date.now()) return null;
    return rec.access_token;
  } catch (_) { return null; }
}

async function readWith(token) {
  const url = (import.meta.env.PUBLIC_SUPABASE_URL || '').replace(/\/+$/, '');
  const key = import.meta.env.PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || !token) return null;
  try {
    const r = await fetch(`${url}/rest/v1/trending_months?select=${encodeURIComponent(COLS)}&status=eq.published&order=month.desc&limit=1`, {
      headers: { apikey: key, Authorization: 'Bearer ' + token },
    });
    if (!r.ok) return null;
    const j = await r.json();
    return usable(Array.isArray(j) ? j[0] : null);
  } catch (_) { return null; }
}

export async function latestTrendingMonth() {
  if (typeof window === 'undefined') return null;
  // A walkthrough's training window: the lesson page around it reads it.
  if (window.__TMKE_TRAINING_WINDOW__ && window.parent !== window) {
    try {
      const f = window.parent.__tmkeContent;
      if (f) return usable(await f('trending'));
    } catch (_) {}
  }
  let row = null;
  try {
    const { data } = await supabase.from('trending_months').select(COLS)
      .eq('status', 'published').order('month', { ascending: false }).limit(1).maybeSingle();
    row = usable(data);
  } catch (_) {}
  if (row) return row;
  // The training demo hides the session from the hub; read with the real one.
  if (demoUser()) {
    for (const k of ['tmke-member-auth', 'tmke-admin-auth']) {
      const got = await readWith(storedToken(k));
      if (got) return got;
    }
  }
  return null;
}

/* A post designed for a campaign (Danielle, 14 Dec). The campaign's
   Design a post opens the Content Calendar, a new design or the packs in a
   new tab with ?campaign=<id>; each of those pages keeps it for that tab
   (sessionStorage), and a post the editor then puts on the calendar carries
   details.campaign_id, so the campaign lists it. It lapses after six hours. */
const KEY = 'tmke.planner.campaign';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function catchCampaign() {
  try {
    const c = new URLSearchParams(location.search).get('campaign');
    if (c && UUID.test(c)) sessionStorage.setItem(KEY, JSON.stringify({ id: c, at: Date.now() }));
  } catch (_) {}
}

export function plannerCampaign() {
  try {
    const v = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    if (!v || !UUID.test(String(v.id || ''))) return null;
    if (Date.now() - (v.at || 0) > 6 * 3600e3) { sessionStorage.removeItem(KEY); return null; }
    return String(v.id);
  } catch (_) { return null; }
}

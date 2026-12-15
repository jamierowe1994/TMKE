/* A post designed for a campaign (Danielle, 14 Dec). The campaign's
   Design a post opens the Content Calendar, a new design or the packs in a
   new tab with ?campaign=<id>; each of those pages keeps it for that tab
   (sessionStorage), and a post the editor then puts on the calendar carries
   details.campaign_id, so the campaign lists it. It lapses after six hours. */
const KEY = 'tmke.planner.campaign';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/* One post of a campaign (Danielle, 15 Dec): ?cslot=<its id>&cdate=&ctime=
   &cplat=instagram,facebook comes with the campaign, so the Studio's Add to
   Your Planner and Share start from the date, time and platforms planned for
   it, and the post it makes carries details.campaign_slot. */
export function catchCampaign() {
  try {
    const q = new URLSearchParams(location.search);
    const c = q.get('campaign');
    if (!c || !UUID.test(c)) return;
    const v = { id: c, at: Date.now() };
    const slot = q.get('cslot'), date = q.get('cdate'), time = q.get('ctime'), plat = q.get('cplat');
    if (slot && /^[\w-]{1,40}$/.test(slot)) v.slot = slot;
    if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) v.date = date;
    if (time && /^\d{2}:\d{2}$/.test(time)) v.time = time;
    if (plat) v.plats = plat.split(',').filter((p) => /^(instagram|facebook|linkedin|tiktok|google)$/.test(p));
    sessionStorage.setItem(KEY, JSON.stringify(v));
  } catch (_) {}
}

// The post's plan: { slot, date, time, plats }, or null.
export function plannerCampaignPlan() {
  try {
    if (!plannerCampaign()) return null;
    const v = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    return v && v.slot ? { slot: v.slot, date: v.date || '', time: v.time || '', plats: v.plats || [] } : null;
  } catch (_) { return null; }
}

export function plannerCampaign() {
  try {
    const v = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    if (!v || !UUID.test(String(v.id || ''))) return null;
    if (Date.now() - (v.at || 0) > 6 * 3600e3) { sessionStorage.removeItem(KEY); return null; }
    return String(v.id);
  } catch (_) { return null; }
}

// Back in the Planner from the campaign (Danielle, 15 Dec): this tab is done
// designing for it, so nothing made here later is tied to the campaign.
export function clearCampaign() {
  try { sessionStorage.removeItem(KEY); } catch (_) {}
}

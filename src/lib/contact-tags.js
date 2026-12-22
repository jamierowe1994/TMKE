// ============================================================================
// Framework CRM tags — the curated catalogue used across the admin (the Contacts
// "add tag" dropdown and the Automations If/else tag picker). Single source of
// truth so the two never drift. No free-text: tags are picked from this list.
// ============================================================================
// Grouped and ordered the way people look for them (Danielle, 23 Oct 2026):
// who they are to us, then packs, then each service with its interest, call
// and client tags together.
// Only tags something actually sets: Portal-User and Region: Videography-
// Radius were dropped (23 Oct 2026) because nothing ever added them.
export const TAG_GROUPS = [
  ["Consent and membership", ["Marketing-Opt-In", "Marketing-Not-Opted-In", "Unsubscribed", "Newsletter-Subscriber", "TMKE-Account-Member"]],
  ["Network", ["Network: TEG", "Network: Fine-and-Country", "Network: External"]],
  // Worked out from a TEG agent's live brands (supabase/contact_brand_tags.sql),
  // so a dual-brand agent has both (Dani, 6 Nov 2026).
  ["Brand", ["Brand: The-Property-Experts", "Brand: Prestige-Property-Experts", "Brand: The-Letting-Experts", "Brand: The-Letting-Experts-Scotland", "Brand: The-Marketing-Experts", "Brand: The-Recruitment-Experts"]],
  // Someone at TEG who isn't an agent: the box on their contact card's TEG tab.
  // An associate works under an agent and is treated as external (22 Dec 2026).
  ["TEG role", ["TEG-Role: Management-or-Support", "TEG-Role: Associate", "TEG-Role: External"]],
  ["Business type", ["Type: Estate-Agent", "Type: Lettings", "Type: Financial-Services"]],
  ["Packs", ["Pack-Purchased"]],
  ["Videography", ["Interest: Videography", "Discovery-Call-Booked: Videography", "Videography-Client", "Videography-Booked", "Videography-New-Starter: Pro", "Videography-New-Starter: Academy", "Videography-Product: Content-Studio", "Videography-Product: Property-Videography", "Videography-Product: Agent-Videography"]],
  ["Social media management", ["Interest: SMM", "Discovery-Call-Booked: SMM", "SMM-Status: Active", "SMM-Status: Paused", "SMM-Status: Ended"]],
];

// What some tags mean, for the pickers. The tag itself is what's stored and
// matched; this is only what a person reading the list is shown.
//
// Consent is one state: Unsubscribed, then Marketing-Opt-In, then
// Marketing-Not-Opted-In. Newsletter-Subscriber is NOT a consent state - it
// says which of the opted-in asked for the newsletter itself, so the newsletter
// can go to them rather than to everyone we are allowed to email. Anyone
// carrying it is opted in (the rules add Marketing-Opt-In alongside), and
// unsubscribing takes both away.
export const TAG_NOTES = {
  "Marketing-Opt-In": "opted in to marketing - the audience for anything we send",
  "Marketing-Not-Opted-In": "never opted in",
  "Unsubscribed": "opted out - never send marketing",
  "Newsletter-Subscriber": "subscribed to the newsletter itself",
  "Pack-Purchased": "has bought any pack",
  "TMKE-Account-Member": "has a TMKE account",
};
export function tagLabel(tag) {
  const note = TAG_NOTES[tag];
  return note ? `${tag} (${note})` : tag;
}

// Flat list of every framework tag.
export const ALL_TAGS = TAG_GROUPS.flatMap(([, tags]) => tags);

// Purchase tags per pack. A purchase tags the buyer "Pack Name: <pack title>"
// (worker, on a paid order). Those used to reach the pickers only once someone
// had bought - so a new pack's tag couldn't be chosen for an email or
// automation before its first sale. This lists one for every pack in the shop.
export const PACK_TAG_PREFIX = "Pack Name: ";
export async function loadPackTagGroup(supabase) {
  try {
    const { data } = await supabase.from("packs").select("title, demo");
    const tags = [...new Set((data || []).filter((p) => p.demo !== true && (p.title || "").trim()).map((p) => PACK_TAG_PREFIX + p.title.trim()))]
      .sort((a, b) => a.localeCompare(b));
    return tags.length ? ["Pack names", tags] : null;
  } catch (_) {
    return null;
  }
}
// The framework groups, with each pack's own tag added to Packs (after
// "bought any pack") when they're loaded.
export function withPackTags(packGroup) {
  if (!packGroup) return TAG_GROUPS;
  const at = TAG_GROUPS.findIndex(([g]) => g === "Packs");
  if (at < 0) return [...TAG_GROUPS, packGroup];
  const out = TAG_GROUPS.slice();
  out[at] = ["Packs", [...TAG_GROUPS[at][1], ...packGroup[1]]];
  return out;
}

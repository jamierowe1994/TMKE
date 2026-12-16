/* Is the signed-in member an agent of The Experts Group or Fine & Country
 * (Danielle, 16 Dec 2026)? If so this browser remembers it, so once they've
 * signed out, Back, the logo and tmke.co.uk's home page take them to The
 * Marketing Experts website, which is theirs, and not to TMKE's.
 * Read by src/components/BackToTme.astro and the top of BaseLayout.
 *
 * Yes when the CRM has them in one of the group's brands, or their email is on
 * one of its domains. Our own team's addresses don't count by themselves.
 * Checked again for whoever signs in next, and once a day. */
import { memberBrandsFor } from "./pack-access.js";
import { audienceForEmail } from "./videography-config.js";

export const GROUP_AGENT_KEY = "tmke.group-agent";
const inGroup = (a) => a.audience === "member" && a.brand !== "tmke";

/** true, false, or null when the CRM couldn't be asked and the email doesn't say. */
export function isGroupAgent(email, brands) {
  if (inGroup(audienceForEmail(email))) return true;
  if (!Array.isArray(brands)) return null;
  return brands.some((b) => b && !/tmke|marketing experts/i.test(b));   // current agents only: member_brands()
}

export async function rememberGroupAgent(supabase, user) {
  if (!user || !user.id) return;
  try {
    const day = new Date().toISOString().slice(0, 10);
    let was = null;
    try { was = JSON.parse(localStorage.getItem(GROUP_AGENT_KEY) || "null"); } catch (_) {}
    if (was && was.uid === user.id && was.day === day) return;
    const group = isGroupAgent(user.email, inGroup(audienceForEmail(user.email)) ? [] : await memberBrandsFor(supabase));
    if (group === null) { if (was && was.uid !== user.id) localStorage.removeItem(GROUP_AGENT_KEY); return; }
    localStorage.setItem(GROUP_AGENT_KEY, JSON.stringify({ uid: user.id, day, group }));
  } catch (_) {}
}

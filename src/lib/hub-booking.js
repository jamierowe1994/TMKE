/* Booking a shoot from inside the member area: the website's booking form in
 * member mode, with their details from their account. Member or external is
 * decided by the CRM's brands as well as their sign-in (videography-config.js).
 * Used by the Marketing Calendar and Bookings. */
import { audienceForMember } from "./videography-config.js";
import { memberBrandsFor } from "./pack-access.js";

export async function hubMemberForBooking(supabase) {
  const { data } = await supabase.auth.getSession();
  const u = data && data.session && data.session.user;
  if (!u) return null;
  const meta = u.user_metadata || {};
  let brands = [];
  try { brands = (await memberBrandsFor(supabase)) || []; } catch (_) {}
  const audience = audienceForMember(u.email, brands);
  return {
    email: u.email, audience,
    name: meta.full_name || meta.name || "",
    phone: meta.phone || "",
    company: meta.company || (audience.audience === "member" ? audience.label : "") || "",
  };
}

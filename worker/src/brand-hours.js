// A brand shoot's hours, sent to Sam (Danielle, 8 Dec 2026).
//
//   POST /videography/hours-submit   admins:
//     { booking_id, shooting_hours, editing_hours, other_hours: [{ what, hours }] }
//
// A brand shoot isn't invoiced, so this is how it ends: once the content has
// gone and any edits are settled, Jack submits the hours. They're saved, emailed
// to Sam with the travel, and the shoot moves to Delivered. Sent again later,
// they go as an update and keep the date they were first sent, so a shoot never
// counts in two months of the report.
//
// The email goes before the shoot closes: if Sam can't be told, it stays open.
// Everything it needs from the Worker is handed in as `d`, so it can be tested
// without a database or an email.
import { isBrandShoot, travelCharge, tegBrandLabel } from "../../src/lib/videography-config.js";
import { cleanHours, otherHours, amendsHours, shootWhere, totalHours, hoursText, shootTravel } from "../../src/lib/brand-shoots.js";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const esc = (x) => String(x ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const gbp = (p) => `£${((p || 0) / 100).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const niceDate = (iso) => (iso ? new Date(`${String(iso).slice(0, 10)}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : "No date");

// [label, value] for everything Sam needs, in the order the email shows it.
export function hoursLines(bk, h, settings) {
  const miles = bk.distance_miles != null && bk.distance_miles !== "" ? travelCharge(Number(bk.distance_miles), settings).returnMiles : null;
  return [
    ["Brand", tegBrandLabel(bk.teg_brand)],
    ["Who", bk.client_name || ""],
    ["What", bk.service || "Shoot"],
    ["Shoot date", niceDate(bk.shoot_date)],
    ["Where", shootWhere(bk) || "Not on the booking"],
    ["Shooting", hoursText(h.shooting_hours)],
    ["Editing", hoursText(h.editing_hours)],
    ["Amends", hoursText(amendsHours(h))],
    ...otherHours(h).map((o) => [o.what, hoursText(o.hours)]),
    ["Total hours", hoursText(totalHours(h))],
    ["Full travel cost", h.travel_cost_pence ? `${gbp(h.travel_cost_pence)}${miles ? ` (${Math.round(miles)} miles there and back)` : ""}` : "None"],
    ["Delivered", niceDate(new Date(h.submitted_at || Date.now()).toLocaleDateString("en-CA", { timeZone: "Europe/London" }))],
  ];
}

export async function submitHours(d, me, b) {
  const id = String((b && b.booking_id) || "");
  if (!UUID.test(id)) return { code: 400, error: "Which shoot?" };
  const rows = await d.sbGet("videography_bookings", `id=eq.${id}&select=*`);
  if (!rows) return { code: 502, error: "Couldn't read the booking. Try again." };
  const bk = rows[0];
  if (!bk) return { code: 404, error: "That booking isn't there any more." };
  if (!isBrandShoot(bk)) return { code: 409, error: "This isn't a brand shoot any more. Reload the page." };
  if (!bk.teg_brand) return { code: 409, error: "Choose which brand the shoot is for first, in Booking." };
  if (!["sent", "delivered"].includes(bk.stage)) return { code: 409, error: "The content hasn't been sent yet, so the hours can't be submitted." };
  if (bk.stage === "sent" && !bk.edits_settled_at) return { code: 409, error: "Settle the edits in Delivery first, then submit the hours." };
  const c = cleanHours(b, true);
  if (c.error) return { code: 400, error: c.error };

  const was = await d.sbGet("videography_hours", `booking_id=eq.${id}&select=*`);
  if (!was) return { code: 502, error: "Couldn't read the hours. Try again." };
  const before = was[0] || {}, again = !!before.submitted_at;
  const settings = ((await d.sbGet("videography_settings", "id=eq.1&select=*")) || [])[0] || undefined;
  const travel = shootTravel(bk, before, settings);
  if (travel == null) return { code: 409, error: "Work out the travel first. If there wasn't any, put 0." };

  // Saved first, so nothing typed is lost if the email doesn't go.
  const now = new Date().toISOString();
  const row = { booking_id: id, ...c.row, travel_cost_pence: travel, updated_at: now, updated_by: me };
  const saved = await d.upsert("videography_hours", "booking_id", row);
  if (!saved) return { code: 502, error: "The hours didn't save, so nothing has been sent. Try again." };

  const lines = hoursLines(bk, saved, settings);
  const title = [bk.client_name, bk.service].filter(Boolean).join(", ") || "Shoot";
  const S = d.styles;
  let out;
  try {
    out = await d.sendEmail({
      to: d.to, subject: `${again ? "Updated hours" : "Hours"} for ${tegBrandLabel(bk.teg_brand)}: ${title}.`,
      html: await d.wrap(`<h1 style="${S.H1}">${again ? "Updated Brand Shoot Hours." : "Brand Shoot Hours."}</h1><p style="${S.P}">Hi Sam,</p><p style="${S.P}">${again ? "The hours for this shoot have changed. These replace the ones you were sent before." : `This brand shoot is finished. Here are the hours and the full travel cost to charge to ${esc(tegBrandLabel(bk.teg_brand))}.`}</p><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:0 0 20px">${lines.map(([k, v]) => `<tr><td style="${S.P};margin:0;padding:8px 12px 8px 0;border-top:1px solid #eae5e1;width:42%;vertical-align:top">${esc(k)}</td><td style="${S.P};margin:0;padding:8px 0;border-top:1px solid #eae5e1;vertical-align:top">${esc(v)}</td></tr>`).join("")}</table><p style="${S.P}"><a href="${d.site}/admin/videography?booking=${id}" style="color:#371e28">Open the shoot</a>, or see every brand's hours and travel in <a href="${d.site}/admin/videography?panel=hours" style="color:#371e28">Brand shoot hours</a>.</p>`),
    });
  } catch (e) { out = { ok: false, error: e && e.message }; }
  if (!out || !out.ok) {
    console.error("hours email", out && out.error);
    return { code: 502, error: `The hours are saved, but the email to Sam didn't send${again ? "" : ", so the shoot hasn't closed"}. Try again.` };
  }

  const stamp = again ? { resent_at: now } : { submitted_at: now, submitted_by: me };
  const done = await d.upsert("videography_hours", "booking_id", { booking_id: id, ...stamp });
  if (!done) return { code: 502, error: "Sam has been emailed, but the shoot couldn't be marked as sent. Let Danielle know before trying again." };
  const closed = bk.stage === "delivered" ? [bk] : await d.sbPatchReturn("videography_bookings", `id=eq.${id}&stage=eq.sent`, { stage: "delivered" });
  await d.log({ booking_id: id, account_user_id: bk.account_user_id, client_email: bk.client_email, channel: "system", kind: "audit", is_automated: true, created_by: me,
    subject: again ? "Updated hours sent to Sam" : "Hours sent to Sam", body: lines.slice(5).map(([k, v]) => `${k}: ${v}`).join("\n") });
  return { ok: true, hours: done, stage: closed && closed.length ? "delivered" : bk.stage };
}
